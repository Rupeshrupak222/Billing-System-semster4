import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class InvoiceController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '10', search = '', type = '', status = '', sortBy = 'createdAt', order = 'desc' } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      const where = {
        companyId: req.user!.companyId,
        ...(search && {
          OR: [
            { invoiceNumber: { contains: search as string, mode: 'insensitive' as const } },
            { customer: { name: { contains: search as string, mode: 'insensitive' as const } } },
          ],
        }),
        ...(type && { type: type as string }),
        ...(status && { status: status as string }),
      };

      const [invoices, total] = await Promise.all([
        prisma.invoice.findMany({
          where,
          skip,
          take: limitNum,
          orderBy: { [sortBy as string]: order },
          include: {
            customer: { select: { name: true, company: true, email: true } },
            items: true,
          },
        }),
        prisma.invoice.count({ where }),
      ]);

      res.json({
        success: true,
        data: invoices,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const invoice = await prisma.invoice.findFirst({
        where: { id, companyId: req.user!.companyId },
        include: {
          customer: true,
          items: { include: { product: true } },
          payments: true,
        },
      });

      if (!invoice) {
        throw new AppError('Invoice not found', 404);
      }

      res.json({ success: true, data: invoice });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { customerId, items, type, discount, shipping, notes, terms, dueDate } = req.body;

      // Calculate totals
      let subtotal = 0;
      let totalGst = 0;

      const processedItems = items.map((item: any) => {
        const amount = item.quantity * item.price;
        const gstAmount = (amount * item.gstPercent) / 100;
        subtotal += amount;
        totalGst += gstAmount;

        return {
          productId: item.productId,
          description: item.description,
          quantity: item.quantity,
          price: item.price,
          gstPercent: item.gstPercent,
          gstAmount,
          amount,
          total: amount + gstAmount,
        };
      });

      const discountAmount = discount || 0;
      const shippingAmount = shipping || 0;
      const grandTotal = subtotal + totalGst - discountAmount + shippingAmount;
      const roundOff = Math.round(grandTotal) - grandTotal;

      // Generate invoice number
      const count = await prisma.invoice.count({
        where: { companyId: req.user!.companyId, type },
      });

      const prefix = type === 'TAX_INVOICE' ? 'INV' : type === 'ESTIMATE' ? 'EST' : type === 'PROFORMA' ? 'PRO' : 'DOC';
      const invoiceNumber = `${prefix}-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;

      const invoice = await prisma.invoice.create({
        data: {
          invoiceNumber,
          type,
          customerId,
          companyId: req.user!.companyId,
          subtotal,
          gstAmount: totalGst,
          discount: discountAmount,
          shipping: shippingAmount,
          roundOff,
          total: Math.round(grandTotal),
          notes,
          terms,
          dueDate: dueDate ? new Date(dueDate) : null,
          status: 'PENDING',
          items: {
            create: processedItems,
          },
        },
        include: {
          customer: true,
          items: true,
        },
      });

      res.status(201).json({ success: true, data: invoice });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Verify ownership before updating
      const existing = await prisma.invoice.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!existing) {
        throw new AppError('Invoice not found', 404);
      }

      const invoice = await prisma.invoice.update({
        where: { id },
        data: { status },
      });

      res.json({ success: true, data: invoice });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const existing = await prisma.invoice.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!existing) {
        throw new AppError('Invoice not found', 404);
      }

      await prisma.invoiceItem.deleteMany({ where: { invoiceId: id } });
      await prisma.invoice.delete({ where: { id } });

      res.json({ success: true, message: 'Invoice deleted' });
    } catch (error) {
      next(error);
    }
  }
}
