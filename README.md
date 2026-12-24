# École de Formation — API (Express + MySQL)

## Installation
1. `cd backend && npm install`
2. Créez la base `schoolformation_bd` et importez `database/schema.sql`
3. `cp .env.example .env` puis renseignez DB_*, JWT_SECRET, OPENAI_API_KEY
4. `node scripts/create-admin.js` puis `node scripts/seed.js`
5. `npm run dev` → API sur http://localhost:5000/api/v1

## Documentation
- Swagger UI : http://localhost:5000/api/docs (spécification : `openapi.yaml`)
- Postman : `collection_ecole_AndriniainaTahinjanahary.json` + `env_dev_AndriniainaTahinjanahary.json`

## Compte de test
admin@example.com / MotDePasse123 (`POST /api/v1/auth/login`)

## Fonctionnalités
16 endpoints (students, courses, instructors, enrollments), description IA
(`POST /courses/{id}/generate-description`), webhook de paiement signé HMAC-SHA256
(`POST /webhooks/payment`, header `X-Webhook-Signature`).

## Frontend (optionnel)
`cd frontend && npm install && npm run dev`