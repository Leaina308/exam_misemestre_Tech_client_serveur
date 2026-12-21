import * as Course from '../models/course.model.js';
import { success, paginated, fail } from '../utils/response.js';

const introuvable = (res) => fail(res, 404, 'Cours introuvable');

async function valider({ title, description, price, duration_hours, instructor_id } = {}) {
  const errors = {};

  if (typeof title !== 'string' || !title.trim()) {
    errors.title = ['Le titre est requis.'];
  }
  if (description != null && typeof description !== 'string') {
    errors.description = ['La description doit être du texte.'];
  }
  if (price == null || price === '' || !Number.isFinite(Number(price)) || Number(price) < 0) {
    errors.price = ['Le prix doit être un nombre positif ou nul.'];
  }
  if (!Number.isInteger(Number(duration_hours)) || Number(duration_hours) <= 0) {
    errors.duration_hours = ['La durée doit être un entier supérieur à 0.'];
  }
  if (!Number.isInteger(Number(instructor_id)) || Number(instructor_id) <= 0) {
    errors.instructor_id = ['Le formateur est requis.'];
  } else if (!(await Course.instructorExists(instructor_id))) {
    errors.instructor_id = ["Ce formateur n'existe pas."];
  }
  return errors;
}

export async function getCourses(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const per_page = Math.min(Math.max(parseInt(req.query.per_page) || 15, 1), 100);
  const instructorId = parseInt(req.query.instructor_id) || null;

  const { rows, total } = await Course.findAll({
    instructorId,
    sort: req.query.sort,
    direction: req.query.direction,
    limit: per_page,
    offset: (page - 1) * per_page,
  });

  paginated(res, rows, {
    total,
    current_page: page,
    last_page: Math.max(Math.ceil(total / per_page), 1),
    per_page,
  });
}

export async function getCourse(req, res) {
  const course = await Course.findDetails(req.params.id);
  if (!course) return introuvable(res);
  success(res, course, 'Cours trouvé');
}

export async function createCourse(req, res) {
  const errors = await valider(req.body);
  if (Object.keys(errors).length) return fail(res, 422, 'Validation échouée', errors);

  const course = await Course.create(req.body);
  success(res, course, 'Cours créé', 201);
}

export async function updateCourse(req, res) {
  if (!(await Course.findById(req.params.id))) return introuvable(res);

  const errors = await valider(req.body);
  if (Object.keys(errors).length) return fail(res, 422, 'Validation échouée', errors);

  const course = await Course.update(req.params.id, req.body);
  success(res, course, 'Cours modifié');
}

export async function deleteCourse(req, res) {
  if (!(await Course.findById(req.params.id))) return introuvable(res);

  const actives = await Course.countActiveEnrollments(req.params.id);
  if (actives > 0) {
    return fail(
      res,
      422,
      `Impossible de supprimer ce cours : ${actives} inscription(s) active(s) existent.`
    );
  }

  try {
    await Course.remove(req.params.id);
    res.status(204).end();
  } catch (err) {
    // inscriptions pending/completed qui référencent encore le cours
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return fail(res, 422, 'Impossible de supprimer ce cours : des inscriptions y sont liées.');
    }
    throw err;
  }
}