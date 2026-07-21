import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new ProductController();

router.use(authenticate);

router.get('/', controller.getAll);
router.get('/low-stock', controller.getLowStock);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export { router as productRoutes };
