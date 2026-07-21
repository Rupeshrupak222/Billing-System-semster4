import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class CustomerController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '10', search = '', sortBy = 'createdAt', order = 'desc' } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      const where = {
        companyId: req.user!.companyId,
        ...(search && {
          OR: [
            { name: { contains: search as string, mode: 'insensitive' as const } },
            { company: { contains: search as string, mode: 'insensitive' as const } },
            { email: { contains: search as string, mode: 'insensitive' as const } },
            { phone: { contains: search as string, mode: 'insensitive' as const } },
          ],
        }),
      };

      const [customers, total] = await Promise.all([
        prisma.customer.findMany({
          where,
          skip,
          take: limitNum,
          orderBy: { [sortBy as string]: order },
        }),
        prisma.customer.count({ where }),
      ]);

      res.json({
        success: true,
        data: customers,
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

      const customer = await prisma.customer.findFirst({
        where: { id, companyId: req.user!.companyId },
        include: {
          invoices: { take: 10, orderBy: { createdAt: 'desc' } },
          payments: { take: 10, orderBy: { createdAt: 'desc' } },
        },
      });

      if (!customer) {
        throw new AppError('Customer not found', 404);
      }

      res.json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const customer = await prisma.customer.create({
        data: {
          ...req.body,
          companyId: req.user!.companyId,
        },
      });

      res.status(201).json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const existing = await prisma.customer.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!existing) {
        throw new AppError('Customer not found', 404);
      }

      const customer = await prisma.customer.update({
        where: { id },
        data: req.body,
      });

      res.json({ success: true, data: customer });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const existing = await prisma.customer.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!existing) {
        throw new AppError('Customer not found', 404);
      }

      await prisma.customer.delete({ where: { id } });

      res.json({ success: true, message: 'Customer deleted' });
    } catch (error) {
      next(error);
    }
  }

  async getLedger(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const [invoices, payments] = await Promise.all([
        prisma.invoice.findMany({
          where: { customerId: id, companyId: req.user!.companyId },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.payment.findMany({
          where: { customerId: id, companyId: req.user!.companyId },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      res.json({ success: true, data: { invoices, payments } });
    } catch (error) {
      next(error);
    }
  }
}
