# SchoolFormation

Application fullstack de gestion d'une école de formation : étudiants, formateurs, cours et inscriptions.

- **Backend** : Node.js, Express, MySQL, authentification JWT
- **Frontend** : React (Vite)

## Structure du projet

```
.
├── backend/
│   ├── config/          # Connexion à la base de données
│   ├── controllers/     # Logique des routes
│   ├── middlewares/     # Vérification du token JWT
│   ├── models/          # Requêtes SQL
│   ├── routes/          # Définition des endpoints
│   ├── scripts/         # create-admin.js
│   └── server.js
└── frontend/            # Application React (Vite)
```

## Prérequis

- Node.js (version LTS)
- MySQL / MariaDB (par exemple avec phpMyAdmin)

## Base de données

Base : `schoolformation_bd`

| Table         | Champs                                                                  |
|---------------|-------------------------------------------------------------------------|
| students      | id, name, email, phone, enrolled_at, created_at                         |
| instructors   | id, name, email, specialty, created_at                                  |
| courses       | id, title, description, price, duration_hours, instructor_id, created_at |
| enrollments   | id, student_id, course_id, status, payment_status, created_at           |
| users (admin) | id, email, password (haché), created_at                                 |

Les colonnes `id` doivent être en `AUTO_INCREMENT`. Table utilisée pour la connexion :

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Installation

### Backend

```bash
cd backend
npm install
```

Créez un fichier `backend/.env` (ne jamais le publier sur GitHub) :

```
PORT=5000
JWT_SECRET=une_longue_cle_secrete_aleatoire
DB_HOST=localhost
DB_USER=votre_utilisateur
DB_PASSWORD=votre_mot_de_passe
DB_NAME=schoolformation_bd
```

Générer une clé secrète :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Créer l'administrateur (mot de passe haché automatiquement) :

```bash
node scripts/create-admin.js admin@example.com MotDePasse123
```

Lancer le serveur :

```bash
npm run dev
```

Le serveur démarre sur http://localhost:5000.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

L'application est disponible sur http://localhost:5173. Les appels `/api` sont redirigés vers le backend grâce au proxy défini dans `vite.config.js`.

## API

### Authentification

| Méthode | URL               | Description                          | Token requis |
|---------|-------------------|--------------------------------------|--------------|
| POST    | /api/v1/auth/login   | Connexion, retourne un token JWT     | Non          |

Exemple :

```json
POST /api/auth/login
{ "email": "admin@example.com", "password": "MotDePasse123" }
```

Réponse :

```json
{ "token": "eyJhbGciOi..." }
```

Le token expire après 1 heure. Pour les routes protégées, ajouter l'en-tête :

```
Authorization: Bearer <token>
```

### Étudiants

| Méthode | URL                    | Description                                   | Token requis |
|---------|------------------------|-----------------------------------------------|--------------|
| GET     | /api/v1/students       | Liste (pagination + filtre par nom)           | Oui          |
| POST    | /api/v1/students       | Créer un étudiant                             | Oui          |
| GET     | /api/v1/students/:id   | Détail d'un étudiant + ses inscriptions       | Oui          |
| PUT     | /api/v1/students/:id   | Modifier un étudiant                          | Oui          |
| DELETE  | /api/v1/students/:id   | Supprimer (204 si succès)                     | Oui          |

Paramètres de la liste : `page` (défaut 1), `limit` (défaut 10, max 100), `name` (filtre).

Exemple de corps pour créer un étudiant :

```json
{ "name": "Rakoto Jean", "email": "rakoto@example.com", "phone": "0340000000" }
```

### À venir

- Formateurs (`instructors`)
- Cours (`courses`)
- Inscriptions (`enrollments`)
- Interface React (connexion, gestion des étudiants)

## Sécurité

- Les mots de passe sont hachés avec `bcryptjs`.
- Le fichier `.env` est ignoré par Git.
- Les routes protégées vérifient le token JWT via le middleware d'authentification.

## Auteur

ANDRINIAINA Tahinjanahary — Examen mi-semestre, Technologies Client-Serveur (2026)
