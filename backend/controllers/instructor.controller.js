import * as Instructor from '../models/instructor.model.js';
import { success, paginated, fail } from '../utils/response.js';

function valider({ name, email, specialty } = {}) {
  const errors = {};

  if (typeof name !== 'string' || !name.trim()) {
    errors.name = ['Le nom est requis.'];
  }
  if (typeof email !== 'string' || !email.trim()) {
    errors.email = ["L'email est requis."];
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = ["L'email n'est pas valide."];
  }
  if (typeof specialty !== 'string' || !specialty.trim()) {
    errors.specialty = ['La spécialité est requise.'];
  }
  return errors;
}

export async function getInstructors(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const per_page = Math.min(Math.max(parseInt(req.query.per_page) || 15, 1), 100);

  const { rows, total } = await Instructor.findAll(per_page, (page - 1) * per_page);

  paginated(res, rows, {
    total,
    current_page: page,
    last_page: Math.max(Math.ceil(total / per_page), 1),
    per_page,
  });
}

export async function createInstructor(req, res) {
  const errors = valider(req.body);
  if (Object.keys(errors).length) return fail(res, 422, 'Validation échouée', errors);

  try {
    const instructor = await Instructor.create({
      name: req.body.name.trim(),
      email: req.body.email.trim(),
      specialty: req.body.specialty.trim(),
    });
    success(res, instructor, 'Formateur créé', 201);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return fail(res, 422, 'Validation échouée', { email: ["L'email est déjà utilisé."] });
    }
    throw err;
  }
}