import { Platform, StyleSheet, type DimensionValue } from 'react-native';

/** iMessage-inspired palette (iOS light mode) */
export const imessage = {
  screenBg: '#000000',
  chatBg: '#ECEFF4',
  headerBg: '#F7F8FA',
  headerBorder: 'rgba(0, 14, 47, 0.1)',
  inputBarBg: '#F9F9F9',
  inputBarBorder: 'rgba(60, 60, 67, 0.18)',
  inputFieldBg: '#FFFFFF',
  inputFieldBorder: 'rgba(60, 60, 67, 0.22)',
  outgoingBubble: '#007AFF',
  incomingBubble: '#E9E9EB',
  outgoingText: '#FFFFFF',
  incomingText: '#000000',
  timestamp: 'rgba(60, 60, 67, 0.6)',
  headerTitle: '#000000',
  headerAction: '#007AFF',
  linkBlue: '#007AFF',
  linkCardBg: '#FFFFFF',
  linkCardBorder: 'rgba(60, 60, 67, 0.16)',
  linkPreviewDark: '#06122B',
  linkUrl: 'rgba(60, 60, 67, 0.6)',
  placeholder: 'rgba(60, 60, 67, 0.3)',
  statusBar: 'dark-content' as const,
  syfBlue: '#0073E6',
  syfYellow: '#FFC20E',
  uconnBlue: '#000E2F',
  uconnNavyLight: '#1A3A6B',
  uconnWhite: '#FFFFFF',
  groupSubtitle: 'rgba(0, 14, 47, 0.55)',
  senderLabel: 'rgba(0, 14, 47, 0.62)',
};

export const motion = {
  incomingEnterMs: 220,
  incomingScaleFrom: 0.98,
  incomingTranslateY: 6,
  outgoingSendMs: 270,
  outgoingScaleFrom: 0.96,
  outgoingTranslateY: 12,
  outgoingTranslateX: 8,
  linkEnterMs: 200,
  linkPulseScale: 1.012,
  linkPulseMs: 750,
};

export const layout = {
  bubbleMaxWidth: '78%' as DimensionValue,
  bubbleRadius: 18,
  bubbleTailRadius: 4,
  headerHeight: 88,
  inputBarHeight: 52,
  avatarSize: 36,
  linkIconSize: 48,
  linkCardMaxWidth: '90%' as DimensionValue,
  linkHeroHeight: 148,
};

const systemFont = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
})!;

export const fonts = {
  message: {
    fontFamily: systemFont,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.41,
  },
  headerName: {
    fontFamily: systemFont,
    fontSize: 16,
    fontWeight: '600' as const,
    letterSpacing: -0.32,
  },
  headerSubtitle: {
    fontFamily: systemFont,
    fontSize: 11,
    fontWeight: '400' as const,
    letterSpacing: -0.05,
  },
  senderName: {
    fontFamily: systemFont,
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: -0.04,
  },
  headerBack: {
    fontFamily: systemFont,
    fontSize: 17,
    fontWeight: '400' as const,
    letterSpacing: -0.41,
  },
  timestamp: {
    fontFamily: systemFont,
    fontSize: 12,
    fontWeight: '600' as const,
    letterSpacing: -0.08,
  },
  linkTitle: {
    fontFamily: systemFont,
    fontSize: 15,
    fontWeight: '600' as const,
    letterSpacing: -0.24,
    lineHeight: 19,
  },
  linkSubtitle: {
    fontFamily: systemFont,
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 18,
    letterSpacing: -0.08,
  },
  linkUrl: {
    fontFamily: systemFont,
    fontSize: 12,
    fontWeight: '400' as const,
    letterSpacing: -0.06,
  },
  linkButton: {
    fontFamily: systemFont,
    fontSize: 15,
    fontWeight: '400' as const,
    letterSpacing: -0.24,
  },
  inputPlaceholder: {
    fontFamily: systemFont,
    fontSize: 17,
    letterSpacing: -0.41,
  },
  inputDraft: {
    fontFamily: systemFont,
    fontSize: 17,
    letterSpacing: -0.41,
    lineHeight: 22,
    color: '#000000',
  },
  overlayTitle: {
    fontFamily: systemFont,
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: -0.41,
  },
  devControl: {
    fontFamily: systemFont,
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.2,
  },
};

export const sharedStyles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
