import * as Student from '../models/student.model.js';

const introuvable = (res) => res.status(404).json({ message: 'Étudiant introuvable' });
const invalide = (res) => res.status(400).json({ message: 'name et email sont requis' });

export async function getStudents(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
  const name = String(req.query.name ?? '');

  const { rows, total } = await Student.findAll(name, limit, (page - 1) * limit);
  res.json({ data: rows, page, limit, total, totalPages: Math.ceil(total / limit) });
}

export async function getStudent(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) return introuvable(res);

  const enrollments = await Student.findEnrollments(student.id);
  res.json({ ...student, enrollments });
}

export async function createStudent(req, res) {
  const { name, email } = req.body ?? {};
  if (!name || !email) return invalide(res);

  res.status(201).json(await Student.create(req.body));
}

export async function updateStudent(req, res) {
  const { name, email } = req.body ?? {};
  if (!name || !email) return invalide(res);

  const student = await Student.update(req.params.id, req.body);
  if (!student) return introuvable(res);
  res.json(student);
}

export async function deleteStudent(req, res) {
  if (!(await Student.remove(req.params.id))) return introuvable(res);
  res.status(204).end();
}