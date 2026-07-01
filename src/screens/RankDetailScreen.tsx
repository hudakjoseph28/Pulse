import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LumenButton } from '@/components/LumenButton';
import { RankEmblem } from '@/components/RankEmblem';
import { colors, radius, spacing, typography } from '@/theme';
import { formatCurrency } from '@/lib/format';
import { useStore } from '@/state/store';
import { nextRank, rankColor, rankMultiplier } from '@/state/rank';

function StreakChip({ label, active }: { label: string; active: boolean }) {
  return (
    <View style={[styles.chip, active ? styles.chipOn : styles.chipOff]}>
      <View style={[styles.chipDot, { backgroundColor: active ? colors.semantic.healthy : colors.textMuted }]} />
      <Text style={[styles.chipText, { color: active ? colors.textPrimary : colors.textTertiary }]}>{label}</Text>
    </View>
  );
}

export function RankDetailScreen() {
  const currentRank = useStore((s) => s.currentRank);
  const rankProgress = useStore((s) => s.rankProgress);
  const rewardMultiplier = useStore((s) => s.rewardMultiplier);
  const onTimeStreakMonths = useStore((s) => s.onTimeStreakMonths);
  const earlyPayStreakMonths = useStore((s) => s.earlyPayStreakMonths);
  const safeUtilizationStreakMonths = useStore((s) => s.safeUtilizationStreakMonths);
  const noInterestStreakMonths = useStore((s) => s.noInterestStreakMonths);
  const avgUtilizationPct = useStore((s) => s.avgUtilizationPct);
  const interestCarried = useStore((s) => s.interestCarried);
  const partnerBoosts = useStore((s) => s.partnerBoosts);

  const next = nextRank(currentRank);
  const nextMult = next ? rankMultiplier[next] : null;
  const color = rankColor(currentRank);

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title="Rank" kicker="IDENTITY" />

      {/* Emblem hero */}
      <Animated.View entering={FadeInDown.delay(40).duration(320)} style={styles.hero}>
        <RankEmblem level={currentRank} progress={rankProgress} size={104} />
        <Text style={[styles.rankName, { color }]}>{currentRank} Rank</Text>
        <Text style={styles.rankMult}>{rewardMultiplier.toFixed(1)}x reward power</Text>
        <LumenButton surface="rank" label={`Why am I ${currentRank}?`} style={{ marginTop: spacing.sm }} />
      </Animated.View>

      {/* Why you have this rank */}
      <Animated.View entering={FadeInDown.delay(90).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>WHY YOU HAVE THIS RANK</Text>
        <Text style={styles.bullet}>· {onTimeStreakMonths}-month on-time payment streak</Text>
        <Text style={styles.bullet}>· {avgUtilizationPct}% average utilization (safe zone)</Text>
        <Text style={styles.bullet}>· {formatCurrency(interestCarried)} interest carried this cycle</Text>
        <Text style={styles.bullet}>· {noInterestStreakMonths}-month No-Interest Streak</Text>
      </Animated.View>

      {/* Benefits */}
      <Animated.View entering={FadeInDown.delay(140).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>WHAT THIS RANK GIVES YOU</Text>
        <Text style={styles.bullet}>· {rewardMultiplier.toFixed(1)}x Pulse Points on every purchase</Text>
        <Text style={styles.bullet}>· Eligible for premium Partner Boosts</Text>
        <Text style={styles.bullet}>· Rank protection when you pay responsibly</Text>
      </Animated.View>

      {/* Active streaks */}
      <Animated.View entering={FadeInDown.delay(190).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>ACTIVE STREAKS</Text>
        <View style={styles.chipWrap}>
          <StreakChip label={`On-Time · ${onTimeStreakMonths}mo`} active />
          <StreakChip label={`Early Pay · ${earlyPayStreakMonths}mo`} active />
          <StreakChip label={`Safe Utilization · ${safeUtilizationStreakMonths}mo`} active />
          <StreakChip label={`No-Interest · ${noInterestStreakMonths}mo`} active />
        </View>
      </Animated.View>

      {/* Next rank */}
      {next && (
        <Animated.View entering={FadeInDown.delay(240).duration(320)} style={styles.nextCard}>
          <Text style={styles.kicker}>NEXT: {next.toUpperCase()} RANK</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(rankProgress * 100)}%`, backgroundColor: rankColor(next) }]} />
          </View>
          <Text style={styles.nextNeed}>Need: 2 more on-time payments + 1 more no-interest month</Text>
          <Text style={styles.nextMeta}>
            Estimated ~6 weeks · unlocks {nextMult?.toFixed(1)}x reward power
          </Text>
        </Animated.View>
      )}

      {/* Partner boosts unlocked */}
      <Animated.View entering={FadeInDown.delay(290).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>PARTNER BOOSTS UNLOCKED</Text>
        <View style={{ marginTop: spacing.xs }}>
          {partnerBoosts.map((b, i) => (
            <View key={b.id}>
              {i > 0 && <View style={styles.thinDivider} />}
              <View style={styles.boostRow}>
                <Text style={styles.boostBrand}>{b.brand}</Text>
                <Text style={styles.boostOffer}>{b.offer}</Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6, paddingVertical: spacing.sm },
  rankName: { ...typography.title, marginTop: spacing.xs },
  rankMult: { ...typography.bodyEmphasis, color: colors.textPrimary },

  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: 6,
  },
  kicker: { ...typography.micro, color: colors.textTertiary, marginBottom: 2 },
  bullet: { ...typography.body, color: colors.textSecondary },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipOn: { borderColor: 'rgba(61, 169, 255, 0.35)', backgroundColor: 'rgba(61, 169, 255, 0.08)' },
  chipOff: { borderColor: colors.cardBorder, backgroundColor: 'transparent' },
  chipDot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { ...typography.caption, fontWeight: '600' },

  nextCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: 8,
  },
  track: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  nextNeed: { ...typography.body, color: colors.textPrimary },
  nextMeta: { ...typography.caption, color: colors.textTertiary },

  thinDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  boostRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11 },
  boostBrand: { ...typography.bodyEmphasis, color: colors.textPrimary },
  boostOffer: { ...typography.caption, color: colors.textSecondary },
});
