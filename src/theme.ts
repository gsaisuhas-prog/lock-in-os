import { Platform } from 'react-native';

export const COLORS = {
  void: '#0A0A0C',
  surface: '#121216',
  elevated: '#18181E',
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textMuted: '#63636E',
  border: 'rgba(255,255,255,0.10)',
  borderStrong: 'rgba(255,255,255,0.18)',
  electricBlue: '#007AFF',
  cyberCyan: '#00E5FF',
  cyberCyanSoft: 'rgba(0,229,255,0.14)',
  electricBlueSoft: 'rgba(0,122,255,0.16)',
  awakenedBorder: 'rgba(0,229,255,0.55)',
  success: '#10B981',
  successSoft: 'rgba(16,185,129,0.15)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245,158,11,0.15)',
  danger: '#EF4444',
  dangerSoft: 'rgba(239,68,68,0.15)',
  rankC: '#94A3B8',
  rankB: '#38BDF8',
  rankA: '#007AFF',
  rankS: '#00E5FF',
} as const;

export const RADII = {
  card: 20,
  cardLg: 22,
  pill: 999,
  input: 14,
  button: 16,
} as const;

export const FONTS = {
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'sans-serif',
  }),
} as const;

export type HunterRank = 'C-RANK' | 'B-RANK' | 'A-RANK' | 'S-RANK';

export function getHunterRank(xp: number): HunterRank {
  if (xp >= 2500) return 'S-RANK';
  if (xp >= 1200) return 'A-RANK';
  if (xp >= 450) return 'B-RANK';
  return 'C-RANK';
}

export function getHunterRankColor(rank: HunterRank): string {
  switch (rank) {
    case 'S-RANK':
      return COLORS.rankS;
    case 'A-RANK':
      return COLORS.rankA;
    case 'B-RANK':
      return COLORS.rankB;
    case 'C-RANK':
    default:
      return COLORS.rankC;
  }
}
