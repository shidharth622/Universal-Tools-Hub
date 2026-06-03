export const uiConfig = {
  cards: {
    radius: 'rounded-3xl',
    hover: 'transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl active:scale-[0.99]',
  },
  toolExperience: {
    previewEmptyState: 'Enter details to generate a real result preview.',
    localBadge: 'Local',
    apiBadge: 'API-ready',
    instantBadge: 'Instant',
  },
  gradients: {
    primary: 'from-slate-950 via-blue-700 to-cyan-500',
    creative: 'from-fuchsia-600 via-blue-600 to-cyan-500',
    success: 'from-emerald-500 to-cyan-500',
    warning: 'from-amber-500 to-orange-500',
  },
} as const;

export type UiConfig = typeof uiConfig;
