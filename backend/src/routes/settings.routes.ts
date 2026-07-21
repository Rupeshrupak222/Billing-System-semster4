import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();
const controller = new SettingsController();

router.use(authenticate);

router.get('/company', controller.getCompanySettings);
router.put('/company', authorize('OWNER', 'ADMIN'), controller.updateCompanySettings);
router.get('/invoice', controller.getInvoiceSettings);
router.put('/invoice', authorize('OWNER', 'ADMIN'), controller.updateInvoiceSettings);

export { router as settingsRoutes };
