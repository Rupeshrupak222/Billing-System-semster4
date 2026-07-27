import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { NotificationController } from './notification.controller';

export class PaymentController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '10', search = '', method = '', status = '' } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      const where = {
        companyId: req.user!.companyId,
        ...(search && {
          OR: [
            { reference: { contains: search as string, mode: 'insensitive' as const } },
            { customer: { name: { contains: search as string, mode: 'insensitive' as const } } },
          ],
        }),
        ...(method && { method: method as string }),
        ...(status && { status: status as string }),
      };

      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where,
          skip,
          take: limitNum,
          orderBy: { createdAt: 'desc' },
          include: {
            customer: { select: { name: true, company: true } },
            invoice: { select: { invoiceNumber: true } },
          },
        }),
        prisma.payment.count({ where }),
      ]);

      res.json({
        success: true,
        data: payments,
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

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { invoiceId, customerId, amount, method, reference, notes } = req.body;

      const payment = await prisma.payment.create({
        data: {
          invoiceId,
          customerId,
          companyId: req.user!.companyId,
          amount,
          method,
          reference,
          notes,
          status: 'COMPLETED',
        },
      });

      // Update invoice status if fully paid
      if (invoiceId) {
        const invoice = await prisma.invoice.findUnique({
          where: { id: invoiceId },
          include: { payments: true },
        });

        if (invoice) {
          const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
          const newStatus = totalPaid >= invoice.total ? 'PAID' : 'PARTIAL';

          await prisma.invoice.update({
            where: { id: invoiceId },
            data: { status: newStatus, paidAmount: totalPaid },
          });
        }
      }

      // Update customer outstanding
      if (customerId) {
        const customer = await prisma.customer.findUnique({ where: { id: customerId } });
        if (customer) {
          await prisma.customer.update({
            where: { id: customerId },
            data: { outstanding: { decrement: amount } },
          });
        }
      }

      // Create notification for admin about payment received
      NotificationController.create({
        companyId: req.user!.companyId,
        targetRole: 'ADMIN',
        type: 'payment',
        title: 'Payment Received',
        body: `Payment of ${Math.round(amount).toLocaleString()} received via ${method}`,
        metadata: { paymentId: payment.id, amount, method, invoiceId, customerId },
      }).catch(() => {});

      res.status(201).json({ success: true, data: payment });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const payment = await prisma.payment.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!payment) {
        throw new AppError('Payment not found', 404);
      }

      // Reverse invoice paid amount & status
      if (payment.invoiceId) {
        const invoice = await prisma.invoice.findUnique({
          where: { id: payment.invoiceId },
          include: { payments: true },
        });
        if (invoice) {
          const totalPaid = invoice.payments
            .filter((p) => p.id !== id)
            .reduce((sum, p) => sum + p.amount, 0);
          const newStatus = totalPaid <= 0 ? 'PENDING' : totalPaid >= invoice.total ? 'PAID' : 'PARTIAL';
          await prisma.invoice.update({
            where: { id: payment.invoiceId },
            data: { paidAmount: totalPaid, status: newStatus },
          });
        }
      }

      // Restore customer outstanding
      if (payment.customerId) {
        await prisma.customer.update({
          where: { id: payment.customerId },
          data: { outstanding: { increment: payment.amount } },
        });
      }

      await prisma.payment.delete({ where: { id } });

      res.json({ success: true, message: 'Payment deleted' });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const payment = await prisma.payment.findFirst({
        where: { id, companyId: req.user!.companyId },
        include: {
          customer: true,
          invoice: true,
        },
      });

      if (!payment) {
        throw new AppError('Payment not found', 404);
      }

      res.json({ success: true, data: payment });
    } catch (error) {
      next(error);
    }
  }
}
