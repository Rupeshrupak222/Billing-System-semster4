import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new ReportController();

router.use(authenticate);

router.get('/dashboard', controller.getDashboardStats);
router.get('/sales', controller.getSalesReport);
router.get('/profit-loss', controller.getProfitLoss);
router.get('/gst', controller.getGstReport);

export { router as reportRoutes };
