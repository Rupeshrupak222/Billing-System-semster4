import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export class StudentController {
  // ── Students ────────────────────────────────────────────
  async getStudents(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { search = '', class: cls = '' } = req.query;
      const where: any = { companyId: req.user!.companyId };

      if (search) {
        where.OR = [
          { name: { contains: search as string, mode: 'insensitive' as const } },
          { rollNo: { contains: search as string, mode: 'insensitive' as const } },
          { parentName: { contains: search as string, mode: 'insensitive' as const } },
        ];
      }
      if (cls) where.class = cls as string;

      const students = await prisma.student.findMany({
        where,
        include: { _count: { select: { fees: true } } },
        orderBy: { name: 'asc' },
      });

      res.json({ success: true, data: students });
    } catch (error) {
      next(error);
    }
  }

  async getStudentById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const student = await prisma.student.findFirst({
        where: { id: req.params.id, companyId: req.user!.companyId },
        include: { fees: { orderBy: { dueDate: 'desc' } } },
      });
      if (!student) throw new AppError('Student not found', 404);
      res.json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  }

  async createStudent(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, class: cls, section, rollNo, phone, parentName, parentPhone, address } = req.body;
      if (!name?.trim()) throw new AppError('Student name is required', 400);

      const student = await prisma.student.create({
        data: {
          name: name.trim(),
          class: cls || '',
          section,
          rollNo,
          phone,
          parentName,
          parentPhone,
          address,
          companyId: req.user!.companyId,
        },
      });

      res.status(201).json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  }

  async updateStudent(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const existing = await prisma.student.findFirst({
        where: { id: req.params.id, companyId: req.user!.companyId },
      });
      if (!existing) throw new AppError('Student not found', 404);

      const student = await prisma.student.update({
        where: { id: req.params.id },
        data: req.body,
      });

      res.json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  }

  async deleteStudent(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const existing = await prisma.student.findFirst({
        where: { id: req.params.id, companyId: req.user!.companyId },
      });
      if (!existing) throw new AppError('Student not found', 404);

      await prisma.studentFee.deleteMany({ where: { studentId: req.params.id } });
      await prisma.student.delete({ where: { id: req.params.id } });

      res.json({ success: true, message: 'Student deleted' });
    } catch (error) {
      next(error);
    }
  }

  // ── Fees ────────────────────────────────────────────────
  async getFees(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { status, feeType, studentId } = req.query;
      const where: any = { companyId: req.user!.companyId };

      if (studentId) where.studentId = studentId as string;
      if (status) where.status = status as string;
      if (feeType) where.feeType = feeType as string;

      const fees = await prisma.studentFee.findMany({
        where,
        include: { student: { select: { name: true, class: true, rollNo: true } } },
        orderBy: { dueDate: 'desc' },
      });

      res.json({ success: true, data: fees });
    } catch (error) {
      next(error);
    }
  }

  async createFee(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { studentId, feeType, amount, dueDate, notes } = req.body;
      if (!studentId) throw new AppError('Student ID is required', 400);
      if (!amount || amount <= 0) throw new AppError('Valid amount is required', 400);

      const student = await prisma.student.findFirst({
        where: { id: studentId, companyId: req.user!.companyId },
      });
      if (!student) throw new AppError('Student not found', 404);

      const fee = await prisma.studentFee.create({
        data: {
          studentId,
          feeType: feeType || 'Tuition Fee',
          amount,
          dueDate: dueDate ? new Date(dueDate) : new Date(),
          notes,
          companyId: req.user!.companyId,
          status: 'pending',
        },
        include: { student: { select: { name: true, class: true, rollNo: true } } },
      });

      res.status(201).json({ success: true, data: fee });
    } catch (error) {
      next(error);
    }
  }

  async collectFee(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { paidAmount, paymentRef, notes } = req.body;

      const fee = await prisma.studentFee.findFirst({
        where: { id, companyId: req.user!.companyId },
      });
      if (!fee) throw new AppError('Fee record not found', 404);

      const amountToPay = paidAmount || fee.amount;
      const newPaid = fee.paidAmount + amountToPay;
      const newStatus = newPaid >= fee.amount ? 'paid' : newPaid > 0 ? 'partial' : 'pending';

      const updated = await prisma.studentFee.update({
        where: { id },
        data: {
          paidAmount: newPaid,
          status: newStatus,
          paidDate: new Date(),
          paymentRef: paymentRef || undefined,
          notes: notes || undefined,
        },
        include: { student: { select: { name: true, class: true, rollNo: true } } },
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }

  async deleteFee(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const existing = await prisma.studentFee.findFirst({
        where: { id: req.params.id, companyId: req.user!.companyId },
      });
      if (!existing) throw new AppError('Fee record not found', 404);

      await prisma.studentFee.delete({ where: { id: req.params.id } });
      res.json({ success: true, message: 'Fee record deleted' });
    } catch (error) {
      next(error);
    }
  }

  // ── Summary ─────────────────────────────────────────────
  async getSummary(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const companyId = req.user!.companyId;

      const [totalStudents, fees, overdueCount] = await Promise.all([
        prisma.student.count({ where: { companyId } }),
        prisma.studentFee.findMany({ where: { companyId } }),
        prisma.studentFee.count({ where: { companyId, status: 'overdue' } }),
      ]);

      const totalCollected = fees.reduce((s, f) => s + f.paidAmount, 0);
      const totalPending = fees.reduce((s, f) => s + (f.amount - f.paidAmount), 0);

      res.json({
        success: true,
        data: {
          totalStudents,
          totalCollected,
          totalPending,
          overdueCount,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

