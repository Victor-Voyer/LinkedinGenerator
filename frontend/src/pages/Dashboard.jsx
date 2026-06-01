import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';
import api from '../lib/axios';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalPosts: 0, favorites: 0, recentPosts: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/posts/stats')
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Vue d'ensemble de votre activité</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="card p-6">
            <p className="text-sm text-slate-500">Posts générés</p>
            <p className="text-3xl font-bold text-linkedin mt-1">
              {loading ? '—' : stats.totalPosts}
            </p>
          </div>
          <div className="card p-6">
            <p className="text-sm text-slate-500">Favoris</p>
            <p className="text-3xl font-bold text-yellow-500 mt-1">
              {loading ? '—' : stats.favorites}
            </p>
          </div>
          <Link to="/generate" className="card p-6 bg-linkedin hover:bg-linkedin-dark transition-colors group">
            <p className="text-sm text-white/80">Action rapide</p>
            <p className="text-xl font-bold text-white mt-1 group-hover:translate-x-1 transition-transform">
              ✨ Générer un post →
            </p>
          </Link>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Derniers posts</h2>
            <Link to="/history" className="text-sm text-linkedin hover:underline">
              Voir tout →
            </Link>
          </div>

          {loading ? (
            <div className="card p-8 text-center text-slate-400">Chargement...</div>
          ) : stats.recentPosts.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-slate-400 mb-4">Aucun post généré pour l'instant</p>
              <Link to="/generate" className="btn-primary inline-block">
                Créer mon premier post
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.recentPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
