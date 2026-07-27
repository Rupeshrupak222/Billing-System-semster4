import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { NotificationController } from '../controllers/notification.controller';

const router = Router();

const controller = new NotificationController();

// All notification routes require authentication
router.use(authenticate);

router.get('/', controller.getAll.bind(controller));
router.patch('/:id/read', controller.markAsRead.bind(controller));
router.post('/read-all', controller.markAllAsRead.bind(controller));

export { router as notificationRoutes };

