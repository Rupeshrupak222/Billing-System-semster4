import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../config/database';
import { AppError } from './errorHandler';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    companyId: string;
  };
}

// In-memory cache for force-logout and deactivated users
// Avoids hitting DB on every single request
const forceLogoutCache = new Map<string, number>(); // userId -> timestamp (seconds)
const deactivatedUsers = new Set<string>(); // userId set

// Cache TTL: refresh every 5 seconds for near-instant force-logout detection
let lastCacheRefresh = 0;
const CACHE_TTL = 5_000; // 5 seconds

async function refreshCacheIfNeeded() {
  if (Date.now() - lastCacheRefresh < CACHE_TTL) return;
  lastCacheRefresh = Date.now();

  try {
    // Batch fetch force-logout entries and deactivated users
    const [forceLogouts, inactive] = await Promise.all([
      prisma.forceLogoutRegistry.findMany({
        where: { expiresAt: { gt: new Date() } },
        select: { userId: true, createdAt: true },
      }),
      prisma.user.findMany({
        where: { isActive: false },
        select: { id: true },
      }),
    ]);

    forceLogoutCache.clear();
    for (const fl of forceLogouts) {
      const existing = forceLogoutCache.get(fl.userId);
      const ts = Math.floor(fl.createdAt.getTime() / 1000);
      if (!existing || ts > existing) {
        forceLogoutCache.set(fl.userId, ts);
      }
    }

    deactivatedUsers.clear();
    for (const u of inactive) {
      deactivatedUsers.add(u.id);
    }
  } catch {
    // Ignore cache refresh errors — use stale cache
  }
}

export const authenticate = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Access token required', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string;
      email: string;
      role: string;
      companyId: string;
      iat: number;
    };

    // Refresh cache in background (non-blocking after first call)
    await refreshCacheIfNeeded();

    // Check force-logout from cache (instant — no DB hit)
    const forceLogoutTime = forceLogoutCache.get(decoded.id);
    if (forceLogoutTime && forceLogoutTime > decoded.iat) {
      throw new AppError('FORCE_LOGOUT', 401);
    }

    // Check deactivation from cache (instant — no DB hit)
    if (deactivatedUsers.has(decoded.id)) {
      throw new AppError('Your account has been deactivated.', 403);
    }

    // Update session activity — fire and forget (single non-blocking DB call)
    prisma.session.updateMany({
      where: { userId: decoded.id, isActive: true },
      data: { lastActivity: new Date() },
    }).catch(() => {});

    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError('Invalid or expired token', 401));
    }
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }

    next();
  };
};

// Export for manual cache invalidation (called after force-login or deactivation)
export function invalidateAuthCache() {
  lastCacheRefresh = 0;
}
