export default function ToneSelector({ options, value, onChange, label }) {
  return (
    <div>
      {label && <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              value === opt.id
                ? 'bg-linkedin text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            title={opt.description || opt.chars}
          >
            {opt.label}
            {opt.chars && <span className="ml-1 opacity-70 text-xs">({opt.chars})</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
