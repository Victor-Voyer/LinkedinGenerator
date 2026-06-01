export const NICHES = [
  { id: 'dev', emoji: '👨‍💻', label: 'Développeur', description: 'Clean code, dette technique, open source' },
  { id: 'freelance', emoji: '🧑‍💼', label: 'Freelance', description: 'TJM, prospection, liberté financière' },
  { id: 'coach', emoji: '🎯', label: 'Coach / Formateur', description: 'Transformation, méthodes, résultats' },
  { id: 'rh', emoji: '👥', label: 'RH / Recruteur', description: 'Talent, culture, marque employeur' },
  { id: 'growth', emoji: '📈', label: 'Growth Marketer', description: 'Funnel, conversion, acquisition' },
  { id: 'sales', emoji: '💰', label: 'Commercial / SDR', description: 'Pipeline, closing, objections' },
];

export const TONES = [
  { id: 'storytelling', label: 'Storytelling', description: 'Histoire en 3 actes' },
  { id: 'tips', label: 'Tips', description: 'Conseils actionnables' },
  { id: 'opinion', label: 'Opinion', description: 'Position tranchée' },
  { id: 'challenge', label: 'Challenge', description: 'Remise en question' },
];

export const LENGTHS = [
  { id: 'short', label: 'Court', chars: '~800 car.' },
  { id: 'medium', label: 'Moyen', chars: '~1200 car.' },
  { id: 'long', label: 'Long', chars: '~1800 car.' },
];

export function getNicheLabel(id) {
  return NICHES.find((n) => n.id === id)?.label || id;
}

export function getToneLabel(id) {
  return TONES.find((t) => t.id === id)?.label || id;
}
