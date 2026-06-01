import { getNicheLabel, getToneLabel } from '../lib/constants';

export default function PostCard({ post, onRate, onFavorite, onDelete, onClick }) {
  const preview = post.mainPost.split('\n').slice(0, 3).join('\n');

  return (
    <div className="card p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={() => onClick?.(post)} className="flex-1 text-left">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {getNicheLabel(post.niche)}
            </span>
            <span className="text-xs text-slate-400">{getToneLabel(post.tone)}</span>
            <span className="text-xs text-slate-400">
              {new Date(post.createdAt).toLocaleDateString('fr-FR')}
            </span>
          </div>
          <p className="text-sm text-slate-700 line-clamp-3 whitespace-pre-line">{preview}</p>
        </button>
        <button
          type="button"
          onClick={() => onFavorite?.(post.id)}
          className={`text-xl transition-colors ${post.isFavorite ? 'text-yellow-400' : 'text-slate-300 hover:text-yellow-400'}`}
          title="Favori"
        >
          ★
        </button>
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onRate?.(post.id, star)}
              className={`text-lg transition-colors ${
                post.rating >= star ? 'text-yellow-400' : 'text-slate-200 hover:text-yellow-300'
              }`}
            >
              ★
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onDelete?.(post.id)}
          className="text-xs text-red-400 hover:text-red-600 transition-colors"
        >
          Supprimer
        </button>
      </div>
    </div>
  );
}
