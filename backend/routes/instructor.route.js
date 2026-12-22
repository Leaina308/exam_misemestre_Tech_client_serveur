import { Router } from 'express';
import { verifierToken } from '../middlewares/admin.middleware.js';
import { gestionErreurs } from '../middlewares/error.middleware.js';
import { getInstructors, createInstructor } from '../controllers/instructor.controller.js';

const router = Router();

router.get('/', getInstructors);                    // public
router.post('/', verifierToken, createInstructor);  // protégé

router.use(gestionErreurs);

export default router;