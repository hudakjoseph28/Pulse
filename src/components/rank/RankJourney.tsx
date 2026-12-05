import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';
import { RANK_ORDER, rankColor, rankEmoji, rankIndex } from '@/state/rank';
import type { RankLevel } from '@/state/types';

type Props = {
  currentRank: RankLevel;
};

export function RankJourney({ currentRank }: Props) {
  const currentIdx = rankIndex(currentRank);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {RANK_ORDER.map((level, i) => {
        const isCurrent = level === currentRank;
        const isPast = i < currentIdx;
        const isFuture = i > currentIdx;
        const color = rankColor(level);

        return (
          <View key={level} style={styles.stepWrap}>
            {i > 0 && (
              <View
                style={[
                  styles.connector,
                  isPast || isCurrent ? { backgroundColor: color } : styles.connectorFuture,
                ]}
              />
            )}
            <View
              style={[
                styles.node,
                isCurrent && { borderColor: color, backgroundColor: `${color}18`, shadowColor: color },
                isPast && styles.nodePast,
                isFuture && styles.nodeFuture,
              ]}
            >
              <Text style={styles.emoji}>{rankEmoji[level]}</Text>
              <Text
                style={[
                  styles.label,
                  isCurrent && { color, fontWeight: '700' },
                  isFuture && styles.labelFuture,
                ]}
                numberOfLines={1}
              >
                {level}
              </Text>
              {isCurrent && <View style={[styles.currentDot, { backgroundColor: color }]} />}
              {isPast && <Text style={styles.check}>✓</Text>}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    gap: 0,
  },
  stepWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connector: {
    width: 20,
    height: 2,
    borderRadius: 1,
    opacity: 0.6,
  },
  connectorFuture: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  node: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    minWidth: 68,
    gap: 2,
  },
  nodePast: {
    opacity: 0.55,
  },
  nodeFuture: {
    opacity: 0.4,
  },
  emoji: {
    fontSize: 16,
    lineHeight: 18,
  },
  label: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    fontSize: 11,
  },
  labelFuture: {
    color: colors.textTertiary,
  },
  currentDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 2,
  },
  check: {
    fontSize: 10,
    color: colors.semantic.healthy,
    fontWeight: '700',
    marginTop: 1,
  },
});
