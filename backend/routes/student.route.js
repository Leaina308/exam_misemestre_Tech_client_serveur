import { Router } from 'express';
import { verifierToken } from '../middlewares/admin.middleware.js';
import {
  getStudents, getStudent, createStudent, updateStudent, deleteStudent,
} from '../controllers/student.controller.js';

const router = Router();

router.use(verifierToken); // protège toutes les routes ci-dessous

router.get('/', getStudents);
router.post('/', createStudent);
router.get('/:id', getStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

// Gestion des erreurs
router.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Email déjà utilisé' });
  }
  console.error(err);
  res.status(500).json({ message: 'Erreur serveur' });
});

export default router;