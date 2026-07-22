import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { AppError } from './errorHandler';

const STAFF_ROLES = ['EMPLOYEE', 'STAFF'];

/**
 * Allows only EMPLOYEE and STAFF roles.
 * Must be used AFTER the `authenticate` middleware.
 */
export const staffMiddleware = (req: AuthRequest, _res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }
  if (!STAFF_ROLES.includes(req.user.role)) {
    return next(new AppError('Staff access only. Admin users should use the Admin panel.', 403));
  }
  next();
};
