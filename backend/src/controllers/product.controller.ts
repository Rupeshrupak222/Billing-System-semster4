import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class ProductController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '10', search = '', category = '', sortBy = 'createdAt', order = 'desc' } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      const where = {
        companyId: req.user!.companyId,
        ...(search && {
          OR: [
            { name: { contains: search as string, mode: 'insensitive' as const } },
            { sku: { contains: search as string, mode: 'insensitive' as const } },
            { barcode: { contains: search as string, mode: 'insensitive' as const } },
          ],
        }),
        ...(category && { category: category as string }),
      };

      const [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          skip,
          take: limitNum,
          orderBy: { [sortBy as string]: order },
        }),
        prisma.product.count({ where }),
      ]);

      res.json({
        success: true,
        data: products,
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

      const product = await prisma.product.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!product) {
        throw new AppError('Product not found', 404);
      }

      res.json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const product = await prisma.product.create({
        data: {
          ...req.body,
          companyId: req.user!.companyId,
        },
      });

      res.status(201).json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const existing = await prisma.product.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!existing) {
        throw new AppError('Product not found', 404);
      }

      const product = await prisma.product.update({
        where: { id },
        data: req.body,
      });

      res.json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const existing = await prisma.product.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!existing) {
        throw new AppError('Product not found', 404);
      }

      // Remove product reference from invoice items before deleting
      await prisma.invoiceItem.updateMany({
        where: { productId: id },
        data: { productId: null },
      });

      await prisma.product.delete({ where: { id } });

      res.json({ success: true, message: 'Product deleted' });
    } catch (error) {
      next(error);
    }
  }

  async getLowStock(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      // Fetch all products for the company, then filter in JS so we can
      // compare stock against each row's own lowStockThreshold value.
      const products = await prisma.product.findMany({
        where: { companyId: req.user!.companyId },
        orderBy: { stock: 'asc' },
      });

      const lowStock = products.filter((p) => p.stock <= p.lowStockThreshold);

      res.json({ success: true, data: lowStock });
    } catch (error) {
      next(error);
    }
  }
}
