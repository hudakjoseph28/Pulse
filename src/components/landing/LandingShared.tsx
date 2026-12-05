import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import {
  landingColors,
  landingRadius,
  landingTypography,
} from '@/theme/landingTheme';

function CheckIcon({ color }: { color: string }) {
  return (
    <View style={[iconStyles.checkCircle, { borderColor: color }]}>
      <Text style={[iconStyles.checkMark, { color }]}>✓</Text>
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress?: () => void;
  style?: ViewStyle;
};

export function GoldButton({ label, onPress, style }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.goldBtn,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={styles.goldBtnText}>{label}</Text>
    </Pressable>
  );
}

export function OutlineButton({ label, onPress, style }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.outlineBtn,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={styles.outlineBtnText}>{label}</Text>
    </Pressable>
  );
}

export function CashBackBadge({ label, size = 'md' }: { label: string; size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'lg' ? 72 : size === 'md' ? 56 : 44;
  const fontSize = size === 'lg' ? 13 : size === 'md' ? 11 : 9;
  return (
    <View style={[styles.badge, { width: dim, height: dim, borderRadius: dim / 2 }]}>
      <Text style={[styles.badgeText, { fontSize }]}>{label}</Text>
    </View>
  );
}

export function CheckBullet({ text, dark }: { text: string; dark?: boolean }) {
  const color = dark ? landingColors.accentGold : landingColors.syfBlue;
  return (
    <View style={styles.bulletRow}>
      <CheckIcon color={color} />
      <Text style={[styles.bulletText, dark && styles.bulletTextDark]}>{text}</Text>
    </View>
  );
}

export function SectionHeading({
  title,
  subtitle,
  centered,
}: {
  title: string;
  subtitle?: string;
  centered?: boolean;
}) {
  return (
    <View style={[styles.sectionHeading, centered && styles.centered]}>
      <Text style={[landingTypography.sectionTitle, styles.headingText, centered && styles.centeredText]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[landingTypography.body, styles.subtitleText, centered && styles.centeredText]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  goldBtn: {
    backgroundColor: landingColors.accentGold,
    borderRadius: landingRadius.button,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldBtnText: {
    ...landingTypography.nav,
    color: landingColors.textPrimary,
    fontSize: 12,
    letterSpacing: 1.4,
  },
  outlineBtn: {
    borderRadius: landingRadius.button,
    borderWidth: 1.5,
    borderColor: landingColors.textPrimary,
    paddingVertical: 14,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: landingColors.background,
  },
  outlineBtnText: {
    ...landingTypography.nav,
    color: landingColors.textPrimary,
    fontSize: 12,
    letterSpacing: 1.2,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  badge: {
    backgroundColor: landingColors.accentGold,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: landingColors.badgeGoldLight,
  },
  badgeText: {
    ...landingTypography.nav,
    color: landingColors.textPrimary,
    textAlign: 'center',
    lineHeight: 14,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletText: {
    ...landingTypography.bodySm,
    color: landingColors.textSecondary,
    flex: 1,
  },
  bulletTextDark: {
    color: 'rgba(255,255,255,0.82)',
  },
  sectionHeading: {
    gap: 12,
    marginBottom: 28,
  },
  centered: {
    alignItems: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
  headingText: {
    color: landingColors.textPrimary,
  },
  subtitleText: {
    color: landingColors.textSecondary,
  },
});

const iconStyles = StyleSheet.create({
  checkCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkMark: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 12,
  },
});
