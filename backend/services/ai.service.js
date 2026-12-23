import 'dotenv/config';

export class AiError extends Error {}

export async function genererDescription({ title, duration_hours, specialty }) {
  const { OPENAI_API_KEY, OPENAI_BASE_URL, OPENAI_MODEL } = process.env;
  if (!OPENAI_API_KEY || !OPENAI_BASE_URL || !OPENAI_MODEL) {
    throw new AiError('configuration IA manquante dans le fichier .env');
  }

  const messages = [
    {
      role: 'system',
      content:
        'Tu es un expert en marketing de formation. Tu rédiges des descriptions courtes et percutantes pour des pages de cours en ligne. Réponds uniquement en français. Maximum 4 phrases.',
    },
    {
      role: 'user',
      content: `Génère une description marketing pour ce cours :\nTitre : ${title}\nDurée : ${duration_hours} heures\nFormateur spécialisé en : ${specialty}`,
    },
  ];

  let res;
  try {
    res = await fetch(`${OPENAI_BASE_URL.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({ model: OPENAI_MODEL, messages, max_tokens: 400, temperature: 0.7 }),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new AiError('le service est injoignable ou trop lent');
  }

  if (!res.ok) {
    console.error('Erreur IA', res.status, await res.text().catch(() => ''));
    throw new AiError(`le fournisseur a répondu avec le code ${res.status}`);
  }

  const json = await res.json().catch(() => null);
  const texte = json?.choices?.[0]?.message?.content?.trim();
  if (!texte) throw new AiError('réponse vide du fournisseur');
  return texte;
}