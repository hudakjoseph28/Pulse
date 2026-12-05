import { Platform } from 'react-native';

/**
 * Pulse — Credit Companion
 * Design philosophy: Apple Wallet + Whoop + Synchrony.
 * Calm, minimal, premium. Almost-black surface lit by SYF blue,
 * crowned with the occasional yellow highlight.
 *
 * Color hierarchy:
 *   black surface ↓ soft blue glow ↓ white type ↓ rare yellow accent
 */

export const colors = {
  // Synchrony brand
  syfYellow: '#FFC20E',       // Synchrony brand yellow (official mark color)
  syfBlue: '#0073E6',         // Primary Synchrony blue
  syfBlueDeep: '#0050A8',     // Deep blue used in card depths
  syfBlueElectric: '#3DA9FF', // Bright electric blue accent
  syfBlueGlow: '#5EC8FF',     // Cyan-leaning glow highlight
  syfNavy: '#06122B',         // Deep brand navy
  syfNavyDeep: '#030814',     // Near-black navy used as base
  contrast: '#FFFFFF',

  // Surface (almost-black with blue undertone)
  bg: '#030814',
  bgGradient: ['#030814', '#06122B', '#0A1F47'] as const,
  bgGradientEnd: '#0A1F47',

  // Glass / cards (white at low alpha so blue bleeds through)
  card: 'rgba(255, 255, 255, 0.035)',
  cardElevated: 'rgba(255, 255, 255, 0.055)',
  cardBorder: 'rgba(255, 255, 255, 0.07)',
  cardBorderStrong: 'rgba(94, 200, 255, 0.18)',

  glass: 'rgba(255, 255, 255, 0.04)',
  glassBorder: 'rgba(94, 200, 255, 0.12)',
  glassHighlight: 'rgba(94, 200, 255, 0.22)',

  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.80)',
  textTertiary: 'rgba(255, 255, 255, 0.54)',
  textMuted: 'rgba(255, 255, 255, 0.38)',

  semantic: {
    healthy: '#3DA9FF',      // Health = blue (was green), reinforces brand
    attention: '#FFC20E',     // Yellow only for true attention/wins
    urgent: '#FF5E5B',
    info: '#5EC8FF',
  },

  health: {
    excellent: '#3DA9FF',
    good: '#5EC8FF',
    fair: '#FFC20E',
    poor: '#FF5E5B',
  },

  // Legacy alias kept to avoid breakage — purple → blue
  accentPurple: '#0073E6',
  accentBlue: '#3DA9FF',
  accentDeepNavy: '#06122B',

  pulse: '#3DA9FF',
  pulseDeep: '#06122B',

  line: 'rgba(255,255,255,0.06)',
  lineStrong: 'rgba(94,200,255,0.18)',
  shadow: 'rgba(0,0,0,0.55)',
  shadowBlue: 'rgba(0, 115, 230, 0.45)',

  paper: '#030814',
  paperSoft: '#06122B',
  ink: '#030814',
  inkSoft: '#06122B',
  inkMuted: 'rgba(255, 255, 255, 0.38)',
  surface: 'rgba(255, 255, 255, 0.04)',
  textOnDark: '#FFFFFF',
  primary: '#0073E6',          // Was yellow — now SYF blue
  accent: '#3DA9FF',
  teal: '#3DA9FF',
  coral: '#FF5E5B',
  gold: '#FFC20E',

  // Rank palette — keep distinct but pull purples toward blues
  rank: {
    starter: '#6B7280',
    stable: '#8FA6BD',
    reliable: '#5EC8FF',
    trusted: '#8FD4FF',
    prime: '#FFD78A',
    elite: '#FFE4B5',
    bronze: '#CD7F32',
    silver: '#C0C0C0',
    gold: '#FFC20E',
    platinum: '#E5E4E2',
    diamond: '#5EC8FF',
    pulseelite: '#0073E6',
  },
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  xxl: 36,
  pill: 999,
} as const;

const systemFont = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
})!;

export const typography = {
  display: { fontFamily: systemFont, fontSize: 48, fontWeight: '700' as const, letterSpacing: -1.6, lineHeight: 52 },
  title: { fontFamily: systemFont, fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.7, lineHeight: 34 },
  heading: { fontFamily: systemFont, fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.3, lineHeight: 26 },
  subheading: { fontFamily: systemFont, fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.2, lineHeight: 22 },
  body: { fontFamily: systemFont, fontSize: 15, fontWeight: '400' as const, lineHeight: 21 },
  bodyEmphasis: { fontFamily: systemFont, fontSize: 15, fontWeight: '600' as const, lineHeight: 21 },
  caption: { fontFamily: systemFont, fontSize: 13, fontWeight: '500' as const, letterSpacing: 0.1, lineHeight: 18 },
  micro: { fontFamily: systemFont, fontSize: 11, fontWeight: '600' as const, letterSpacing: 1.2, lineHeight: 14, textTransform: 'uppercase' as const },
  numericDisplay: { fontFamily: systemFont, fontSize: 56, fontWeight: '700' as const, letterSpacing: -2.2, lineHeight: 60 },
  numericLarge: { fontFamily: systemFont, fontSize: 36, fontWeight: '700' as const, letterSpacing: -1.2, lineHeight: 40 },
} as const;

export const shadow = {
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.42,
    shadowRadius: 36,
    elevation: 14,
  },
  blueGlow: {
    shadowColor: '#0073E6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 12,
  },
} as const;

export const motion = {
  spring: { damping: 18, stiffness: 180, mass: 1 },
  springBouncy: { damping: 12, stiffness: 220, mass: 1 },
  springGentle: { damping: 22, stiffness: 140, mass: 1 },
  durationFast: 180,
  durationBase: 320,
  durationSlow: 600,
} as const;

export type Theme = {
  colors: typeof colors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadow: typeof shadow;
  motion: typeof motion;
};

export const theme: Theme = { colors, spacing, radius, typography, shadow, motion };
