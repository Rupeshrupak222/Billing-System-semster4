import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin.middleware';

const router = Router();
const controller = new UserController();

// Get all staff members (admin only)
router.get('/staff', authenticate, adminMiddleware, controller.getStaffMembers);

// Delete a user (admin only)
router.delete('/:id', authenticate, adminMiddleware, controller.deleteUser);

export { router as userRoutes };
