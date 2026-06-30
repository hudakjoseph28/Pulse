import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';
import type { RankLevel } from '@/state/types';

type Props = {
  level: RankLevel;
  progress: number; // 0–1
  daysAtRank: number;
};

export function RankBadge({ level, progress, daysAtRank }: Props) {
  const color = colors.rank[level.toLowerCase().replace(' ', '') as keyof typeof colors.rank] || colors.syfYellow;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={styles.level}>{level}</Text>
        <Text style={styles.days}>{daysAtRank}d</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  level: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
    flex: 1,
  },
  days: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  track: {
    height: 4,
    backgroundColor: colors.line,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
});
