export default function StreamingPost({ text, isGenerating, displayPost }) {
  const content = displayPost || text;

  if (!content && !isGenerating) {
    return (
      <div className="card p-8 text-center text-slate-400">
        <p>Votre post apparaîtra ici...</p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-10 h-10 rounded-full bg-linkedin flex items-center justify-center text-white font-bold text-sm">
          LG
        </div>
        <div>
          <p className="font-semibold text-sm">LinkedInGenius</p>
          <p className="text-xs text-slate-400">Post généré par IA</p>
        </div>
      </div>
      <div className={`whitespace-pre-wrap text-slate-800 leading-relaxed ${isGenerating && !displayPost ? 'cursor-blink' : ''}`}>
        {content}
      </div>
    </div>
  );
}
