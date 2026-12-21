import { Router } from 'express';
import { verifierToken } from '../middlewares/admin.middleware.js';
import { gestionErreurs } from '../middlewares/error.middleware.js';
import {
  getStudents, getStudent, createStudent, updateStudent, deleteStudent,
} from '../controllers/student.controller.js';

const router = Router();

router.use(verifierToken);

router.get('/', getStudents);
router.post('/', createStudent);
router.get('/:id', getStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

router.use(gestionErreurs);

export default router;