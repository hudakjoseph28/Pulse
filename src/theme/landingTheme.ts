import { Platform } from 'react-native';
import { colors as appColors } from '@/theme';

export const landingColors = {
  background: '#FFFFFF',
  textPrimary: '#2F3340',
  textSecondary: '#5F6470',
  accentGold: '#F7C948',
  accentGoldDark: '#F5C542',
  badgeGoldLight: '#E8D28A',
  cardGray: '#B8B8B8',
  borderGray: '#E5E7EB',
  highlightBlue: '#D8EAF7',
  footerDark: '#2B2F38',
  heroWash: '#EEF4FA',
  sectionMuted: '#F8F9FB',
  syfBlue: appColors.syfBlue,
  syfYellow: appColors.syfYellow,
  syfNavy: appColors.syfNavy,
} as const;

const fontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif-medium',
  default: 'System',
});

export const landingTypography = {
  nav: {
    fontFamily,
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 1.2,
    textTransform: 'uppercase' as const,
  },
  hero: {
    fontFamily,
    fontSize: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  sectionTitle: {
    fontFamily,
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  cardTitle: {
    fontFamily,
    fontSize: 20,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
    lineHeight: 26,
  },
  body: {
    fontFamily,
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodySm: {
    fontFamily,
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  label: {
    fontFamily,
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
  },
  result: {
    fontFamily,
    fontSize: 42,
    fontWeight: '700' as const,
    letterSpacing: -1.2,
    lineHeight: 48,
  },
} as const;

export const landingSpacing = {
  sectionY: 32,
  sectionYWide: 64,
  cardGap: 24,
  contentX: 20,
  contentXWide: 40,
} as const;

export const landingRadius = {
  card: 20,
  button: 999,
  image: 16,
} as const;

export const landingShadow = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
  header: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
} as const;

export const LANDING_BREAKPOINT = 768;
