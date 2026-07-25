import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class UserController {
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await prisma.user.findMany({
        where: { companyId: req.user!.companyId },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, email, password, phone, role } = req.body;
      if (!name?.trim()) throw new AppError('Name is required', 400);
      if (!email?.trim()) throw new AppError('Email is required', 400);
      if (!password?.trim()) throw new AppError('Password is required', 400);

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new AppError('Email already in use', 409);

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: hashedPassword,
          phone,
          role: role || 'EMPLOYEE',
          companyId: req.user!.companyId,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

      res.status(201).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      const user = await prisma.user.findFirst({
        where: { id, companyId: req.user!.companyId },
      });
      if (!user) throw new AppError('User not found', 404);

      const updated = await prisma.user.update({
        where: { id },
        data: { isActive },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, phone } = req.body;
      if (!name?.trim()) throw new AppError('Name is required', 400);

      const user = await prisma.user.update({
        where: { id: req.user!.id },
        data: { name: name.trim(), phone },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
        },
      });

      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      // Cannot delete yourself
      if (id === req.user!.id) {
        throw new AppError('Cannot delete your own account', 400);
      }

      const user = await prisma.user.findFirst({
        where: { id, companyId: req.user!.companyId },
      });
      if (!user) throw new AppError('User not found', 404);

      await prisma.session.deleteMany({ where: { userId: id } });
      await prisma.user.delete({ where: { id } });

      res.json({ success: true, message: 'User deleted' });
    } catch (error) {
      next(error);
    }
  }
}

