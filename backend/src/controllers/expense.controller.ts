import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class ExpenseController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '10', category = '', search = '' } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      const where = {
        companyId: req.user!.companyId,
        ...(category && { category: category as string }),
        ...(search && {
          OR: [
            { description: { contains: search as string, mode: 'insensitive' as const } },
            { paidTo: { contains: search as string, mode: 'insensitive' as const } },
          ],
        }),
      };

      const [expenses, total] = await Promise.all([
        prisma.expense.findMany({
          where,
          skip,
          take: limitNum,
          orderBy: { date: 'desc' },
        }),
        prisma.expense.count({ where }),
      ]);

      res.json({
        success: true,
        data: expenses,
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
      const expense = await prisma.expense.create({
        data: {
          ...req.body,
          companyId: req.user!.companyId,
          date: new Date(req.body.date),
        },
      });

      res.status(201).json({ success: true, data: expense });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const existing = await prisma.expense.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!existing) {
        throw new AppError('Expense not found', 404);
      }

      const expense = await prisma.expense.update({
        where: { id },
        data: {
          ...req.body,
          ...(req.body.date && { date: new Date(req.body.date) }),
        },
      });

      res.json({ success: true, data: expense });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const existing = await prisma.expense.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!existing) {
        throw new AppError('Expense not found', 404);
      }

      await prisma.expense.delete({ where: { id } });

      res.json({ success: true, message: 'Expense deleted' });
    } catch (error) {
      next(error);
    }
  }

  async getSummary(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query;

      const where = {
        companyId: req.user!.companyId,
        ...(startDate && endDate && {
          date: {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string),
          },
        }),
      };

      const expenses = await prisma.expense.groupBy({
        by: ['category'],
        where,
        _sum: { amount: true },
        _count: true,
      });

      res.json({ success: true, data: expenses });
    } catch (error) {
      next(error);
    }
  }
}
