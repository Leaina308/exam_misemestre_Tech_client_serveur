import { Router } from 'express';
import { verifierToken } from '../middlewares/admin.middleware.js';
import { gestionErreurs } from '../middlewares/error.middleware.js';
import {
  getCourses, getCourse, createCourse, updateCourse, deleteCourse,
} from '../controllers/course.controller.js';
import { generateDescription, getDescription } from '../controllers/description.controller.js';

const router = Router();

router.get('/', getCourses);                          // public
router.get('/:id', getCourse);                        // public
router.post('/', verifierToken, createCourse);
router.put('/:id', verifierToken, updateCourse);
router.delete('/:id', verifierToken, deleteCourse);
router.post('/:id/generate-description', verifierToken, generateDescription);
router.get('/:id/description', getDescription);

router.use(gestionErreurs);

export default router;