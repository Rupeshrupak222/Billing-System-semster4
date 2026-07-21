import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

export class SettingsController {
  async getCompanySettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const settings = await prisma.company.findUnique({
        where: { id: req.user!.companyId },
      });

      res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  }

  async updateCompanySettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const settings = await prisma.company.update({
        where: { id: req.user!.companyId },
        data: req.body,
      });

      res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  }

  async getInvoiceSettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const settings = await prisma.invoiceSettings.findFirst({
        where: { companyId: req.user!.companyId },
      });

      res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  }

  async updateInvoiceSettings(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const settings = await prisma.invoiceSettings.upsert({
        where: { companyId: req.user!.companyId },
        update: req.body,
        create: {
          ...req.body,
          companyId: req.user!.companyId,
        },
      });

      res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  }
}
