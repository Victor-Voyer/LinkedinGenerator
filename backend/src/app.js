import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import generateRoutes from './routes/generate.js';
import postsRoutes from './routes/posts.js';
import { globalLimiter } from './middlewares/rateLimit.js';
import { initDatabase } from './models/index.js';

const app = express();
const PORT = process.env.PORT || 3002;

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5174' }));
app.use(express.json());
app.use(globalLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'LinkedInGenius API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/generate', generateRoutes);
app.use('/api/posts', postsRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route introuvable' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

async function start() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`LinkedInGenius API → http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Impossible de démarrer le serveur:', err.message);
    process.exit(1);
  }
}

start();
