export const colors = {
  // Backgrounds
  bgBase: '#0A0A0F',
  bgSurface: '#111118',
  bgElevated: '#1A1A24',

  // Borders
  borderSubtle: '#2A2A38',
  borderActive: '#4A4A65',

  // Accents
  accentPrimary: '#6B5EFF',   // electric violet
  accentWarm: '#FF6B35',       // amber
  accentCool: '#35C4FF',       // sky blue

  // Semantic
  success: '#4ADE80',
  warning: '#FBBF24',
  error: '#F87171',

  // Text
  textPrimary: '#F0F0F8',
  textSecondary: '#9090A8',
  textMuted: '#5A5A72',

  // Trust dots
  trustFact: '#4ADE80',
  trustAnalysis: '#35C4FF',
  trustPerspective: '#6B5EFF',
  trustDebate: '#FBBF24',
  trustUncertain: '#9090A8',

  // Category gradients
  gradients: {
    psychology: { start: '#4A1882', end: '#1A0A3A' },
    health: { start: '#0F5132', end: '#0A1F14' },
    money: { start: '#7A3F00', end: '#2A1400' },
    currentEvents: { start: '#0A2A5A', end: '#050F28' },
    selfGrowth: { start: '#5A1A3A', end: '#1A0814' },
    society: { start: '#1A3A5A', end: '#080F1E' },
    science: { start: '#1A2A5A', end: '#060A1E' },
    default: { start: '#1A1A3A', end: '#0A0A1E' },
  },
} as const

export type ColorToken = keyof typeof colors
