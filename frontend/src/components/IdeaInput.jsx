export default function IdeaInput({ value, onChange, maxLength = 500 }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Votre idée en une phrase
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        placeholder="Ex : Pourquoi j'ai arrêté d'utiliser les commentaires dans mon code..."
        rows={4}
        className="input-field resize-none"
      />
      <div className="flex justify-between mt-1.5">
        <p className="text-xs text-slate-400">Minimum 10 caractères</p>
        <p className={`text-xs ${value.length >= maxLength ? 'text-red-500' : 'text-slate-400'}`}>
          {value.length}/{maxLength}
        </p>
      </div>
    </div>
  );
}
