import { Op } from 'sequelize';
import { z } from 'zod';
import { Post } from '../models/index.js';

const PAGE_SIZE = 10;

function buildWhere(userId, { niche, favorite, tone, search }) {
  const where = { userId };

  if (niche) where.niche = niche;
  if (favorite === 'true') where.isFavorite = true;
  if (tone) where.tone = tone;
  if (search) {
    where[Op.or] = [
      { mainPost: { [Op.like]: `%${search}%` } },
      { rawIdea: { [Op.like]: `%${search}%` } },
    ];
  }

  return where;
}

export async function listPosts(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const where = buildWhere(req.userId, req.query);

    const { rows: posts, count: total } = await Post.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      offset: (page - 1) * PAGE_SIZE,
      limit: PAGE_SIZE,
    });

    res.json({
      posts,
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        total,
        totalPages: Math.ceil(total / PAGE_SIZE),
      },
    });
  } catch (err) {
    console.error('List posts error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

export async function getPost(req, res) {
  try {
    const post = await Post.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post introuvable' });
    }

    res.json({ post });
  } catch (err) {
    console.error('Get post error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

export async function ratePost(req, res) {
  try {
    const schema = z.object({ rating: z.number().int().min(1).max(5) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Note entre 1 et 5 requise' });
    }

    const post = await Post.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post introuvable' });
    }

    await post.update({ rating: parsed.data.rating });

    res.json({ post });
  } catch (err) {
    console.error('Rate post error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

export async function toggleFavorite(req, res) {
  try {
    const post = await Post.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post introuvable' });
    }

    await post.update({ isFavorite: !post.isFavorite });

    res.json({ post });
  } catch (err) {
    console.error('Toggle favorite error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

export async function deletePost(req, res) {
  try {
    const post = await Post.findOne({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!post) {
      return res.status(404).json({ error: 'Post introuvable' });
    }

    await post.destroy();

    res.json({ message: 'Post supprimé' });
  } catch (err) {
    console.error('Delete post error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

export async function getStats(req, res) {
  try {
    const [totalPosts, favorites, recentPosts] = await Promise.all([
      Post.count({ where: { userId: req.userId } }),
      Post.count({ where: { userId: req.userId, isFavorite: true } }),
      Post.findAll({
        where: { userId: req.userId },
        order: [['createdAt', 'DESC']],
        limit: 5,
      }),
    ]);

    res.json({ totalPosts, favorites, recentPosts });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}
