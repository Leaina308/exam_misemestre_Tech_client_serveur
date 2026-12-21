import 'dotenv/config';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { findByEmail } from '../models/admin.model.js';
import { success, fail } from '../utils/response.js';

export async function login(req, res) {
  const { email, password } = req.body ?? {};

  const errors = {};
  if (typeof email !== 'string' || !email) errors.email = ["L'email est requis."];
  if (typeof password !== 'string' || !password) errors.password = ['Le mot de passe est requis.'];
  if (Object.keys(errors).length) return fail(res, 422, 'Validation échouée', errors);

  try {
    const user = await findByEmail(email);
    const valide = user && (await bcrypt.compare(password, user.password));

    if (!valide) return fail(res, 401, 'Identifiants incorrects');

    const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: '1h' });
    success(res, { token }, 'Connexion réussie');
  } catch (error) {
    console.error(error);
    fail(res, 500, 'Erreur serveur');
  }
}