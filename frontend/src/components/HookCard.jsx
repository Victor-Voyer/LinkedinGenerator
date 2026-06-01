const HOOK_LABELS = ['Curiosité', 'Chiffre choc', 'Défi'];

export default function HookCard({ hook, index, onSelect, isSelected }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(hook)}
      className={`card p-4 text-left w-full transition-all hover:shadow-md ${
        isSelected ? 'ring-2 ring-linkedin border-linkedin bg-linkedin-light/20' : 'hover:border-slate-300'
      }`}
    >
      <span className="text-xs font-semibold text-linkedin uppercase tracking-wide">
        Hook {index + 1} — {HOOK_LABELS[index]}
      </span>
      <p className="mt-2 text-sm text-slate-700 leading-relaxed">{hook}</p>
    </button>
  );
}
