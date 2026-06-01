import { useState } from 'react';
import Layout from '../components/Layout';
import NicheSelector from '../components/NicheSelector';
import IdeaInput from '../components/IdeaInput';
import ToneSelector from '../components/ToneSelector';
import StreamingPost from '../components/StreamingPost';
import HookCard from '../components/HookCard';
import HashtagBadge from '../components/HashtagBadge';
import { TONES, LENGTHS } from '../lib/constants';
import { useGenerate } from '../hooks/useGenerate';
import useStore from '../store';
import api from '../lib/axios';

const STEPS = ['Niche', 'Paramètres', 'Résultat'];

export default function Generate() {
  const [step, setStep] = useState(0);
  const [niche, setNiche] = useState(null);
  const [rawIdea, setRawIdea] = useState('');
  const [tone, setTone] = useState('storytelling');
  const [length, setLength] = useState('medium');
  const [displayPost, setDisplayPost] = useState('');
  const [selectedHook, setSelectedHook] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState(0);

  const { generate } = useGenerate();
  const { currentPost, isGenerating, streamText, setCurrentPost } = useStore();

  const applyHook = (hook) => {
    if (!currentPost) return;
    const lines = currentPost.mainPost.split('\n');
    lines[0] = hook;
    const updated = lines.join('\n');
    setDisplayPost(updated);
    setSelectedHook(hook);
  };

  const handleGenerate = async () => {
    setError('');
    setDisplayPost('');
    setSelectedHook(null);
    setRating(0);
    setStep(2);

    try {
      await generate({ niche, rawIdea, tone, length }, (post) => {
        setDisplayPost(post.mainPost);
      });
    } catch (err) {
      setError(err.message || 'Erreur de génération');
    }
  };

  const handleCopy = async () => {
    const text = displayPost || currentPost?.mainPost || '';
    const hashtags = currentPost?.hashtags?.map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ') || '';
    await navigator.clipboard.writeText(`${text}\n\n${hashtags}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = async (type) => {
    if (!currentPost) return;
    setError('');
    try {
      const { data } = await api.post('/api/generate/regenerate', {
        niche,
        rawIdea,
        tone,
        length,
        type,
        existingPost: {
          mainPost: displayPost || currentPost.mainPost,
          hooks: currentPost.hooks,
        },
      });

      if (type === 'hooks') {
        setCurrentPost({ ...currentPost, hooks: data.hooks });
      } else {
        setDisplayPost(data.mainPost);
        setCurrentPost({ ...currentPost, mainPost: data.mainPost });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur de régénération');
    }
  };

  const handleRate = async (stars) => {
    if (!currentPost?.postId) return;
    setRating(stars);
    await api.patch(`/api/posts/${currentPost.postId}/rate`, { rating: stars });
  };

  const finalPost = displayPost || currentPost?.mainPost;

  return (
    <Layout>
      <div className="max-w-4xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Générer un post</h1>
          <p className="text-slate-500 mt-1">De l'idée au post LinkedIn en 30 secondes</p>
        </div>

        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  i <= step ? 'bg-linkedin text-white' : 'bg-slate-200 text-slate-500'
                }`}
              >
                {i + 1}
              </div>
              <span className={`text-sm ${i <= step ? 'text-slate-900 font-medium' : 'text-slate-400'}`}>
                {label}
              </span>
              {i < STEPS.length - 1 && <div className="w-8 h-px bg-slate-200 mx-1" />}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>
        )}

        {step === 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Choisissez votre niche</h2>
            <NicheSelector value={niche} onChange={setNiche} />
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={!niche}
                className="btn-primary"
              >
                Continuer →
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <IdeaInput value={rawIdea} onChange={setRawIdea} />
            <ToneSelector options={TONES} value={tone} onChange={setTone} label="Ton du post" />
            <ToneSelector options={LENGTHS} value={length} onChange={setLength} label="Longueur" />

            <div className="flex justify-between pt-4">
              <button type="button" onClick={() => setStep(0)} className="btn-secondary">
                ← Retour
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={rawIdea.length < 10 || isGenerating}
                className="btn-primary"
              >
                ✨ Générer mon post
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <StreamingPost
              text={streamText}
              isGenerating={isGenerating}
              displayPost={finalPost}
            />

            {currentPost && !isGenerating && (
              <>
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">
                    Accroches alternatives — cliquez pour remplacer la 1ère ligne
                  </h3>
                  <div className="grid gap-3">
                    {currentPost.hooks?.map((hook, i) => (
                      <HookCard
                        key={i}
                        hook={hook}
                        index={i}
                        onSelect={applyHook}
                        isSelected={selectedHook === hook}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">Hashtags</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentPost.hashtags?.map((tag) => (
                      <HashtagBadge key={tag} tag={tag} />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
                  <button type="button" onClick={handleCopy} className="btn-primary">
                    {copied ? '✓ Copié !' : '📋 Copier tout'}
                  </button>
                  <button type="button" onClick={() => handleRegenerate('post')} className="btn-secondary">
                    🔄 Régénérer le post
                  </button>
                  <button type="button" onClick={() => handleRegenerate('hooks')} className="btn-secondary">
                    🔄 Régénérer les hooks
                  </button>
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary">
                    ← Modifier
                  </button>

                  <div className="ml-auto flex items-center gap-1">
                    <span className="text-sm text-slate-500 mr-2">Noter :</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRate(star)}
                        className={`text-xl ${rating >= star ? 'text-yellow-400' : 'text-slate-200 hover:text-yellow-300'}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {isGenerating && (
              <div className="text-center text-sm text-slate-400 animate-pulse">
                Génération en cours via Claude AI...
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
