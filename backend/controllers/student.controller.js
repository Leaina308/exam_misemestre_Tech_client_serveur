import * as Student from '../models/student.model.js';
import { success, paginated, fail } from '../utils/response.js';

const introuvable = (res) => fail(res, 404, 'Étudiant introuvable');

function valider({ name, email, phone, enrolled_at } = {}) {
  const errors = {};

  if (typeof name !== 'string' || !name.trim()) {
    errors.name = ['Le nom est requis.'];
  }
  if (typeof email !== 'string' || !email.trim()) {
    errors.email = ["L'email est requis."];
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = ["L'email n'est pas valide."];
  }
  if (phone != null && typeof phone !== 'string') {
    errors.phone = ['Le téléphone doit être du texte.'];
  }
  if (enrolled_at != null && Number.isNaN(Date.parse(enrolled_at))) {
    errors.enrolled_at = ['La date est invalide.'];
  }
  return errors;
}

function gererErreurSql(err, res) {
  if (err.code === 'ER_DUP_ENTRY') {
    return fail(res, 422, 'Validation échouée', { email: ["L'email est déjà utilisé."] });
  }
  throw err; // les autres erreurs vont au gestionnaire global (500)
}

export async function getStudents(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const per_page = Math.min(Math.max(parseInt(req.query.per_page) || 15, 1), 100);
  const name = String(req.query.name ?? '');

  const { rows, total } = await Student.findAll(name, per_page, (page - 1) * per_page);

  paginated(res, rows, {
    total,
    current_page: page,
    last_page: Math.max(Math.ceil(total / per_page), 1),
    per_page,
  });
}

export async function getStudent(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) return introuvable(res);

  const enrollments = await Student.findEnrollments(student.id);
  success(res, { ...student, enrollments }, 'Étudiant trouvé');
}

export async function createStudent(req, res) {
  const errors = valider(req.body);
  if (Object.keys(errors).length) return fail(res, 422, 'Validation échouée', errors);

  try {
    const student = await Student.create(req.body);
    success(res, student, 'Étudiant créé', 201);
  } catch (err) {
    gererErreurSql(err, res);
  }
}

export async function updateStudent(req, res) {
  const errors = valider(req.body);
  if (Object.keys(errors).length) return fail(res, 422, 'Validation échouée', errors);

  try {
    const student = await Student.update(req.params.id, req.body);
    if (!student) return introuvable(res);
    success(res, student, 'Étudiant modifié');
  } catch (err) {
    gererErreurSql(err, res);
  }
}

export async function deleteStudent(req, res) {
  try {
    if (!(await Student.remove(req.params.id))) return introuvable(res);
    res.status(204).end();
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return fail(res, 422, "Impossible de supprimer : cet étudiant a des inscriptions.");
    }
    throw err;
  }
}