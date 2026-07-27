import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class NotificationController {
  /**
   * GET /api/notifications
   * Returns notifications for the current user based on their role.
   * - ADMIN/OWNER sees notifications targeted at ADMIN or ALL
   * - EMPLOYEE (staff) sees notifications targeted at STAFF or ALL
   */
  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userRole = req.user!.role; // e.g. "ADMIN", "OWNER", "EMPLOYEE"
      const isStaff = userRole === 'EMPLOYEE';

      // Determine which targetRole values the user can see
      const allowedRoles = isStaff ? ['STAFF', 'ALL'] : ['ADMIN', 'ALL'];

      const notifications = await prisma.notification.findMany({
        where: {
          companyId: req.user!.companyId,
          targetRole: { in: allowedRoles },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      res.json({
        success: true,
        data: notifications,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/notifications/:id/read
   * Mark a single notification as read.
   */
  async markAsRead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const notification = await prisma.notification.findFirst({
        where: { id, companyId: req.user!.companyId },
      });

      if (!notification) {
        throw new AppError('Notification not found', 404);
      }

      await prisma.notification.update({
        where: { id },
        data: { read: true },
      });

      res.json({ success: true, message: 'Marked as read' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/notifications/read-all
   * Mark all notifications for the user's role as read.
   */
  async markAllAsRead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userRole = req.user!.role;
      const isStaff = userRole === 'EMPLOYEE';
      const allowedRoles = isStaff ? ['STAFF', 'ALL'] : ['ADMIN', 'ALL'];

      await prisma.notification.updateMany({
        where: {
          companyId: req.user!.companyId,
          targetRole: { in: allowedRoles },
          read: false,
        },
        data: { read: true },
      });

      res.json({ success: true, message: 'All marked as read' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Helper: Create a notification (used internally by other controllers)
   */
  static async create(data: {
    companyId: string;
    targetRole: 'ADMIN' | 'STAFF' | 'ALL';
    type: string;
    title: string;
    body: string;
    metadata?: any;
  }) {
    return prisma.notification.create({ data });
  }
}

