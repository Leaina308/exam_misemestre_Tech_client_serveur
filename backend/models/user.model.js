import db from '../config/db.js';

export async function findByEmail(email) {
  const [rows] = await db.execute(
    'SELECT id, email, password FROM admin WHERE email = ?',
    [email]
  );
  return rows[0] ?? null;
}