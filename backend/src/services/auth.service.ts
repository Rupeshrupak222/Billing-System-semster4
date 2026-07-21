import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import argon2 from 'argon2';
import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  companyName: string;
  phone: string;
}

export class AuthService {
  async register(data: RegisterData) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    const hashedPassword = await argon2.hash(data.password);

    // Create company first
    const company = await prisma.company.create({
      data: {
        name: data.companyName,
        email: data.email,
        phone: data.phone,
      },
    });

    // Create user with OWNER role
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        phone: data.phone,
        role: 'OWNER',
        companyId: company.id,
      },
    });

    const { accessToken, refreshToken } = this.generateTokens(user);

    // Store refresh token
    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
      },
    };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await argon2.verify(user.password, password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const { accessToken, refreshToken } = this.generateTokens(user);

    // Store refresh token
    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // Log activity
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        companyId: user.companyId,
        action: 'LOGIN',
        entity: 'USER',
        entityId: user.id,
        details: { ip: 'unknown' },
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
      },
    };
  }

  async refreshToken(token: string) {
    if (!token) {
      throw new AppError('Refresh token required', 400);
    }

    const session = await prisma.session.findFirst({
      where: { refreshToken: token, expiresAt: { gt: new Date() } },
      include: { user: true },
    });

    if (!session) {
      throw new AppError('Invalid refresh token', 401);
    }

    const { accessToken, refreshToken } = this.generateTokens(session.user);

    // Rotate refresh token
    await prisma.session.update({
      where: { id: session.id },
      data: {
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken };
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        companyId: true,
        avatar: true,
        company: { select: { name: true } },
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async logout(userId: string) {
    await prisma.session.deleteMany({
      where: { userId },
    });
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
