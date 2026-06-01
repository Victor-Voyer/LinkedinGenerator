import { z } from 'zod';
import { Post } from '../models/index.js';
import { generatePost, regeneratePartial } from '../services/ollama.js';

const generateSchema = z.object({
  niche: z.enum(['dev', 'freelance', 'coach', 'rh', 'growth', 'sales']),
  rawIdea: z.string().min(10).max(500),
  tone: z.enum(['storytelling', 'tips', 'opinion', 'challenge']),
  length: z.enum(['short', 'medium', 'long']),
});

const regenerateSchema = z.object({
  niche: z.enum(['dev', 'freelance', 'coach', 'rh', 'growth', 'sales']),
  rawIdea: z.string().min(10).max(500),
  tone: z.enum(['storytelling', 'tips', 'opinion', 'challenge']),
  length: z.enum(['short', 'medium', 'long']),
  type: z.enum(['hooks', 'post']),
  existingPost: z.object({
    mainPost: z.string(),
    hooks: z.array(z.string()).length(3),
  }),
});

export async function generate(req, res) {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }

  const { niche, rawIdea, tone, length } = parsed.data;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    sendEvent('start', { message: 'Génération en cours...' });

    const result = await generatePost({ niche, rawIdea, tone, length }, (chunk) => {
      sendEvent('chunk', { text: chunk });
    });

    const post = await Post.create({
      userId: req.userId,
      niche,
      rawIdea,
      mainPost: result.mainPost,
      hooks: result.hooks,
      hashtags: result.hashtags,
      tone,
      length,
    });

    sendEvent('complete', {
      postId: post.id,
      mainPost: result.mainPost,
      hooks: result.hooks,
      hashtags: result.hashtags,
    });

    res.end();
  } catch (err) {
    console.error('Generate error:', err);
    sendEvent('error', { message: err.message || 'Erreur lors de la génération' });
    res.end();
  }
}

export async function regenerate(req, res) {
  const parsed = regenerateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0].message });
  }

  try {
    const { niche, rawIdea, tone, length, type, existingPost } = parsed.data;
    const partial = await regeneratePartial({ niche, rawIdea, tone, length, type, existingPost });

    const updated = {
      mainPost: type === 'post' ? partial.mainPost : existingPost.mainPost,
      hooks: type === 'hooks' ? partial.hooks : existingPost.hooks,
    };

    res.json(updated);
  } catch (err) {
    console.error('Regenerate error:', err);
    res.status(500).json({ error: 'Erreur lors de la régénération' });
  }
}
