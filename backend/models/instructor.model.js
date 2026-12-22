import db from '../config/db.js';

export async function findAll(limit, offset) {
  const [rows] = await db.query('SELECT * FROM instructors ORDER BY id LIMIT ? OFFSET ?', [limit, offset]);
  const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM instructors');
  return { rows, total };
}

export async function findById(id) {
  const [rows] = await db.query('SELECT * FROM instructors WHERE id = ?', [id]);
  return rows[0] ?? null;
}

export async function create({ name, email, specialty }) {
  const [result] = await db.query(
    'INSERT INTO instructors (name, email, specialty) VALUES (?, ?, ?)',
    [name, email, specialty]
  );
  return findById(result.insertId);
}