import { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';
import { NICHES, TONES } from '../lib/constants';
import api from '../lib/axios';

function exportCSV(posts) {
  const headers = ['Date', 'Niche', 'Ton', 'Idée', 'Post', 'Note', 'Favori'];
  const rows = posts.map((p) => [
    new Date(p.createdAt).toLocaleDateString('fr-FR'),
    p.niche,
    p.tone,
    `"${p.rawIdea.replace(/"/g, '""')}"`,
    `"${p.mainPost.replace(/"/g, '""')}"`,
    p.rating || '',
    p.isFavorite ? 'Oui' : 'Non',
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `linkedingenius-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function History() {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ niche: '', tone: '', favorite: false, search: '' });
  const [selectedPost, setSelectedPost] = useState(null);

  const fetchPosts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page };
      if (filters.niche) params.niche = filters.niche;
      if (filters.tone) params.tone = filters.tone;
      if (filters.favorite) params.favorite = 'true';
      if (filters.search) params.search = filters.search;

      const { data } = await api.get('/api/posts', { params });
      setPosts(data.posts);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchPosts(1);
  }, [fetchPosts]);

  const handleRate = async (id, rating) => {
    await api.patch(`/api/posts/${id}/rate`, { rating });
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, rating } : p)));
  };

  const handleFavorite = async (id) => {
    const { data } = await api.patch(`/api/posts/${id}/favorite`);
    setPosts((prev) => prev.map((p) => (p.id === id ? data.post : p)));
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce post ?')) return;
    await api.delete(`/api/posts/${id}`);
    setPosts((prev) => prev.filter((p) => p.id !== id));
    if (selectedPost?.id === id) setSelectedPost(null);
  };

  const handleExportAll = async () => {
    const { data } = await api.get('/api/posts', { params: { page: 1 } });
    let allPosts = [...data.posts];
    const totalPages = data.pagination.totalPages;

    for (let p = 2; p <= totalPages; p++) {
      const { data: pageData } = await api.get('/api/posts', { params: { page: p, ...filters } });
      allPosts = [...allPosts, ...pageData.posts];
    }

    exportCSV(allPosts);
  };

  return (
    <Layout>
      <div className="max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Historique</h1>
            <p className="text-slate-500 mt-1">{pagination.total || 0} posts générés</p>
          </div>
          <button type="button" onClick={handleExportAll} className="btn-secondary">
            📥 Export CSV
          </button>
        </div>

        <div className="card p-4 mb-6 flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Rechercher..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            className="input-field max-w-xs"
          />
          <select
            value={filters.niche}
            onChange={(e) => setFilters((f) => ({ ...f, niche: e.target.value }))}
            className="input-field max-w-[180px]"
          >
            <option value="">Toutes les niches</option>
            {NICHES.map((n) => (
              <option key={n.id} value={n.id}>{n.label}</option>
            ))}
          </select>
          <select
            value={filters.tone}
            onChange={(e) => setFilters((f) => ({ ...f, tone: e.target.value }))}
            className="input-field max-w-[180px]"
          >
            <option value="">Tous les tons</option>
            {TONES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.favorite}
              onChange={(e) => setFilters((f) => ({ ...f, favorite: e.target.checked }))}
              className="rounded"
            />
            Favoris uniquement
          </label>
          <button type="button" onClick={() => fetchPosts(1)} className="btn-primary text-sm">
            Filtrer
          </button>
        </div>

        {loading ? (
          <div className="card p-8 text-center text-slate-400">Chargement...</div>
        ) : posts.length === 0 ? (
          <div className="card p-8 text-center text-slate-400">Aucun post trouvé</div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onRate={handleRate}
                onFavorite={handleFavorite}
                onDelete={handleDelete}
                onClick={setSelectedPost}
              />
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => fetchPosts(p)}
                className={`w-9 h-9 rounded-lg text-sm font-medium ${
                  p === pagination.page ? 'bg-linkedin text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {selectedPost && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50" onClick={() => setSelectedPost(null)}>
            <div className="card max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold">Détail du post</h3>
                <button type="button" onClick={() => setSelectedPost(null)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>
              <p className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">{selectedPost.mainPost}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {selectedPost.hashtags?.map((tag) => (
                  <span key={tag} className="text-xs bg-linkedin-light text-linkedin px-2 py-1 rounded-full">
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
