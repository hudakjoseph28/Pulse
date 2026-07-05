import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/theme';
import { useStore } from '@/state/store';
import {
  RANK_ORDER,
  rankBenefits,
  rankCashbackPct,
  rankColor,
  rankEmoji,
  rankIndex,
  rankPartnerPerks,
} from '@/state/rank';
import type { AppStackParamList } from '@/navigation/types';
import type { RankLevel } from '@/state/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;

function RankLadderCard({
  level,
  index,
  currentRank,
}: {
  level: RankLevel;
  index: number;
  currentRank: RankLevel;
}) {
  const color = rankColor(level);
  const currentIdx = rankIndex(currentRank);
  const isCurrent = level === currentRank;
  const isPast = index < currentIdx;
  const isFuture = index > currentIdx;

  return (
    <Animated.View
      entering={FadeInDown.delay(40 + index * 50).duration(340)}
      style={[
        styles.card,
        isCurrent && { borderColor: color, backgroundColor: `${color}10` },
        isFuture && styles.cardFuture,
      ]}
    >
      <View style={styles.cardHead}>
        <Text style={styles.emoji}>{rankEmoji[level]}</Text>
        <View style={styles.cardTitles}>
          <Text style={[styles.rankName, { color: isFuture ? colors.textTertiary : color }]}>
            {level}
          </Text>
          <Text style={styles.cashback}>{rankCashbackPct[level]}% Partner Cashback</Text>
        </View>
        {isCurrent && (
          <View style={[styles.currentPill, { borderColor: color }]}>
            <Text style={[styles.currentPillText, { color }]}>Current</Text>
          </View>
        )}
        {isPast && <Text style={styles.completed}>✓</Text>}
      </View>

      {rankBenefits[level].map((b) => (
        <Text key={b} style={[styles.benefit, isFuture && styles.benefitFuture]}>
          · {b}
        </Text>
      ))}

      <View style={styles.perkBlock}>
        {rankPartnerPerks[level].slice(0, 3).map((p) => (
          <Text key={p} style={[styles.perk, isFuture && styles.benefitFuture]}>
            {p}
          </Text>
        ))}
      </View>
    </Animated.View>
  );
}

export function RankLadderScreen() {
  const navigation = useNavigation<Nav>();
  const currentRank = useStore((s) => s.currentRank);

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title="Rank Ladder" kicker="PROGRESSION" />

      <Text style={styles.intro}>
        Climb by paying on time, keeping utilization low, and building streaks. Each rank unlocks
        better partner rewards.
      </Text>

      {RANK_ORDER.map((level, i) => (
        <RankLadderCard key={level} level={level} index={i} currentRank={currentRank} />
      ))}

      <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backBtnText}>Back to Rank</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    marginTop: -spacing.xs,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: 6,
  },
  cardFuture: {
    opacity: 0.65,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 4,
  },
  emoji: {
    fontSize: 28,
  },
  cardTitles: {
    flex: 1,
    gap: 2,
  },
  rankName: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  cashback: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  currentPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  currentPillText: {
    ...typography.micro,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  completed: {
    fontSize: 18,
    color: colors.semantic.healthy,
    fontWeight: '700',
  },
  benefit: {
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 14,
  },
  benefitFuture: {
    color: colors.textTertiary,
  },
  perkBlock: {
    marginTop: 4,
    gap: 2,
  },
  perk: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  backBtn: {
    alignSelf: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    paddingVertical: 10,
  },
  backBtnText: {
    ...typography.caption,
    color: colors.syfBlueElectric,
    fontWeight: '600',
  },
});
