import { Router } from 'express';
import { ExpenseController } from '../controllers/expense.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new ExpenseController();

router.use(authenticate);

router.get('/', controller.getAll);
router.get('/summary', controller.getSummary);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export { router as expenseRoutes };
