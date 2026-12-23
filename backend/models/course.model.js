import db from '../config/db.js';

export async function findAll({ instructorId, sort, direction, limit, offset }) {
  const where = instructorId ? 'WHERE instructor_id = ?' : '';
  const params = instructorId ? [instructorId] : [];

  // Liste blanche : on ne met jamais directement la valeur du client dans le SQL
  const colonne = sort === 'price' ? 'price' : 'id';
  const sens = String(direction).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  const [rows] = await db.query(
    `SELECT * FROM courses ${where} ORDER BY ${colonne} ${sens} LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  const [[{ total }]] = await db.query(
    `SELECT COUNT(*) AS total FROM courses ${where}`,
    params
  );
  return { rows, total };
}

export async function findById(id) {
  const [rows] = await db.query('SELECT * FROM courses WHERE id = ?', [id]);
  return rows[0] ?? null;
}

export async function findDetails(id) {
  const course = await findById(id);
  if (!course) return null;

  const [instructors] = await db.query(
    'SELECT id, name, email, specialty FROM instructors WHERE id = ?',
    [course.instructor_id]
  );
  const [[{ total }]] = await db.query(
    'SELECT COUNT(*) AS total FROM enrollments WHERE course_id = ?',
    [id]
  );

  return { ...course, instructor: instructors[0] ?? null, enrollments_count: total };
}

export async function instructorExists(id) {
  const [rows] = await db.query('SELECT id FROM instructors WHERE id = ?', [id]);
  return rows.length > 0;
}

export async function create({ title, description, price, duration_hours, instructor_id }) {
  const [result] = await db.query(
    'INSERT INTO courses (title, description, price, duration_hours, instructor_id) VALUES (?, ?, ?, ?, ?)',
    [title, description ?? '', price, duration_hours, instructor_id]
  );
  return findById(result.insertId);
}

export async function update(id, { title, description, price, duration_hours, instructor_id }) {
  await db.query(
    'UPDATE courses SET title = ?, description = ?, price = ?, duration_hours = ?, instructor_id = ? WHERE id = ?',
    [title, description ?? '', price, duration_hours, instructor_id, id]
  );
  return findById(id);
}

export async function countActiveEnrollments(id) {
  const [[{ total }]] = await db.query(
    "SELECT COUNT(*) AS total FROM enrollments WHERE course_id = ? AND status = 'active'",
    [id]
  );
  return total;
}

export async function remove(id) {
  const [result] = await db.query('DELETE FROM courses WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
export async function setDescription(id, description) {
  await db.query('UPDATE courses SET description = ? WHERE id = ?', [description, id]);
}