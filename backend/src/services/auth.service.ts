import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  companyName: string;
  phone: string;
}

interface AddStaffData {
  name: string;
  email: string;
  phone?: string;
  password: string;
  companyId: string;
}

const ADMIN_ROLES = ['OWNER', 'ADMIN'];

export class AuthService {
  async register(data: RegisterData) {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) throw new AppError('Email already registered', 400);

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const company = await prisma.company.create({
      data: { name: data.companyName, email: data.email, phone: data.phone },
    });

    const user = await prisma.user.create({
      data: {
        name: data.name, email: data.email, password: hashedPassword,
        phone: data.phone, role: 'OWNER', companyId: company.id,
      },
    });

    const { accessToken, refreshToken } = this.generateTokens(user);
    await prisma.session.create({
      data: { userId: user.id, refreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    });

    return { accessToken, refreshToken, user: { id: user.id, name: user.name, email: user.email, role: user.role, companyId: user.companyId } };
  }

  // Generic login (kept for backward compat)
  async login(email: string, password: string) {
    const user = await this._findAndVerify(email, password);
    return this._issueTokens(user);
  }

  // Admin-only login — rejects staff/employee credentials
  async loginAsAdmin(email: string, password: string) {
    const user = await this._findAndVerify(email, password);
    if (!ADMIN_ROLES.includes(user.role)) {
      throw new AppError(
        'Access denied. This account does not have admin privileges. Please use the Staff Login page.',
        403
      );
    }
    return this._issueTokens(user);
  }

  // Staff-only login — rejects admin/owner credentials
  async loginAsStaff(email: string, password: string) {
    const user = await this._findAndVerify(email, password);
    if (ADMIN_ROLES.includes(user.role)) {
      throw new AppError(
        'Access denied. Admin users must use the Admin Login page.',
        403
      );
    }
    return this._issueTokens(user);
  }

  async refreshToken(token: string) {
    if (!token) throw new AppError('Refresh token required', 400);

    const session = await prisma.session.findFirst({
      where: { refreshToken: token, expiresAt: { gt: new Date() } },
      include: { user: true },
    });
    if (!session) throw new AppError('Invalid refresh token', 401);

    const { accessToken, refreshToken } = this.generateTokens(session.user);
    await prisma.session.update({
      where: { id: session.id },
      data: { refreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    });

    return { accessToken, refreshToken };
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, phone: true, role: true, companyId: true, avatar: true, company: { select: { name: true } } },
    });
    if (!user) throw new AppError('User not found', 404);
    return user;
  }

  async logout(userId: string) {
    await prisma.session.deleteMany({ where: { userId } });
  }

  async addStaff(data: AddStaffData) {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 12);

    // Create staff user with EMPLOYEE role
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        phone: data.phone || null,
        role: 'EMPLOYEE',
        companyId: data.companyId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        companyId: true,
        createdAt: true,
      },
    });

    return user;
  }

  // ── Private helpers ───────────────────────────────────────
  private async _findAndVerify(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError('Invalid credentials', 401);
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new AppError('Invalid credentials', 401);
    return user;
  }

  private async _issueTokens(user: { id: string; name: string; email: string; role: string; companyId: string }) {
    const { accessToken, refreshToken } = this.generateTokens(user);

    await prisma.session.create({
      data: { userId: user.id, refreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id, companyId: user.companyId,
        action: 'LOGIN', entity: 'USER', entityId: user.id,
        details: { ip: 'unknown' },
      },
    });

    return {
      accessToken, refreshToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, companyId: user.companyId },
    };
  }

  private generateTokens(user: { id: string; email: string; role: string; companyId: string }) {
    const accessTokenExpiry = (process.env.JWT_EXPIRES_IN || '15m') as SignOptions['expiresIn'];
    const refreshTokenExpiry = (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as SignOptions['expiresIn'];

    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role, companyId: user.companyId },
      process.env.JWT_SECRET!,
      { expiresIn: accessTokenExpiry }
    );
    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: refreshTokenExpiry }
    );
    return { accessToken, refreshToken };
  }
}
