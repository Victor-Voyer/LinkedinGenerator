const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.2';

const NICHE_CONTEXTS = {
  dev: 'développement logiciel (clean code, dette technique, burnout dev, open source)',
  freelance: 'freelancing (TJM, prospection, clients difficiles, liberté financière)',
  coach: 'coaching et formation (transformation client, méthodes, croyances limitantes)',
  rh: 'ressources humaines (talent, culture entreprise, marque employeur, onboarding)',
  growth: 'growth marketing (funnel, conversion, acquisition, rétention, A/B testing)',
  sales: 'vente et business development (pipeline, objections, closing, cold calling)',
};

const TONE_INSTRUCTIONS = {
  storytelling: 'Raconte une histoire personnelle en 3 actes (situation → tension → résolution)',
  tips: 'Format liste de conseils actionnables numérotés, directs et concrets',
  opinion: 'Prends une position tranchée et défends-la avec conviction',
  challenge: 'Interpelle le lecteur, remets en question une croyance commune du secteur',
};

const LENGTH_MAP = { short: 800, medium: 1200, long: 1800 };

function buildSystemPrompt(niche, tone, length) {
  const nicheContext = NICHE_CONTEXTS[niche];
  const toneInstruction = TONE_INSTRUCTIONS[tone];
  const targetLength = LENGTH_MAP[length];

  return `Tu es un expert en copywriting LinkedIn, spécialisé dans le secteur ${nicheContext}.
Tu connais parfaitement les codes, le vocabulaire, les problématiques
et les aspirations des professionnels de ce domaine.

Génère un post LinkedIn en JSON strict avec cette structure :
{
  "mainPost": "...",
  "hooks": ["", "", ""],
  "hashtags": ["", ""]
}

Règles absolues :
- Commence le mainPost directement par le hook le plus fort
- Utilise des sauts de ligne et emojis comme un vrai créateur LinkedIn natif
- Termine par un call-to-action engageant (question ouverte ou invite à commenter)
- Les 3 hooks doivent être radicalement différents : curiosité / chiffre choc / défi provocateur
- Retourne UNIQUEMENT le JSON valide, sans texte avant ni après, sans backticks
- Le mainPost doit avoir un ton ${toneInstruction}
- Longueur cible du mainPost : environ ${targetLength} caractères`;
}

function parseJsonResponse(text) {
  const cleaned = text.trim().replace(/^```json\s*/i, '').replace(/```\s*$/, '');
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error('Réponse Ollama invalide : JSON attendu. Essayez un modèle plus récent (ex: llama3.2).');
  }
}

async function ollamaFetch(body) {
  let response;
  try {
    response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (err) {
    if (err.cause?.code === 'ECONNREFUSED' || err.code === 'ECONNREFUSED') {
      throw new Error(
        'Ollama n\'est pas accessible. Lancez `ollama serve` puis `ollama pull ' + OLLAMA_MODEL + '`',
      );
    }
    throw err;
  }

  if (!response.ok) {
    const detail = await response.text();
    if (response.status === 404 && detail.includes('not found')) {
      throw new Error(`Modèle "${OLLAMA_MODEL}" introuvable. Lancez : ollama pull ${OLLAMA_MODEL}`);
    }
    throw new Error(`Ollama ${response.status}: ${detail}`);
  }

  return response;
}

async function chatStream(system, userMessage, onChunk) {
  const response = await ollamaFetch({
    model: OLLAMA_MODEL,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: userMessage },
    ],
    stream: true,
    format: 'json',
  });

  let fullText = '';
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) continue;
      const chunk = JSON.parse(line);
      const text = chunk.message?.content || '';
      if (text) {
        fullText += text;
        onChunk?.(text);
      }
    }
  }

  if (buffer.trim()) {
    const chunk = JSON.parse(buffer);
    const text = chunk.message?.content || '';
    if (text) {
      fullText += text;
      onChunk?.(text);
    }
  }

  return parseJsonResponse(fullText);
}

async function chat(system, userMessage) {
  const response = await ollamaFetch({
    model: OLLAMA_MODEL,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: userMessage },
    ],
    stream: false,
    format: 'json',
  });

  const data = await response.json();
  return parseJsonResponse(data.message.content);
}

export async function generatePost({ niche, rawIdea, tone, length }, onChunk) {
  const systemPrompt = buildSystemPrompt(niche, tone, length);
  const userMessage = `Idée brute : ${rawIdea}\nTon : ${TONE_INSTRUCTIONS[tone]}\nLongueur cible : ${LENGTH_MAP[length]} caractères`;

  return chatStream(systemPrompt, userMessage, onChunk);
}

export async function regeneratePartial({ niche, rawIdea, tone, length, type, existingPost }) {
  const systemPrompt = buildSystemPrompt(niche, tone, length);

  let userPrompt;
  if (type === 'hooks') {
    userPrompt = `Idée brute : ${rawIdea}
Post existant : ${existingPost.mainPost}

Génère UNIQUEMENT 3 nouvelles accroches alternatives radicalement différentes.
Retourne un JSON : { "hooks": ["", "", ""] }`;
  } else {
    userPrompt = `Idée brute : ${rawIdea}
Hooks existants : ${JSON.stringify(existingPost.hooks)}

Régénère UNIQUEMENT le post principal (mainPost).
Retourne un JSON : { "mainPost": "..." }`;
  }

  return chat(systemPrompt, userPrompt);
}

export { NICHE_CONTEXTS, TONE_INSTRUCTIONS, LENGTH_MAP };
