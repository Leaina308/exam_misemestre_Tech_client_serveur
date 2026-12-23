import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import adminRoutes from './routes/admin.route.js';
import studentRoutes from './routes/student.route.js';
import courseRoutes from './routes/course.route.js';
import instructorRoutes from './routes/instructor.route.js';
import enrollmentRoutes from './routes/enrollment.route.js';
import { fail } from './utils/response.js';
import webhookRoutes from './routes/webhook.route.js';
import fs from 'node:fs';
import YAML from 'yaml';
import swaggerUi from 'swagger-ui-express';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET manquant dans .env');
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf; // texte brut, nécessaire pour la signature du webhook
  },
}));

app.use('/api/v1/auth', adminRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/instructors', instructorRoutes);
app.use('/api/v1/enrollments', enrollmentRoutes);
app.use('/api/v1/webhooks', webhookRoutes);
const doc = YAML.parse(fs.readFileSync('./openapi.yaml', 'utf8'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(doc));

// Routes inconnues et erreurs : toujours du JSON
app.use((req, res) => fail(res, 404, 'Route introuvable'));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'JSON invalide');
  console.error(err);
  fail(res, 500, 'Erreur serveur');
});

app.listen(PORT, () => console.log(`Le serveur demarre sur http://localhost:${PORT}`));