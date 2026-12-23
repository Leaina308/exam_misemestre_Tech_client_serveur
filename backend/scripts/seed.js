import db from '../config/db.js';

const instructors = [
  ['Rabe Marie', 'rabe@ecole.mg', 'Développement web'],
  ['Hery Rado', 'hery@ecole.mg', 'Réseaux et systèmes'],
  ['Naly Andria', 'naly@ecole.mg', 'Bases de données'],
];

const courses = [
  ['React pour débutants', '', 50000, 20, 1],
  ['Node.js et API REST', '', 80000, 32, 1],
  ['Administration Linux', '', 60000, 24, 2],
  ['Bases de données MySQL', '', 30000, 14, 3],
  ['SQL avancé', '', 45000, 18, 3],
];

const students = [
  ['Rakoto Jean', 'rakoto@mail.mg', '0340000001', '2026-09-01'],
  ['Rasoa Hanta', 'rasoa@mail.mg', '0340000002', '2026-09-05'],
  ['Andry Rabe', 'andry@mail.mg', '0340000003', '2026-09-12'],
  ['Miora Razafy', 'miora@mail.mg', '0340000004', '2026-09-20'],
];

// student_id, course_id, status, payment_status
const enrollments = [
  [1, 1, 'active', 'paid'],
  [1, 2, 'pending', 'unpaid'],
  [2, 1, 'completed', 'paid'],
  [2, 3, 'active', 'paid'],
  [3, 4, 'pending', 'unpaid'],
  [4, 5, 'pending', 'unpaid'],
];

await db.query('SET FOREIGN_KEY_CHECKS = 0');
for (const table of ['enrollments', 'courses', 'students', 'instructors']) {
  await db.query(`TRUNCATE TABLE ${table}`);
}
await db.query('SET FOREIGN_KEY_CHECKS = 1');

await db.query('INSERT INTO instructors (name, email, specialty) VALUES ?', [instructors]);
await db.query('INSERT INTO courses (title, description, price, duration_hours, instructor_id) VALUES ?', [courses]);
await db.query('INSERT INTO students (name, email, phone, enrolled_at) VALUES ?', [students]);
await db.query('INSERT INTO enrollments (student_id, course_id, status, payment_status) VALUES ?', [enrollments]);

console.log('Données de test insérées : 3 formateurs, 5 cours, 4 étudiants, 6 inscriptions');
await db.end();