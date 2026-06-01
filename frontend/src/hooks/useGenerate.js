import { useCallback } from 'react';
import api from '../lib/axios';
import useStore from '../store';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

export function useGenerate() {
  const {
    token,
    setIsGenerating,
    setStreamText,
    appendStreamText,
    setCurrentPost,
    resetGeneration,
  } = useStore();

  const generate = useCallback(async ({ niche, rawIdea, tone, length }, onComplete) => {
    resetGeneration();
    setIsGenerating(true);
    setStreamText('');

    try {
      const response = await fetch(`${API_URL}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ niche, rawIdea, tone, length }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Erreur de génération');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        let eventType = 'message';
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventType = line.slice(7).trim();
          } else if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            if (eventType === 'chunk') {
              appendStreamText(data.text);
            } else if (eventType === 'complete') {
              const post = {
                postId: data.postId,
                mainPost: data.mainPost,
                hooks: data.hooks,
                hashtags: data.hashtags,
              };
              setCurrentPost(post);
              onComplete?.(post);
            } else if (eventType === 'error') {
              throw new Error(data.message);
            }
          }
        }
      }
    } finally {
      setIsGenerating(false);
    }
  }, [token, resetGeneration, setIsGenerating, setStreamText, appendStreamText, setCurrentPost]);

  const regenerate = useCallback(async (payload) => {
    const { data } = await api.post('/api/generate/regenerate', payload);
    return data;
  }, []);

  return { generate, regenerate };
}
