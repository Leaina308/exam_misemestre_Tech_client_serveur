import db from '../config/db.js';

export async function findAll({ status, paymentStatus, limit, offset }) {
  const conditions = [];
  const params = [];
  if (status) {
    conditions.push('e.status = ?');
    params.push(status);
  }
  if (paymentStatus) {
    conditions.push('e.payment_status = ?');
    params.push(paymentStatus);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [rows] = await db.query(
    `SELECT e.*, s.name AS student_name, c.title AS course_title
     FROM enrollments e
     LEFT JOIN students s ON s.id = e.student_id
     LEFT JOIN courses c ON c.id = e.course_id
     ${where} ORDER BY e.id LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM enrollments e ${where}`, params);
  return { rows, total };
}

export async function findById(id) {
  const [rows] = await db.query('SELECT * FROM enrollments WHERE id = ?', [id]);
  return rows[0] ?? null;
}

export async function studentExists(id) {
  const [rows] = await db.query('SELECT id FROM students WHERE id = ?', [id]);
  return rows.length > 0;
}

export async function courseExists(id) {
  const [rows] = await db.query('SELECT id FROM courses WHERE id = ?', [id]);
  return rows.length > 0;
}

export async function findDuplicate(studentId, courseId) {
  const [rows] = await db.query(
    'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ?',
    [studentId, courseId]
  );
  return rows.length > 0;
}

export async function create(studentId, courseId) {
  const [result] = await db.query(
    "INSERT INTO enrollments (student_id, course_id, status, payment_status) VALUES (?, ?, 'pending', 'unpaid')",
    [studentId, courseId]
  );
  return findById(result.insertId);
}

export async function complete(id) {
  await db.query("UPDATE enrollments SET status = 'completed' WHERE id = ?", [id]);
  return findById(id);
}
export async function markPaid(id) {
  await db.query(
    "UPDATE enrollments SET payment_status = 'paid', status = 'active' WHERE id = ?",
    [id]
  );
  return findById(id);
}