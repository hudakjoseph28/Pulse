import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LumenButton } from '@/components/LumenButton';
import { colors, radius, spacing, typography } from '@/theme';
import { formatRelativeTime } from '@/lib/format';
import { useStore } from '@/state/store';
import { rankColor } from '@/state/rank';
import type { AppStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;

export function RewardsScreen() {
  const navigation = useNavigation<Nav>();
  const pulsePoints = useStore((s) => s.pulsePoints);
  const rewardMultiplier = useStore((s) => s.rewardMultiplier);
  const currentRank = useStore((s) => s.currentRank);
  const onTimeStreakMonths = useStore((s) => s.onTimeStreakMonths);
  const noInterestStreakMonths = useStore((s) => s.noInterestStreakMonths);
  const partnerBoosts = useStore((s) => s.partnerBoosts);
  const pointsHistory = useStore((s) => s.pointsHistory);
  const redemption = useStore((s) => s.redemptionTarget);

  const redeemPct = Math.min(100, Math.round((pulsePoints / redemption.requiredPoints) * 100));
  const pointsToGo = Math.max(0, redemption.requiredPoints - pulsePoints);
  // ~100 points = $1 in partner value.
  const estValue = (pulsePoints / 100).toFixed(2);

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title="Rewards" kicker="BEHAVIOR-BACKED" />

      {/* Points hero */}
      <Animated.View entering={FadeInDown.delay(40).duration(320)} style={styles.hero}>
        <Text style={styles.points}>{pulsePoints.toLocaleString()}</Text>
        <Text style={styles.pointsLabel}>PULSE POINTS · ≈ ${estValue} IN PARTNER VALUE</Text>
        <View style={styles.multPill}>
          <Text style={styles.multText}>{currentRank} Rank · {rewardMultiplier.toFixed(1)}x reward power</Text>
        </View>
        <LumenButton
          surface="rewards"
          label={`Why is my multiplier ${rewardMultiplier.toFixed(1)}x?`}
          style={{ marginTop: spacing.sm }}
        />
      </Animated.View>

      {/* Redemption progress */}
      <Animated.View entering={FadeInDown.delay(80).duration(320)} style={styles.redeemCard}>
        <View style={styles.redeemHead}>
          <Text style={styles.kicker}>NEXT UNLOCK</Text>
          <Text style={styles.redeemPts}>
            {pulsePoints.toLocaleString()} / {redemption.requiredPoints.toLocaleString()}
          </Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${redeemPct}%` }]} />
        </View>
        <Text style={styles.redeemText}>
          {pointsToGo > 0
            ? `${pointsToGo.toLocaleString()} points until ${redemption.label}.`
            : `You can redeem ${redemption.label} now.`}
        </Text>
      </Animated.View>

      {/* How points work — honest model */}
      <Animated.View entering={FadeInDown.delay(120).duration(320)} style={styles.whyCard}>
        <Text style={styles.whyText}>
          You earn 1 point per $1, boosted to {rewardMultiplier.toFixed(1)}x by your Gold Rank.
          About 100 points equals $1 in partner value — so steady student spending turns into roughly
          $16–$30 a month toward real rewards.
        </Text>
        <Text style={styles.whyMeta}>
          {onTimeStreakMonths}-month on-time streak · {noInterestStreakMonths}-month no-interest streak
        </Text>
      </Animated.View>

      {/* Partner boosts — tappable */}
      <Animated.View entering={FadeInDown.delay(160).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>SYNCHRONY PARTNER BOOSTS</Text>
        <Text style={styles.partnerMicrocopy}>
          Gold Rank unlocks stronger value across Synchrony partner brands.
        </Text>
        <View style={{ marginTop: spacing.xs }}>
          {partnerBoosts.map((b, i) => {
            const locked = b.requiredPoints > 0 && pulsePoints < b.requiredPoints;
            return (
              <View key={b.id}>
                {i > 0 && <View style={styles.divider} />}
                <Pressable
                  style={styles.boostRow}
                  onPress={() => navigation.navigate('PartnerDetail', { partnerId: b.id })}
                >
                  <View style={{ flex: 1 }}>
                    <View style={styles.boostBrandRow}>
                      <Text style={styles.boostBrand}>{b.brand}</Text>
                      {b.isDemoMerchant ? (
                        <Text style={styles.demoTag}>EXAMPLE</Text>
                      ) : b.limited ? (
                        <Text style={styles.limitedTag}>LIMITED</Text>
                      ) : null}
                    </View>
                    <Text style={styles.boostOffer}>{b.offer}</Text>
                    <Text style={[styles.boostReq, { color: rankColor(b.rankRequirement) }]}>
                      {b.rankRequirement} Rank
                      {b.requiredPoints > 0 ? ` · ${b.requiredPoints.toLocaleString()} pts` : ''}
                    </Text>
                  </View>
                  <Text style={styles.boostChevron}>
                    {b.isDemoMerchant ? 'ℹ' : locked ? '🔒' : '›'}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      </Animated.View>

      {/* Points history */}
      <Animated.View entering={FadeInDown.delay(200).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>RECENT POINTS</Text>
        <View style={{ marginTop: spacing.xs }}>
          {pointsHistory.slice(0, 6).map((p, i) => (
            <View key={p.id}>
              {i > 0 && <View style={styles.divider} />}
              <View style={styles.histRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.histLabel}>{p.label}</Text>
                  <Text style={styles.histWhen}>{formatRelativeTime(p.occurredAt)}</Text>
                </View>
                <Text style={styles.histPoints}>+{p.points}</Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: spacing.md, gap: 4 },
  points: {
    fontSize: 52,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -2,
    lineHeight: 56,
    fontVariant: ['tabular-nums'],
  },
  pointsLabel: { ...typography.micro, color: colors.textTertiary },
  multPill: {
    marginTop: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 14, 0.4)',
    backgroundColor: 'rgba(255, 194, 14, 0.1)',
  },
  multText: { ...typography.caption, color: colors.syfYellow, fontWeight: '700' },

  redeemCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 14, 0.3)',
    backgroundColor: 'rgba(255, 194, 14, 0.06)',
    padding: spacing.md,
    gap: 8,
  },
  redeemHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  redeemPts: { ...typography.bodyEmphasis, color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  track: { height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.syfYellow },
  redeemText: { ...typography.caption, color: colors.textSecondary },

  whyCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
    gap: 8,
    marginTop: spacing.sm,
  },
  whyText: { ...typography.body, color: colors.textPrimary, lineHeight: 22 },
  whyMeta: { ...typography.caption, color: colors.textTertiary },

  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  kicker: { ...typography.micro, color: colors.textTertiary },
  partnerMicrocopy: { ...typography.caption, color: colors.textSecondary, marginTop: 4 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  boostRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: spacing.sm },
  boostBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  boostBrand: { ...typography.bodyEmphasis, color: colors.textPrimary },
  demoTag: {
    ...typography.micro,
    color: colors.textTertiary,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.xs,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  limitedTag: {
    ...typography.micro,
    color: colors.syfYellow,
    borderWidth: 1,
    borderColor: 'rgba(255,194,14,0.4)',
    borderRadius: radius.xs,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  boostOffer: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  boostReq: { ...typography.micro, marginTop: 3 },
  boostChevron: { ...typography.heading, color: colors.textTertiary },

  histRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, gap: spacing.sm },
  histLabel: { ...typography.body, color: colors.textPrimary },
  histWhen: { ...typography.caption, color: colors.textTertiary, marginTop: 1 },
  histPoints: { ...typography.bodyEmphasis, color: colors.semantic.healthy, fontVariant: ['tabular-nums'] },
});
