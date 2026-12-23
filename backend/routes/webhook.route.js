import { Router } from 'express';
import { gestionErreurs } from '../middlewares/error.middleware.js';
import { receivePayment } from '../controllers/webhook.controller.js';

const router = Router();

router.post('/payment', receivePayment); // pas de token : la signature fait office d'authentification

router.use(gestionErreurs);

export default router;