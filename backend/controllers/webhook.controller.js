import 'dotenv/config';
import crypto from 'crypto';
import * as Enrollment from '../models/enrollment.model.js';
import { fail } from '../utils/response.js';

function signatureValide(req) {
  const secret = process.env.WEBHOOK_SECRET;
  const recue = req.get('X-Webhook-Signature') ?? '';

  const attendue =
    'sha256=' + crypto.createHmac('sha256', secret).update(req.rawBody ?? '').digest('hex');

  const a = Buffer.from(attendue);
  const b = Buffer.from(recue);
  // comparaison à temps constant (évite les attaques par mesure du temps)
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function receivePayment(req, res) {
  if (!process.env.WEBHOOK_SECRET) {
    return fail(res, 500, 'WEBHOOK_SECRET non configuré');
  }

  if (!signatureValide(req)) {
    return fail(res, 401, 'Signature invalide');
  }

  const { event, data } = req.body ?? {};
  const enrollmentId = data?.enrollment_id;

  if (typeof event !== 'string' || !Number.isInteger(Number(enrollmentId)) || Number(enrollmentId) <= 0) {
    return fail(res, 422, 'Validation échouée', {
      event: ["L'événement est requis."],
      'data.enrollment_id': ["L'identifiant de l'inscription est requis."],
    });
  }

  if (!(await Enrollment.findById(enrollmentId))) {
    return fail(res, 404, 'Inscription introuvable');
  }

  if (event === 'payment.succeeded') {
    await Enrollment.markPaid(enrollmentId);
  }

  res.json({ success: true, received: true });
}