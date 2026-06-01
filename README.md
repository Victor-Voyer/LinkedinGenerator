# LinkedInGenius

Générateur de posts LinkedIn ultra-niche propulsé par Ollama (IA locale).

De l'idée brute au post optimisé en moins de 30 secondes : post principal, 3 hooks alternatifs et hashtags ciblés.

## Stack

- **Frontend** : React 18 + Vite + TailwindCSS + Zustand + React Router
- **Backend** : Node.js 20 + Express 5 + Sequelize + MySQL
- **IA** : Ollama (streaming SSE, modèle local)

## Prérequis

- Node.js 20+
- MySQL 8+
- [Ollama](https://ollama.com) installé et démarré

## Installation

### 1. Base de données

```bash
mysql -u root -p -e "CREATE DATABASE linkedingenius CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 2. Ollama

```bash
# Installez Ollama depuis https://ollama.com, puis :
ollama pull llama3.2
ollama serve   # souvent déjà lancé automatiquement
```

### 3. Backend

```bash
cd backend
cp .env.example .env
# Éditez .env avec vos credentials (DATABASE_URL, JWT_SECRET)

npm install
npm run db:sync
npm run dev
```

Le backend démarre sur `http://localhost:3002`.

### 4. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Le frontend démarre sur `http://localhost:5174`.

## Variables d'environnement

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | URL MySQL (ex: `mysql://user:pass@localhost:3306/linkedingenius`) |
| `JWT_SECRET` | Secret JWT (min 32 caractères) |
| `JWT_EXPIRES_IN` | Durée du token (défaut: 7d) |
| `OLLAMA_BASE_URL` | URL Ollama (défaut: http://localhost:11434) |
| `OLLAMA_MODEL` | Modèle Ollama (défaut: llama3.2) |
| `PORT` | Port backend (défaut: 3002) |
| `FRONTEND_URL` | URL frontend pour CORS (ex: http://localhost:5174) |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | URL du backend (défaut: http://localhost:3002) |

## Fonctionnalités

- Inscription / connexion JWT (7 jours)
- Génération de posts en streaming SSE
- 6 niches métier (dev, freelance, coach, RH, growth, sales)
- 4 tons (storytelling, tips, opinion, challenge)
- 3 longueurs (court, moyen, long)
- 3 hooks alternatifs cliquables
- Hashtags copiables en un clic
- Historique avec filtres, favoris, notation
- Export CSV
- Régénération partielle (post ou hooks)

## API

| Route | Description |
|---|---|
| `POST /api/auth/register` | Inscription |
| `POST /api/auth/login` | Connexion |
| `GET /api/auth/me` | Profil |
| `POST /api/generate` | Génération SSE |
| `POST /api/generate/regenerate` | Régénération partielle |
| `GET /api/posts` | Historique paginé |
| `GET /api/posts/stats` | Statistiques dashboard |

## Licence

Usage personnel — pas de monétisation.
