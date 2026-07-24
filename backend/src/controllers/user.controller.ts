import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class UserController {
  async getStaffMembers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user!;

      // Only admin/owner can view staff
      if (!['OWNER', 'ADMIN'].includes(user.role)) {
        throw new AppError('Admin access required', 403);
      }

      const staff = await prisma.user.findMany({
        where: {
          companyId: user.companyId,
          role: 'EMPLOYEE',
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      res.json({
        success: true,
        data: staff,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const adminUser = req.user!;

      // Only admin/owner can delete users
      if (!['OWNER', 'ADMIN'].includes(adminUser.role)) {
        throw new AppError('Admin access required', 403);
      }

      // Find the user to delete
      const userToDelete = await prisma.user.findUnique({
        where: { id },
      });

      if (!userToDelete) {
        throw new AppError('User not found', 404);
      }

      // Prevent deleting users from different companies
      if (userToDelete.companyId !== adminUser.companyId) {
        throw new AppError('Cannot delete user from another company', 403);
      }

      // Prevent deleting owner
      if (userToDelete.role === 'OWNER') {
        throw new AppError('Cannot delete company owner', 403);
      }

      // Soft delete by setting isActive to false
      await prisma.user.update({
        where: { id },
        data: { isActive: false },
      });

      res.json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
