import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin.middleware';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema } from '../validators/auth.validator';

const router = Router();
const controller = new AuthController();

router.post('/register',      validate(registerSchema), controller.register);
router.post('/login',         validate(loginSchema),    controller.login);
router.post('/admin-login',   validate(loginSchema),    controller.loginAsAdmin);
router.post('/staff-login',   validate(loginSchema),    controller.loginAsStaff);
router.post('/refresh',                                  controller.refreshToken);
router.get('/me',             authenticate,              controller.me);
router.post('/logout',        authenticate,              controller.logout);
router.post('/admin/add-staff', authenticate, adminMiddleware, controller.addStaff);

export { router as authRoutes };
