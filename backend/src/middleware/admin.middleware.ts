import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { AppError } from './errorHandler';

const ADMIN_ROLES = ['OWNER', 'ADMIN'];

/**
 * Allows only OWNER and ADMIN roles.
 * Must be used AFTER the `authenticate` middleware.
 */
export const adminMiddleware = (req: AuthRequest, _res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }
  if (!ADMIN_ROLES.includes(req.user.role)) {
    return next(new AppError('Admin access required. Staff users cannot access this resource.', 403));
  }
  next();
};
