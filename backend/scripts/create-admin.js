import bcrypt from 'bcryptjs';
import db from '../config/db.js';

const [email, password] = process.argv.slice(2);

if (!email || !password) {
  console.log('Usage : node scripts/create-admin.js email motdepasse');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 10);
await db.execute('INSERT INTO admin (email, password) VALUES (?, ?)', [email, hash]);
console.log('Administrateur créé');
await db.end();