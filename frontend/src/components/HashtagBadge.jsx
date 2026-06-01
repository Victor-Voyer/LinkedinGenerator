import { useState } from 'react';

export default function HashtagBadge({ tag }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const hashtag = tag.startsWith('#') ? tag : `#${tag}`;
    await navigator.clipboard.writeText(hashtag);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const display = tag.startsWith('#') ? tag : `#${tag}`;

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
        copied
          ? 'bg-green-100 text-green-700'
          : 'bg-linkedin-light text-linkedin hover:bg-linkedin/10'
      }`}
    >
      {copied ? '✓ Copié' : display}
    </button>
  );
}
