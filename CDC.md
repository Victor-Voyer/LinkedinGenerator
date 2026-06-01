# LinkedInGenius — Cahier des Charges

> Générateur de posts LinkedIn ultra-niche
> **Stack : Node.js (Express) + React (Vite) + PostgreSQL + Claude API**
> Outil personnel en local — déploiement public envisagé ultérieurement, sans monétisation.
> Destiné à Cursor AI pour génération de code autonome.

---

## Table des matières

1. [Vision Produit](#1-vision-produit)
2. [Architecture Technique](#2-architecture-technique)
3. [Structure des Dossiers](#3-structure-des-dossiers)
4. [Modèle de Données](#4-modèle-de-données-prisma)
5. [API Backend — Endpoints](#5-api-backend--endpoints)
6. [Prompt Engineering](#6-prompt-engineering)
7. [Frontend React](#7-frontend-react)
8. [Variables d'Environnement](#8-variables-denvironnement)
9. [Sécurité & Rate Limiting](#9-sécurité--rate-limiting)
10. [User Stories](#10-user-stories)
11. [Instructions Cursor](#11-instructions-cursor)

---

## 1. Vision Produit

### Problème résolu

Manque de temps pour créer du contenu LinkedIn percutant et adapté à un métier précis. Les générateurs génériques produisent des posts ternes et non différenciants.

### Solution

Un outil local qui génère, en moins de 10 secondes, des posts LinkedIn sur-mesure :

- Profil métier précis sélectionné (dev, coach, freelance, RH, growth, sales…)
- Idée brute saisie en une phrase
- IA qui produit : **post optimisé + 3 hooks alternatifs + hashtags ciblés**

### Proposition de valeur

| Bénéfice | Détail |
|---|---|
| Contenu ultra-niche | Vocabulaire et problématiques 100% adaptés au métier |
| Rapidité | De l'idée brute au post publié en < 30 secondes |
| Hooks A/B testables | 3 variantes d'accroche radicalement différentes |
| Hashtags ciblés | 5-8 hashtags pertinents par niche métier |
| Historique | Posts sauvegardés, notés, mis en favoris, exportables |
| Usage local | Pas de limite de génération, pas de paiement, données en local |

### Contexte d'usage

- **Phase 1 (prioritaire)** : utilisation personnelle en local (`localhost`)
- **Phase 2 (optionnelle)** : déploiement public sans système de paiement ni abonnement

---

## 2. Architecture Technique

### Stack

| Couche | Technologie | Justification |
|---|---|---|
| Frontend | React 18 + Vite + TailwindCSS | Rapide à builder, hot-reload, DX optimale |
| Backend | Node.js 20 + Express 5 | Léger, écosystème JS, support streaming SSE |
| Base de données | PostgreSQL 16 + Prisma ORM | Relationnel fiable, migrations propres |
| Auth | JWT + bcrypt | Simple, stateless, pas de dépendance externe |
| IA | Anthropic Claude API | Meilleure qualité rédactionnelle, streaming natif |
| Déploiement backend | Railway.app (phase 2) | Zéro config, PostgreSQL intégré |
| Déploiement frontend | Vercel (phase 2) | CI/CD natif, edge network |
| Cache / Rate limit | Redis (Upstash, optionnel) | Rate limiting en production |

### Environnement local (phase 1)

```
Frontend  →  http://localhost:5173
Backend   →  http://localhost:3001
PostgreSQL → localhost:5432
```

---

## 3. Structure des Dossiers

```
linkedingenius/                  # Monorepo
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js          # /api/auth/*
│   │   │   ├── generate.js      # /api/generate
│   │   │   └── posts.js         # /api/posts/*
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── generateController.js
│   │   │   └── postsController.js
│   │   ├── services/
│   │   │   └── anthropic.js     # Appel Claude API + streaming SSE
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js  # Vérification JWT
│   │   │   └── rateLimit.js       # Limites par route
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   └── app.js               # Entry point Express
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Generate.jsx     # Page principale (core)
│   │   │   ├── History.jsx
│   │   │   └── Settings.jsx
│   │   ├── components/
│   │   │   ├── NicheSelector.jsx
│   │   │   ├── IdeaInput.jsx
│   │   │   ├── ToneSelector.jsx
│   │   │   ├── StreamingPost.jsx
│   │   │   ├── HookCard.jsx
│   │   │   ├── HashtagBadge.jsx
│   │   │   └── PostCard.jsx
│   │   ├── hooks/
│   │   │   ├── useGenerate.js
│   │   │   └── useAuth.js
│   │   ├── store/
│   │   │   └── index.js         # Zustand store
│   │   ├── lib/
│   │   │   └── axios.js         # Instance axios + intercepteur JWT
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 4. Modèle de Données (Prisma)

```prisma
// backend/src/prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  posts        Post[]
}

model Post {
  id         String   @id @default(cuid())
  userId     String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  niche      String   // dev | freelance | coach | rh | growth | sales
  rawIdea    String
  mainPost   String   @db.Text
  hooks      Json     // String[3]
  hashtags   Json     // String[]
  tone       String   // storytelling | tips | opinion | challenge
  length     String   // short | medium | long
  rating     Int?     // 1-5
  isFavorite Boolean  @default(false)
  createdAt  DateTime @default(now())
}
```

---

## 5. API Backend — Endpoints

### Auth — `/api/auth`

| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Non | Inscription email + password → retourne JWT |
| POST | `/api/auth/login` | Non | Connexion → retourne JWT |
| GET | `/api/auth/me` | Oui | Profil utilisateur courant |
| POST | `/api/auth/refresh` | Non | Renouvellement du token |

**Body `POST /api/auth/register` :**
```json
{
  "email": "user@example.com",
  "password": "motdepasse123"
}
```

**Réponse :**
```json
{
  "token": "eyJ...",
  "user": { "id": "clx...", "email": "..." }
}
```

---

### Génération — `/api/generate`

| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/generate` | Oui | Génère post + hooks + hashtags (SSE streaming) |
| POST | `/api/generate/regenerate` | Oui | Régénère hooks ou post uniquement |

**Body `POST /api/generate` :**
```json
{
  "niche":   "dev",
  "rawIdea": "Pourquoi j'ai arrêté d'utiliser les commentaires dans mon code",
  "tone":    "storytelling",
  "length":  "medium"
}
```

> **Valeurs valides :**
> - `niche` : `dev` | `freelance` | `coach` | `rh` | `growth` | `sales`
> - `tone` : `storytelling` | `tips` | `opinion` | `challenge`
> - `length` : `short` (800c) | `medium` (1200c) | `long` (1800c)

**Réponse (après streaming terminé, sauvegardée en base) :**
```json
{
  "postId":   "clx...",
  "mainPost": "...texte complet du post LinkedIn...",
  "hooks":    ["Hook A percutant", "Hook B avec chiffre", "Hook C défi"],
  "hashtags": ["#developpeur", "#cleancode", "#programmation"]
}
```

> **Streaming SSE :** La route envoie les tokens Claude au fil de l'eau via `text/event-stream`. Le frontend consomme le stream avec `EventSource` ou `fetch` + `ReadableStream`.

---

### Posts (historique) — `/api/posts`

| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/posts` | Oui | Liste paginée (`?page=1&niche=dev&favorite=true`) |
| GET | `/api/posts/:id` | Oui | Détail d'un post |
| PATCH | `/api/posts/:id/rate` | Oui | `{ "rating": 4 }` — noter 1 à 5 étoiles |
| PATCH | `/api/posts/:id/favorite` | Oui | Toggle favori |
| DELETE | `/api/posts/:id` | Oui | Supprimer un post |

---

## 6. Prompt Engineering

### 6.1 Prompt système (à injecter dans `anthropic.js`)

```
Tu es un expert en copywriting LinkedIn, spécialisé dans le secteur {NICHE_CONTEXT}.
Tu connais parfaitement les codes, le vocabulaire, les problématiques
et les aspirations des professionnels de ce domaine.

Génère un post LinkedIn en JSON strict avec cette structure :
{
  "mainPost": "...",      // Post complet, ton {TONE}, environ {LENGTH} caractères
  "hooks": ["", "", ""],  // 3 accroches alternatives pour la 1ère ligne
  "hashtags": ["", ""]    // 5-8 hashtags ultra-pertinents pour la niche
}

Règles absolues :
- Commence le mainPost directement par le hook le plus fort
- Utilise des sauts de ligne et emojis comme un vrai créateur LinkedIn natif
- Termine par un call-to-action engageant (question ouverte ou invite à commenter)
- Les 3 hooks doivent être radicalement différents : curiosité / chiffre choc / défi provocateur
- Retourne UNIQUEMENT le JSON valide, sans texte avant ni après, sans backticks
```

### 6.2 Niches — contexte injecté dans `{NICHE_CONTEXT}`

| Clé | Label affiché | Contexte métier injecté |
|---|---|---|
| `dev` | 👨‍💻 Développeur | Stack technique, clean code, dette technique, burnout dev, open source |
| `freelance` | 🧑‍💼 Freelance | Prospection, TJM, clients difficiles, liberté financière, portage salarial |
| `coach` | 🎯 Coach / Formateur | Transformation client, résultats mesurables, méthodes, croyances limitantes |
| `rh` | 👥 RH / Recruteur | Talent acquisition, culture d'entreprise, onboarding, marque employeur |
| `growth` | 📈 Growth Marketer | Funnel, taux de conversion, acquisition, rétention, A/B testing |
| `sales` | 💰 Commercial / SDR | Pipeline, gestion des objections, closing, cold calling, CRM |

### 6.3 Mapping `{TONE}` → instruction

| Clé | Instruction ajoutée |
|---|---|
| `storytelling` | Raconte une histoire personnelle en 3 actes (situation → tension → résolution) |
| `tips` | Format liste de conseils actionnables numérotés, directs et concrets |
| `opinion` | Prends une position tranchée et défends-la avec conviction |
| `challenge` | Interpelle directement le lecteur, remets en question une croyance commune |

### 6.4 Implémentation `services/anthropic.js`

```javascript
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const NICHE_CONTEXTS = {
  dev:       'développement logiciel (clean code, dette technique, burnout dev, open source)',
  freelance: 'freelancing (TJM, prospection, clients difficiles, liberté financière)',
  coach:     'coaching et formation (transformation client, méthodes, croyances limitantes)',
  rh:        'ressources humaines (talent, culture entreprise, marque employeur, onboarding)',
  growth:    'growth marketing (funnel, conversion, acquisition, rétention, A/B testing)',
  sales:     'vente et business development (pipeline, objections, closing, cold calling)',
};

const TONE_INSTRUCTIONS = {
  storytelling: 'Raconte une histoire personnelle en 3 actes (situation → tension → résolution)',
  tips:         'Format liste de conseils actionnables numérotés, directs et concrets',
  opinion:      'Prends une position tranchée et défends-la avec conviction',
  challenge:    'Interpelle le lecteur, remets en question une croyance commune du secteur',
};

const LENGTH_MAP = { short: 800, medium: 1200, long: 1800 };

export async function generatePost({ niche, rawIdea, tone, length }, onChunk) {
  const systemPrompt = `Tu es un expert en copywriting LinkedIn, spécialisé dans le secteur ${NICHE_CONTEXTS[niche]}.
...` // prompt complet §6.1

  const stream = await client.messages.stream({
    model: process.env.ANTHROPIC_MODEL,
    max_tokens: 1500,
    system: systemPrompt,
    messages: [{ role: 'user', content: `Idée brute : ${rawIdea}\nTon : ${TONE_INSTRUCTIONS[tone]}\nLongueur cible : ${LENGTH_MAP[length]} caractères` }],
  });

  let fullText = '';
  for await (const chunk of stream) {
    if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
      fullText += chunk.delta.text;
      onChunk(chunk.delta.text); // SSE vers le client
    }
  }

  return JSON.parse(fullText); // { mainPost, hooks, hashtags }
}
```

---

## 7. Frontend React

### 7.1 Pages

#### `/dashboard` — Hub utilisateur
- Stats : posts générés, favoris
- Raccourci vers `/generate`
- 5 derniers posts avec preview

#### `/generate` — Page principale ⭐

Flux en 3 étapes :

**Étape 1 — Sélection niche**
Grid de 6 cards avec emoji + label + courte description. Sélection par clic.

**Étape 2 — Paramètres**
- Textarea idée brute (max 500 caractères, compteur live)
- Toggle ton : `Storytelling` | `Tips` | `Opinion` | `Challenge`
- Toggle longueur : `Court` | `Moyen` | `Long`
- Bouton **Générer**

**Étape 3 — Résultat**
- Post principal affiché en streaming (skeleton → texte progressif)
- 3 `<HookCard />` cliquables (remplace la 1ère ligne du post au clic)
- `<HashtagBadge />` par hashtag (copie au clic)
- Actions : **Copier tout** | **Régénérer** | **Sauvegarder** | noter 1-5 ⭐

#### `/history` — Historique
- Filtres : niche / ton / favori / date
- Recherche fulltext dans les posts
- `<PostCard />` avec preview 3 lignes, rating étoiles, toggle favori
- Export CSV

#### `/settings` — Profil et mot de passe

---

### 7.2 Composants clés

| Composant | Props principales | Rôle |
|---|---|---|
| `<NicheSelector />` | `value, onChange` | Grid 6 cards emoji+label, sélection unique |
| `<IdeaInput />` | `value, onChange, maxLength` | Textarea + compteur caractères |
| `<ToneSelector />` | `value, onChange` | Toggle 4 options (pills style) |
| `<StreamingPost />` | `stream, onComplete` | Affiche texte SSE avec curseur clignotant |
| `<HookCard />` | `hook, index, onSelect` | Card cliquable, remplace hook du mainPost |
| `<HashtagBadge />` | `tag` | Badge copier-au-clic, feedback visuel |
| `<PostCard />` | `post, onRate, onFavorite` | Card historique avec actions inline |

### 7.3 Store Zustand

```javascript
// store/index.js
{
  // Auth
  user: null,
  token: null,
  setUser: (user) => ...,
  logout: () => ...,

  // Génération
  currentNiche: null,
  currentPost: null,      // { mainPost, hooks, hashtags }
  isGenerating: false,
  setCurrentPost: (post) => ...,
}
```

---

## 8. Variables d'Environnement

### `backend/.env.example`

```bash
# Base de données
DATABASE_URL="postgresql://user:pass@localhost:5432/linkedingenius"

# Authentification
JWT_SECRET="votre-secret-jwt-très-long-min-32-chars"
JWT_EXPIRES_IN="7d"

# Anthropic
ANTHROPIC_API_KEY="sk-ant-..."
ANTHROPIC_MODEL="claude-sonnet-4-20250514"

# Redis (optionnel, production)
REDIS_URL="rediss://..."

# App
PORT=3001
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

### `frontend/.env.example`

```bash
VITE_API_URL="http://localhost:3001"
```

---

## 9. Sécurité & Rate Limiting

### Middlewares Express (dans `app.js`)

```javascript
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL }));

// Limite globale
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// Limite stricte sur la génération (protection API Claude)
app.use('/api/generate', rateLimit({ windowMs: 60 * 1000, max: 10 }));
```

### Validation avec Zod

```javascript
// Validation body /api/generate
const generateSchema = z.object({
  niche:   z.enum(['dev', 'freelance', 'coach', 'rh', 'growth', 'sales']),
  rawIdea: z.string().min(10).max(500),
  tone:    z.enum(['storytelling', 'tips', 'opinion', 'challenge']),
  length:  z.enum(['short', 'medium', 'long']),
});
```

### Sécurité générale

- Mots de passe hashés avec `bcrypt` (rounds: 12)
- JWT vérifié sur toutes les routes protégées avant traitement
- Clé `ANTHROPIC_API_KEY` **jamais exposée côté frontend**

---

## 10. User Stories

### MVP — Sprint 1 (P0)

- [ ] En tant qu'utilisateur, je peux m'inscrire avec email/password et recevoir un JWT
- [ ] En tant qu'utilisateur, je peux me connecter et rester connecté 7 jours
- [ ] En tant qu'utilisateur, je peux sélectionner ma niche parmi 6 options
- [ ] En tant qu'utilisateur, je peux saisir mon idée brute, choisir ton + longueur
- [ ] En tant qu'utilisateur, je reçois en streaming un post + 3 hooks + hashtags
- [ ] En tant qu'utilisateur, je peux copier le post complet en 1 clic
- [ ] En tant qu'utilisateur, mon post est automatiquement sauvegardé après génération
- [ ] En tant qu'utilisateur, je peux consulter mon historique de posts

### V2 — Sprint 2 (P1)

- [ ] Régénération partielle (hooks seulement ou post seulement)
- [ ] Notation 1-5 étoiles + filtrage par favoris
- [ ] Export CSV de l'historique
- [ ] Déploiement public (Railway + Vercel) — sans monétisation

---

## 11. Instructions Cursor

> Suivre ces étapes dans l'ordre exact. Ne pas passer à l'étape suivante sans que la précédente compile et fonctionne.

### Phase 1 — Backend

**Étape 1 — Init projet**
```
Crée la structure de dossiers backend/ décrite en §3.
Initialise un projet Node.js avec Express 5, installe :
helmet, cors, express-rate-limit, jsonwebtoken, bcrypt,
@prisma/client, prisma, @anthropic-ai/sdk, ioredis, zod, dotenv
```

**Étape 2 — Base de données**
```
Configure Prisma avec le schéma exact du §4.
Lance la migration initiale : npx prisma migrate dev --name init
```

**Étape 3 — Auth**
```
Implémente les routes /api/auth/* (register, login, me, refresh).
Utilise bcrypt rounds=12 pour le hash, JWT signé avec JWT_SECRET.
Crée authMiddleware.js qui vérifie le token sur les routes protégées.
```

**Étape 4 — Service Claude (core)**
```
Crée services/anthropic.js avec la fonction generatePost() du §6.4.
Le streaming doit utiliser Server-Sent Events (SSE) avec res.write().
Injecte le contexte niche et le ton dans le prompt système du §6.1.
```

**Étape 5 — Route génération**
```
Implémente POST /api/generate :
1. Vérifie l'auth (JWT)
2. Valide le body avec le schéma Zod du §9
3. Appelle generatePost() en streamant la réponse SSE au client
4. Parse le JSON final et sauvegarde le post en base
```

**Étape 6 — Routes posts**
```
Implémente toutes les routes CRUD /api/posts/* du §5.
Pagination sur GET /api/posts avec ?page, ?niche, ?favorite.
```

---

### Phase 2 — Frontend

**Étape 7 — Init React**
```
Crée frontend/ avec Vite + React 18 + TailwindCSS + React Router v6 + Zustand.
Configure axios avec un intercepteur qui injecte le JWT dans chaque requête.
Crée le store Zustand du §7.3.
```

**Étape 8 — Auth pages**
```
Crée Login.jsx et Register.jsx avec formulaires contrôlés (pas de <form> submit).
Stocke le JWT dans Zustand + localStorage.
Redirige vers /dashboard après connexion.
```

**Étape 9 — Page Generate (priorité absolue)**
```
Crée Generate.jsx avec le flux 3 étapes décrit en §7.1.
Consomme le SSE backend avec fetch + ReadableStream.
Affiche le texte progressivement dans <StreamingPost />.
Affiche les 3 <HookCard /> et <HashtagBadge /> après streaming complet.
```

**Étape 10 — Historique**
```
Crée History.jsx avec <PostCard /> et les filtres.
Implémente l'export CSV côté frontend (conversion JSON → CSV).
```

**Étape 11 — Dashboard + Settings**
```
Crée Dashboard.jsx (stats + raccourcis) et Settings.jsx (profil, mot de passe).
Route par défaut après login : /dashboard.
```

---

### Contraintes absolues à respecter

> Ne jamais déroger à ces règles.

1. **La clé `ANTHROPIC_API_KEY` ne doit jamais être dans le frontend** — tout passe par le backend
2. **Le streaming utilise SSE** (`text/event-stream`), pas WebSocket
3. **Valider tous les inputs** avec Zod avant tout traitement
4. **Ne jamais stocker le mot de passe en clair** — bcrypt uniquement
5. **Pas de système de paiement, crédits ou plans** — génération illimitée pour usage personnel

---

*LinkedInGenius — v1.1 — Juin 2025*
