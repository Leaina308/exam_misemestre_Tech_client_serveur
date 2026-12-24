import dotenv from 'dotenv';
dotenv.config();

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';

import adminRoutes from './routes/admin.route.js';
import studentRoutes from './routes/student.route.js';
import courseRoutes from './routes/course.route.js';
import instructorRoutes from './routes/instructor.route.js';
import enrollmentRoutes from './routes/enrollment.route.js';
import webhookRoutes from './routes/webhook.route.js';
import { fail } from './utils/response.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET manquant dans .env');
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const openapi = YAML.parse(
  fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8')
);

const app = express();
app.use(cors());
app.use(express.json({
  verify: (req, res, buf) => { req.rawBody = buf; }
}));

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.use('/api/v1/auth', adminRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/instructors', instructorRoutes);
app.use('/api/v1/enrollments', enrollmentRoutes);
app.use('/api/v1/webhooks', webhookRoutes);

app.use((req, res) => fail(res, 404, 'Route introuvable'));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'JSON invalide');
  console.error(err);
  return fail(res, 500, 'Erreur interne du serveur');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Le serveur demarre sur http://localhost:${PORT}`);
});