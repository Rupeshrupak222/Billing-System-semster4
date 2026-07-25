import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

export class ReportController {
  async getSalesReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query;

      const where = {
        companyId: req.user!.companyId,
        status: { in: ['PAID', 'PARTIAL'] },
        ...(startDate && endDate && {
          createdAt: {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string),
          },
        }),
      };

      const [invoices, totalSales, gstCollected] = await Promise.all([
        prisma.invoice.findMany({
          where,
          include: { customer: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.invoice.aggregate({
          where,
          _sum: { total: true, gstAmount: true },
        }),
        prisma.invoice.groupBy({
          by: ['type'],
          where,
          _sum: { total: true, gstAmount: true },
          _count: true,
        }),
      ]);

      res.json({
        success: true,
        data: {
          invoices,
          summary: {
            totalSales: totalSales._sum.total || 0,
            totalGst: totalSales._sum.gstAmount || 0,
          },
          byType: gstCollected,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getProfitLoss(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query;

      const dateFilter = startDate && endDate ? {
        createdAt: {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        },
      } : {};

      const [revenue, expenses] = await Promise.all([
        prisma.invoice.aggregate({
          where: {
            companyId: req.user!.companyId,
            status: { in: ['PAID', 'PARTIAL'] },
            ...dateFilter,
          },
          _sum: { total: true },
        }),
        prisma.expense.aggregate({
          where: {
            companyId: req.user!.companyId,
            ...(startDate && endDate && {
              date: {
                gte: new Date(startDate as string),
                lte: new Date(endDate as string),
              },
            }),
          },
          _sum: { amount: true },
        }),
      ]);

      const totalRevenue = revenue._sum.total || 0;
      const totalExpenses = expenses._sum.amount || 0;
      const netProfit = totalRevenue - totalExpenses;

      res.json({
        success: true,
        data: {
          revenue: totalRevenue,
          expenses: totalExpenses,
          netProfit,
          profitMargin: totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(2) : 0,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getGstReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { month, year } = req.query;

      const startDate = new Date(parseInt(year as string), parseInt(month as string) - 1, 1);
      const endDate = new Date(parseInt(year as string), parseInt(month as string), 0);

      const invoices = await prisma.invoice.findMany({
        where: {
          companyId: req.user!.companyId,
          createdAt: { gte: startDate, lte: endDate },
          status: { not: 'DRAFT' },
        },
        include: {
          customer: { select: { name: true, gst: true } },
          items: true,
        },
      });

      // Calculate GST summary
      let totalCgst = 0;
      let totalSgst = 0;
      let totalIgst = 0;

      invoices.forEach((inv) => {
        inv.items.forEach((item) => {
          const gstAmount = item.gstAmount;
          // Simplified: assume intra-state (CGST + SGST)
          totalCgst += gstAmount / 2;
          totalSgst += gstAmount / 2;
        });
      });

      res.json({
        success: true,
        data: {
          invoices,
          summary: {
            totalCgst,
            totalSgst,
            totalIgst,
            totalGst: totalCgst + totalSgst + totalIgst,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getPurchaseReport(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const companyId = req.user!.companyId;

      const [purchases, totalPurchases, statusBreakdown, supplierWise] = await Promise.all([
        prisma.purchase.findMany({
          where: { companyId },
          include: { supplier: { select: { name: true, company: true } } },
          orderBy: { date: 'desc' },
        }),
        prisma.purchase.aggregate({
          where: { companyId },
          _sum: { total: true },
          _count: true,
        }),
        prisma.purchase.groupBy({
          by: ['status'],
          where: { companyId },
          _sum: { total: true },
          _count: true,
        }),
        prisma.supplier.findMany({
          where: { companyId },
          include: {
            _count: { select: { purchases: true } },
          },
        }),
      ]);

      res.json({
        success: true,
        data: {
          purchases,
          summary: {
            totalPurchases: totalPurchases._sum.total || 0,
            totalCount: totalPurchases._count,
          },
          statusBreakdown,
          supplierWise,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getBalanceSheet(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const companyId = req.user!.companyId;

      // Assets: Customer outstanding + Stock value (products * purchase price)
      const [customerOutstanding, products, supplierOutstanding] = await Promise.all([
        prisma.customer.aggregate({
          where: { companyId },
          _sum: { outstanding: true },
        }),
        prisma.product.findMany({
          where: { companyId, isActive: true },
          select: { stock: true, purchasePrice: true, sellingPrice: true, name: true },
        }),
        prisma.supplier.aggregate({
          where: { companyId },
          _sum: { outstanding: true },
        }),
      ]);

      const totalCustomerOutstanding = customerOutstanding._sum.outstanding || 0;
      const stockValue = products.reduce((sum, p) => sum + p.stock * p.purchasePrice, 0);
      const stockSellingValue = products.reduce((sum, p) => sum + p.stock * p.sellingPrice, 0);
      const totalSupplierOutstanding = supplierOutstanding._sum.outstanding || 0;

      // Revenue & Expenses for net profit/loss
      const [totalRevenue, totalExpenses] = await Promise.all([
        prisma.invoice.aggregate({
          where: { companyId, status: { in: ['PAID', 'PARTIAL'] } },
          _sum: { total: true },
        }),
        prisma.expense.aggregate({
          where: { companyId },
          _sum: { amount: true },
        }),
      ]);

      const revenue = totalRevenue._sum.total || 0;
      const expenses = totalExpenses._sum.amount || 0;
      const netProfit = revenue - expenses;

      const totalAssets = totalCustomerOutstanding + stockValue;
      const totalLiabilities = totalSupplierOutstanding;
      const equity = totalAssets - totalLiabilities;

      res.json({
        success: true,
        data: {
          assets: {
            customerOutstanding: totalCustomerOutstanding,
            stockValue,
            stockSellingValue,
            totalAssets,
          },
          liabilities: {
            supplierOutstanding: totalSupplierOutstanding,
            totalLiabilities,
          },
          equity,
          profitLoss: {
            revenue,
            expenses,
            netProfit,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getCustomerLedger(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const companyId = req.user!.companyId;

      const customers = await prisma.customer.findMany({
        where: { companyId },
        include: {
          _count: { select: { invoices: true, payments: true } },
        },
        orderBy: { name: 'asc' },
      });

      // Get total invoice and payment amounts per customer
      const customersWithLedger = await Promise.all(
        customers.map(async (customer) => {
          const [invoices, payments] = await Promise.all([
            prisma.invoice.aggregate({
              where: { customerId: customer.id, companyId },
              _sum: { total: true, paidAmount: true },
            }),
            prisma.payment.aggregate({
              where: { customerId: customer.id, companyId, status: 'COMPLETED' },
              _sum: { amount: true },
            }),
          ]);

          return {
            ...customer,
            ledger: {
              totalInvoiced: invoices._sum.total || 0,
              totalPaid: payments._sum.amount || 0,
              outstanding: customer.outstanding,
            },
          };
        })
      );

      res.json({
        success: true,
        data: customersWithLedger,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDashboardStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const companyId = req.user!.companyId;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const firstOfYear = new Date(today.getFullYear(), 0, 1);

      const [
        todaySales,
        monthlySales,
        yearlySales,
        totalOutstanding,
        totalCustomers,
        totalProducts,
        totalInvoices,
        recentTransactions,
      ] = await Promise.all([
        prisma.invoice.aggregate({
          where: { companyId, createdAt: { gte: today }, status: { in: ['PAID', 'PARTIAL'] } },
          _sum: { total: true },
        }),
        prisma.invoice.aggregate({
          where: { companyId, createdAt: { gte: firstOfMonth }, status: { in: ['PAID', 'PARTIAL'] } },
          _sum: { total: true },
        }),
        prisma.invoice.aggregate({
          where: { companyId, createdAt: { gte: firstOfYear }, status: { in: ['PAID', 'PARTIAL'] } },
          _sum: { total: true },
        }),
        prisma.customer.aggregate({
          where: { companyId },
          _sum: { outstanding: true },
        }),
        prisma.customer.count({ where: { companyId } }),
        prisma.product.count({ where: { companyId } }),
        prisma.invoice.count({ where: { companyId } }),
        prisma.invoice.findMany({
          where: { companyId },
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { customer: { select: { name: true } } },
        }),
      ]);

      res.json({
        success: true,
        data: {
          todaySales: todaySales._sum.total || 0,
          monthlySales: monthlySales._sum.total || 0,
          yearlySales: yearlySales._sum.total || 0,
          outstanding: totalOutstanding._sum.outstanding || 0,
          totalCustomers,
          totalProducts,
          totalInvoices,
          recentTransactions,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
