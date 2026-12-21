import { fail } from '../utils/response.js';

export function gestionErreurs(err, req, res, next) {
  console.error(err);
  fail(res, 500, 'Erreur serveur');
}