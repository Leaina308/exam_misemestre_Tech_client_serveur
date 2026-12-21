import db from '../config/db.js';

export async function findAll(name, limit, offset) {
  const filtre = `%${name}%`;
  const [rows] = await db.query(
    'SELECT * FROM students WHERE name LIKE ? ORDER BY id LIMIT ? OFFSET ?',
    [filtre, limit, offset]
  );
  const [[{ total }]] = await db.query(
    'SELECT COUNT(*) AS total FROM students WHERE name LIKE ?',
    [filtre]
  );
  return { rows, total };
}

export async function findById(id) {
  const [rows] = await db.query('SELECT * FROM students WHERE id = ?', [id]);
  return rows[0] ?? null;
}

export async function findEnrollments(studentId) {
  const [rows] = await db.query('SELECT * FROM enrollments WHERE student_id = ?', [studentId]);
  return rows;
}

export async function create({ name, email, phone, enrolled_at }) {
  const [result] = await db.query(
    'INSERT INTO students (name, email, phone, enrolled_at) VALUES (?, ?, ?, COALESCE(?, NOW()))',
    [name, email, phone ?? null, enrolled_at ? new Date(enrolled_at) : null]
  );
  return findById(result.insertId);
}

export async function update(id, { name, email, phone, enrolled_at }) {
  await db.query(
    'UPDATE students SET name = ?, email = ?, phone = ?, enrolled_at = COALESCE(?, enrolled_at) WHERE id = ?',
    [name, email, phone ?? null, enrolled_at ? new Date(enrolled_at) : null, id]
  );
  return findById(id);
}

export async function remove(id) {
  const [result] = await db.query('DELETE FROM students WHERE id = ?', [id]);
  return result.affectedRows > 0;
}