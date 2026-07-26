import { Router } from 'express';
import { PurchaseController } from '../controllers/purchase.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new PurchaseController();

router.use(authenticate);

router.get('/',                 controller.getAll);
router.get('/suppliers',        controller.getSuppliers);
router.get('/:id',              controller.getById);
router.post('/suppliers',       controller.createSupplier);
router.post('/',                controller.create);
router.patch('/:id/status',     controller.updateStatus);
router.delete('/:id',           controller.delete);

export { router as purchaseRoutes };
