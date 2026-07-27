import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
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

interface LoginOptions {
  forceLogin?: boolean;
  deviceInfo?: string;
  ipAddress?: string;
}

const ADMIN_ROLES = ['OWNER', 'ADMIN'];
const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

// Lockout config per role type
const LOCKOUT_CONFIG = {
  admin: { maxAttempts: 3, lockoutMinutes: 30 },
  staff: { maxAttempts: 5, lockoutMinutes: 15 },
};

export class AuthService {
  // ── Registration ──────────────────────────────────────────
  async register(data: RegisterData, options?: LoginOptions) {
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
    const tokenHash = this._hashToken(refreshToken);

    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        tokenHash,
        deviceInfo: options?.deviceInfo || null,
        ipAddress: options?.ipAddress || null,
        isActive: true,
        lastActivity: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    return {
      accessToken, refreshToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, companyId: user.companyId },
    };
  }

  // ── Generic login (backward compat) ──────────────────────
  async login(email: string, password: string, options?: LoginOptions) {
    const user = await this._findAndVerify(email, password);
    return this._handleLogin(user, options);
  }

  // ── Admin-only login ──────────────────────────────────────
  async loginAsAdmin(email: string, password: string, options?: LoginOptions) {
    const user = await this._findAndVerify(email, password, 'admin');
    if (!ADMIN_ROLES.includes(user.role)) {
      throw new AppError(
        'Access denied. This account does not have admin privileges. Please use the Staff Login page.',
        403
      );
    }
    return this._handleLogin(user, options);
  }

  // ── Staff-only login ──────────────────────────────────────
  async loginAsStaff(email: string, password: string, options?: LoginOptions) {
    const user = await this._findAndVerify(email, password, 'staff');
    if (ADMIN_ROLES.includes(user.role)) {
      throw new AppError(
        'Access denied. Admin users must use the Admin Login page.',
        403
      );
    }
    return this._handleLogin(user, options);
  }

  // ── Token Refresh (with theft detection + idle check) ─────
  async refreshToken(token: string) {
    if (!token) throw new AppError('Refresh token required', 400);

    // Step 1: Verify the JWT itself
    let decoded: { id: string };
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as { id: string };
    } catch {
      throw new AppError('Invalid refresh token', 401);
    }

    // Step 2: Find session by token hash (rotation check)
    const tokenHash = this._hashToken(token);
    const session = await prisma.session.findFirst({
      where: { tokenHash, isActive: true, expiresAt: { gt: new Date() } },
      include: { user: true },
    });

    // TOKEN THEFT DETECTION: JWT is valid but no matching hash in DB
    if (!session) {
      // Check if this user has ANY sessions — if so, this is a reused token (theft)
      const userSessions = await prisma.session.findMany({ where: { userId: decoded.id } });
      if (userSessions.length > 0) {
        // THEFT DETECTED — revoke ALL sessions for this user
        await prisma.session.deleteMany({ where: { userId: decoded.id } });
        await prisma.auditLog.create({
          data: {
            userId: decoded.id,
            companyId: (await prisma.user.findUnique({ where: { id: decoded.id } }))?.companyId || '',
            action: 'TOKEN_THEFT_DETECTED',
            entity: 'SESSION',
            details: { message: 'Refresh token reuse detected. All sessions revoked.' },
          },
        });
        throw new AppError('Security alert: Session compromised. All sessions revoked. Please login again.', 401);
      }
      throw new AppError('Invalid refresh token', 401);
    }

    // Step 3: Check if user is still active (admin deactivation)
    if (!session.user.isActive) {
      await prisma.session.deleteMany({ where: { userId: session.user.id } });
      throw new AppError('Your account has been deactivated. Contact your administrator.', 403);
    }

    // Step 4: Check idle timeout (15 min no activity)
    const idleTime = Date.now() - session.lastActivity.getTime();
    if (idleTime > IDLE_TIMEOUT_MS) {
      await prisma.session.delete({ where: { id: session.id } });
      throw new AppError('Session expired due to inactivity. Please login again.', 401);
    }

    // Step 5: Rotate tokens — delete old, create new
    const { accessToken, refreshToken: newRefreshToken } = this.generateTokens(session.user);
    const newTokenHash = this._hashToken(newRefreshToken);

    await prisma.session.update({
      where: { id: session.id },
      data: {
        refreshToken: newRefreshToken,
        tokenHash: newTokenHash,
        lastActivity: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  // ── Activity update (called by middleware on each request) ─
  async updateActivity(userId: string) {
    await prisma.session.updateMany({
      where: { userId, isActive: true },
      data: { lastActivity: new Date() },
    });
  }

  // ── Profile ───────────────────────────────────────────────
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, name: true, email: true, phone: true, role: true,
        companyId: true, avatar: true, company: { select: { name: true } },
      },
    });
    if (!user) throw new AppError('User not found', 404);
    return user;
  }

  // ── Logout ────────────────────────────────────────────────
  async logout(userId: string) {
    await prisma.session.deleteMany({ where: { userId } });
  }

  // ── Add Staff ─────────────────────────────────────────────
  async addStaff(data: AddStaffData) {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) throw new AppError('Email already registered', 400);

    const hashedPassword = await bcrypt.hash(data.password, 12);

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
        id: true, name: true, email: true, phone: true,
        role: true, companyId: true, createdAt: true,
      },
    });

    return user;
  }

  // ── Check Force Logout (called by middleware) ─────────────
  async isForceLoggedOut(userId: string, accessToken: string): Promise<boolean> {
    const tokenHash = this._hashToken(accessToken);
    const entry = await prisma.forceLogoutRegistry.findFirst({
      where: { userId, tokenHash, expiresAt: { gt: new Date() } },
    });
    return !!entry;
  }

  // ══════════════════════════════════════════════════════════
  // PRIVATE HELPERS
  // ══════════════════════════════════════════════════════════

  private async _findAndVerify(email: string, password: string, roleType?: 'admin' | 'staff') {
    const user = await prisma.user.findUnique({ where: { email } });

    // Always run bcrypt.compare even if user not found (prevent timing attack)
    if (!user) {
      await bcrypt.compare(password, '$2a$12$dummyhashtopreventtimingattacks000000000000000000000');
      throw new AppError('Invalid credentials', 401);
    }

    // Check if account is locked
    if (user.lockoutUntil && user.lockoutUntil > new Date()) {
      const remainingMinutes = Math.ceil((user.lockoutUntil.getTime() - Date.now()) / 60000);
      throw new AppError(`Account locked. Try again in ${remainingMinutes} minutes.`, 423);
    }

    // Check if account is active
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Contact your administrator.', 403);
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      // Increment failed attempts
      const config = roleType === 'admin' ? LOCKOUT_CONFIG.admin : LOCKOUT_CONFIG.staff;
      const newAttempts = user.failedLoginAttempts + 1;
      const remaining = config.maxAttempts - newAttempts;

      const updateData: any = { failedLoginAttempts: newAttempts };

      // Lock account if max attempts reached
      if (newAttempts >= config.maxAttempts) {
        updateData.lockoutUntil = new Date(Date.now() + config.lockoutMinutes * 60 * 1000);
        await prisma.user.update({ where: { id: user.id }, data: updateData });
        throw new AppError(
          `Account locked. Try again in ${config.lockoutMinutes} minutes.`,
          423
        );
      }

      await prisma.user.update({ where: { id: user.id }, data: updateData });
      throw new AppError(
        `Invalid email or password. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`,
        401
      );
    }

    // Successful auth — reset failed attempts
    if (user.failedLoginAttempts > 0) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockoutUntil: null },
      });
    }

    return user;
  }

  private async _handleLogin(
    user: { id: string; name: string; email: string; role: string; companyId: string },
    options?: LoginOptions
  ) {
    // Check for existing active session (single-device enforcement)
    const activeSession = await prisma.session.findFirst({
      where: { userId: user.id, isActive: true, expiresAt: { gt: new Date() } },
    });

    // Check idle: if active session exists but idle > 15 min, auto-clear it
    if (activeSession) {
      const idleTime = Date.now() - activeSession.lastActivity.getTime();
      if (idleTime > IDLE_TIMEOUT_MS) {
        // Session idle — auto-clear, allow normal login
        await prisma.session.delete({ where: { id: activeSession.id } });
      } else if (!options?.forceLogin) {
        // Active session on another device — ask user for confirmation
        return {
          requireSessionConfirmation: true,
          message: 'There is an active session on another device. Do you want to end it and login here?',
          user: { id: user.id, name: user.name, email: user.email, role: user.role, companyId: user.companyId },
        };
      } else {
        // Force login — register force-logout for old session
        await prisma.forceLogoutRegistry.create({
          data: {
            userId: user.id,
            tokenHash: activeSession.tokenHash || 'force-logout',
            reason: 'NEW_DEVICE_LOGIN',
            expiresAt: new Date(Date.now() + 30 * 60 * 1000), // keep in registry for 30 min
          },
        });
        // Delete old session
        await prisma.session.delete({ where: { id: activeSession.id } });
      }
    }

    // Issue new tokens
    return this._issueTokens(user, options);
  }

  private async _issueTokens(
    user: { id: string; name: string; email: string; role: string; companyId: string },
    options?: LoginOptions
  ) {
    const { accessToken, refreshToken } = this.generateTokens(user);
    const tokenHash = this._hashToken(refreshToken);

    // Create session and update lastLoginAt in parallel
    await Promise.all([
      prisma.session.create({
        data: {
          userId: user.id,
          refreshToken,
          tokenHash,
          deviceInfo: options?.deviceInfo || null,
          ipAddress: options?.ipAddress || null,
          isActive: true,
          lastActivity: new Date(),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
    ]);

    // Audit log — fire and forget (don't slow down login)
    prisma.auditLog.create({
      data: {
        userId: user.id, companyId: user.companyId,
        action: 'LOGIN', entity: 'USER', entityId: user.id,
        details: {
          ip: options?.ipAddress || 'unknown',
          device: options?.deviceInfo || 'unknown',
        },
      },
    }).catch(() => {});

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

  private _hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}
