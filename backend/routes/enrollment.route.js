import { Router } from 'express';
import { verifierToken } from '../middlewares/admin.middleware.js';
import { gestionErreurs } from '../middlewares/error.middleware.js';
import {
  getEnrollments, createEnrollment, completeEnrollment,
} from '../controllers/enrollment.controller.js';

const router = Router();

router.use(verifierToken); // les 3 routes sont protégées

router.get('/', getEnrollments);
router.post('/', createEnrollment);
router.patch('/:id/complete', completeEnrollment);

router.use(gestionErreurs);

export default router;