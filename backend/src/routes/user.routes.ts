import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const controller = new UserController();

router.use(authenticate);

// Profile (for any authenticated user)
router.put('/profile', controller.updateProfile);

// Admin-only staff management
router.get('/', authorize('OWNER', 'ADMIN'), controller.getAll);
router.post('/', authorize('OWNER', 'ADMIN'), controller.create);
router.patch('/:id/status', authorize('OWNER', 'ADMIN'), controller.updateStatus);
router.delete('/:id', authorize('OWNER', 'ADMIN'), controller.delete);

export { router as userRoutes };

