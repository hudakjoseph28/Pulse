import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';
import type { Achievement } from '@/state/types';

type Props = {
  achievement: Achievement;
  size?: 'sm' | 'md';
};

export function MilestoneBadge({ achievement, size = 'md' }: Props) {
  const unlocked = achievement.unlockedAt !== null;
  const compact = size === 'sm';
  return (
    <View
      style={[
        styles.card,
        compact && styles.cardCompact,
        unlocked ? styles.unlocked : styles.locked,
      ]}
    >
      <View style={[styles.disc, unlocked ? styles.discUnlocked : styles.discLocked]}>
        <Text style={[styles.discGlyph, !unlocked && styles.discGlyphLocked]}>
          {unlocked ? '\u2728' : '\u25CB'}
        </Text>
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, !unlocked && styles.titleLocked]}>{achievement.title}</Text>
        <Text style={styles.description}>{achievement.description}</Text>
      </View>
      <Text style={[styles.xp, !unlocked && styles.xpLocked]}>+{achievement.xpReward} XP</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardCompact: {
    paddingVertical: spacing.sm,
  },
  unlocked: {
    borderColor: colors.teal,
    backgroundColor: 'rgba(45, 212, 191, 0.06)',
  },
  locked: {
    opacity: 0.78,
  },
  disc: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discUnlocked: {
    backgroundColor: colors.teal,
  },
  discLocked: {
    backgroundColor: colors.paperSoft,
    borderWidth: 1,
    borderColor: colors.line,
  },
  discGlyph: {
    fontSize: 18,
    color: colors.surface,
  },
  discGlyphLocked: {
    color: colors.textTertiary,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
  titleLocked: {
    color: colors.textSecondary,
  },
  description: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  xp: {
    ...typography.caption,
    color: colors.pulse,
    fontWeight: '700',
  },
  xpLocked: {
    color: colors.textTertiary,
  },
});
