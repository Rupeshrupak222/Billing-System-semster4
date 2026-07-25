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
router.get('/purchases', controller.getPurchaseReport);
router.get('/balance-sheet', controller.getBalanceSheet);
router.get('/customer-ledger', controller.getCustomerLedger);

export { router as reportRoutes };
