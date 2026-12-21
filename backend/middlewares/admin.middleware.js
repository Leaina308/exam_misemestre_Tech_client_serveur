import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { fail } from '../utils/response.js';

export function verifierToken(req, res, next) {
  const [type, token] = (req.headers.authorization ?? '').split(' ');

  if (type !== 'Bearer' || !token) {
    return fail(res, 401, 'Token manquant');
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return fail(res, 401, 'Token invalide ou expiré');
  }

  next();
}