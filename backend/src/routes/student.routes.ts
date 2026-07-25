import { Router } from 'express';
import { StudentController } from '../controllers/student.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const controller = new StudentController();

router.use(authenticate);

// Summary (must be before /:id)
router.get('/summary', controller.getSummary);

// Fees - flat list (must be before /:id and /fees/:id)
router.get('/fees-list', controller.getFees);
router.post('/fees', controller.createFee);
router.post('/fees/:id/collect', controller.collectFee);
router.delete('/fees/:id', controller.deleteFee);

// Students
router.get('/', controller.getStudents);
router.get('/:id', controller.getStudentById);
router.get('/:id/fees', controller.getFees);
router.post('/', controller.createStudent);
router.put('/:id', controller.updateStudent);
router.delete('/:id', controller.deleteStudent);

export { router as studentRoutes };

