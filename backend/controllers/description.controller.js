import * as Course from '../models/course.model.js';
import { genererDescription, AiError } from '../services/ai.service.js';
import { success, fail } from '../utils/response.js';

// POST /courses/:id/generate-description
export async function generateDescription(req, res) {
  const course = await Course.findDetails(req.params.id);
  if (!course) return fail(res, 404, 'Cours introuvable');

  // Une description existe déjà : on la renvoie sans appeler l'IA
  if (course.description?.trim()) {
    return success(
      res,
      { course_id: course.id, description: course.description, generated: false },
      'Description déjà existante'
    );
  }

  try {
    const description = await genererDescription({
      title: course.title,
      duration_hours: course.duration_hours,
      specialty: course.instructor?.specialty ?? 'formation',
    });
    await Course.setDescription(course.id, description);
    success(res, { course_id: course.id, description, generated: true }, 'Description générée');
  } catch (err) {
    if (err instanceof AiError) {
      return fail(res, 503, `Service IA indisponible : ${err.message}`);
    }
    throw err;
  }
}

// GET /courses/:id/description
export async function getDescription(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return fail(res, 404, 'Cours introuvable');

  if (!course.description?.trim()) {
    return fail(res, 404, "Aucune description générée pour ce cours");
  }
  success(res, { course_id: course.id, description: course.description }, 'Description trouvée');
}