import * as Enrollment from '../models/enrollment.model.js';
import { success, paginated, fail } from '../utils/response.js';

const STATUS = ['pending', 'active', 'completed'];
const PAYMENT = ['unpaid', 'paid'];

const idValide = (v) => Number.isInteger(Number(v)) && Number(v) > 0;

export async function getEnrollments(req, res) {
  const { status, payment_status } = req.query;

  const errors = {};
  if (status && !STATUS.includes(status)) {
    errors.status = [`Le statut doit être : ${STATUS.join(', ')}.`];
  }
  if (payment_status && !PAYMENT.includes(payment_status)) {
    errors.payment_status = [`Le paiement doit être : ${PAYMENT.join(', ')}.`];
  }
  if (Object.keys(errors).length) return fail(res, 422, 'Validation échouée', errors);

  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const per_page = Math.min(Math.max(parseInt(req.query.per_page) || 15, 1), 100);

  const { rows, total } = await Enrollment.findAll({
    status,
    paymentStatus: payment_status,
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

export async function createEnrollment(req, res) {
  const { student_id, course_id } = req.body ?? {};

  const errors = {};
  if (!idValide(student_id)) {
    errors.student_id = ["L'étudiant est requis."];
  } else if (!(await Enrollment.studentExists(student_id))) {
    errors.student_id = ["Cet étudiant n'existe pas."];
  }
  if (!idValide(course_id)) {
    errors.course_id = ['Le cours est requis.'];
  } else if (!(await Enrollment.courseExists(course_id))) {
    errors.course_id = ["Ce cours n'existe pas."];
  }
  if (Object.keys(errors).length) return fail(res, 422, 'Validation échouée', errors);

  if (await Enrollment.findDuplicate(student_id, course_id)) {
    return fail(res, 409, 'Cet étudiant est déjà inscrit à ce cours.');
  }

  const enrollment = await Enrollment.create(Number(student_id), Number(course_id));
  success(res, enrollment, 'Inscription créée', 201);
}

export async function completeEnrollment(req, res) {
  if (!(await Enrollment.findById(req.params.id))) {
    return fail(res, 404, 'Inscription introuvable');
  }
  const enrollment = await Enrollment.complete(req.params.id);
  success(res, enrollment, 'Inscription terminée');
}