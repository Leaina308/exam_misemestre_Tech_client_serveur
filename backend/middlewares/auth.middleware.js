import 'dotenv/config';
import jwt from 'jsonwebtoken';

export function verifierToken(req, res, next) {
  const [type, token] = (req.headers.authorization ?? '').split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Token invalide ou expiré' });
  }

  next();
}