import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthRequest } from '../middleware/auth';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, password, companyName, phone } = req.body;
      const options = {
        deviceInfo: req.headers['user-agent'] || undefined,
        ipAddress: req.ip || req.socket.remoteAddress || undefined,
      };
      const result = await authService.register({ name, email, password, companyName, phone }, options);

      res.status(201).json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, forceLogin } = req.body;
      const options = {
        forceLogin: forceLogin === true,
        deviceInfo: req.headers['user-agent'] || undefined,
        ipAddress: req.ip || req.socket.remoteAddress || undefined,
      };
      const result = await authService.login(email, password, options);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async loginAsAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, forceLogin } = req.body;
      const options = {
        forceLogin: forceLogin === true,
        deviceInfo: req.headers['user-agent'] || undefined,
        ipAddress: req.ip || req.socket.remoteAddress || undefined,
      };
      const result = await authService.loginAsAdmin(email, password, options);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async loginAsStaff(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, forceLogin } = req.body;
      const options = {
        forceLogin: forceLogin === true,
        deviceInfo: req.headers['user-agent'] || undefined,
        ipAddress: req.ip || req.socket.remoteAddress || undefined,
      };
      const result = await authService.loginAsStaff(email, password, options);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshToken(refreshToken);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await authService.getProfile(req.user!.id);
      res.json({ success: true, user });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await authService.logout(req.user!.id);
      res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
      next(error);
    }
  }

  async addStaff(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, email, phone, password } = req.body;
      const adminUser = req.user!;

      if (!['OWNER', 'ADMIN'].includes(adminUser.role)) {
        throw new Error('Only admins can add staff members');
      }

      const result = await authService.addStaff({
        name, email, phone, password,
        companyId: adminUser.companyId,
      });

      res.status(201).json({ success: true, message: 'Staff member added successfully', user: result });
    } catch (error) {
      next(error);
    }
  }
}
