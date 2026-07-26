import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class PurchaseController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '20', search = '', status = '' } = req.query;
      const pageNum  = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip     = (pageNum - 1) * limitNum;

      const where = {
        companyId: req.user!.companyId,
        ...(status && { status: status as string }),
        ...(search && {
          OR: [
            { purchaseNumber: { contains: search as string, mode: 'insensitive' as const } },
            { supplier: { name:  { contains: search as string, mode: 'insensitive' as const } } },
          ],
        }),
      };

      const [purchases, total] = await Promise.all([
        prisma.purchase.findMany({
          where, skip, take: limitNum,
          orderBy: { createdAt: 'desc' },
          include: { supplier: { select: { name: true, company: true } } },
        }),
        prisma.purchase.count({ where }),
      ]);

      res.json({ success: true, data: purchases, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
    } catch (error) { next(error); }
  }

  async getSuppliers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const suppliers = await prisma.supplier.findMany({
        where: { companyId: req.user!.companyId },
        orderBy: { name: 'asc' },
      });
      res.json({ success: true, data: suppliers });
    } catch (error) { next(error); }
  }

  async createSupplier(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const supplier = await prisma.supplier.create({
        data: { ...req.body, companyId: req.user!.companyId },
      });
      res.status(201).json({ success: true, data: supplier });
    } catch (error) { next(error); }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { supplierId, subtotal, gstAmount, total, status, notes, date } = req.body;

      const count = await prisma.purchase.count({ where: { companyId: req.user!.companyId } });
      const purchaseNumber = 'PO-' + new Date().getFullYear() + '-' + String(count + 1).padStart(4, '0');

      const purchase = await prisma.purchase.create({
        data: {
          purchaseNumber,
          supplierId,
          companyId: req.user!.companyId,
          subtotal:  subtotal  ?? 0,
          gstAmount: gstAmount ?? 0,
          total:     total     ?? 0,
          status:    status    ?? 'PENDING',
          notes:     notes     ?? null,
          date:      date ? new Date(date) : new Date(),
        },
        include: { supplier: { select: { name: true } } },
      });

      res.status(201).json({ success: true, data: purchase });
    } catch (error) { next(error); }
  }

  async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const purchase = await prisma.purchase.findFirst({
        where: { id, companyId: req.user!.companyId },
        include: {
          supplier: {
            select: {
              name: true,
              company: true,
              email: true,
              phone: true,
              gst: true,
              address: true,
              city: true,
              state: true,
              outstanding: true,
            },
          },
        },
      });
      if (!purchase) throw new AppError('Purchase not found', 404);
      res.json({ success: true, data: purchase });
    } catch (error) { next(error); }
  }

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const existing = await prisma.purchase.findFirst({ where: { id, companyId: req.user!.companyId } });
      if (!existing) throw new AppError('Purchase not found', 404);

      const purchase = await prisma.purchase.update({ where: { id }, data: { status: req.body.status } });
      res.json({ success: true, data: purchase });
    } catch (error) { next(error); }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const existing = await prisma.purchase.findFirst({ where: { id, companyId: req.user!.companyId } });
      if (!existing) throw new AppError('Purchase not found', 404);

      await prisma.purchase.delete({ where: { id } });
      res.json({ success: true, message: 'Purchase order deleted' });
    } catch (error) { next(error); }
  }
}
