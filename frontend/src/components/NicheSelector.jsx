import { NICHES } from '../lib/constants';

export default function NicheSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {NICHES.map((niche) => (
        <button
          key={niche.id}
          type="button"
          onClick={() => onChange(niche.id)}
          className={`card p-5 text-left transition-all hover:shadow-md hover:border-linkedin/40 ${
            value === niche.id
              ? 'ring-2 ring-linkedin border-linkedin bg-linkedin-light/30'
              : 'hover:bg-slate-50'
          }`}
        >
          <span className="text-3xl mb-2 block">{niche.emoji}</span>
          <h3 className="font-semibold text-slate-900">{niche.label}</h3>
          <p className="text-sm text-slate-500 mt-1">{niche.description}</p>
        </button>
      ))}
    </div>
  );
}
