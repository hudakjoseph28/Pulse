import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { CircularProgress } from '@/components/CircularProgress';
import { DonutChart, type DonutSlice } from '@/components/DonutChart';
import { TrendLine } from '@/components/TrendLine';
import { colors, radius, spacing, typography } from '@/theme';
import { formatCurrency } from '@/lib/format';
import { useStore } from '@/state/store';

const SLICE_COLORS = [
  colors.semantic.info,
  colors.syfBlue,
  colors.semantic.healthy,
  colors.syfYellow,
  colors.syfBlueGlow,
  colors.textTertiary,
];

export function PulseInsightsScreen() {
  const creditScore = useStore((s) => s.creditScore);
  const creditHealth = useStore((s) => s.creditHealth);
  const utilPct = useStore((s) => s.utilizationPct());
  const spending = useStore((s) => s.spending);
  const rewardMultiplier = useStore((s) => s.rewardMultiplier);
  const currentRank = useStore((s) => s.currentRank);
  const interestAvoidedThisCycle = useStore((s) => s.interestAvoidedThisCycle);
  const noInterestStreakMonths = useStore((s) => s.noInterestStreakMonths);
  const apartmentReadyProgress = useStore((s) => s.apartmentReadyProgress);
  const weeklySpendTrend = useStore((s) => s.weeklySpendTrend);
  const onTimeStreakMonths = useStore((s) => s.onTimeStreakMonths);
  const statementCloseLabel = useStore((s) => s.statementCloseLabel);
  const pulseStatus = useStore((s) => s.pulseStatus);
  const available = useStore((s) => s.available());

  const scoreFraction = Math.max(0, Math.min(1, (creditScore - 300) / (850 - 300)));
  // Predictive utilization at statement close (not a duplicate ring).
  const projectedUtil = Math.min(95, utilPct + 7);

  const slices: DonutSlice[] = spending.map((s, i) => ({
    label: s.label,
    pct: s.pct,
    color: SLICE_COLORS[i % SLICE_COLORS.length],
  }));
  const topCategory = spending.reduce((a, b) => (b.pct > a.pct ? b : a), spending[0]);

  const apartmentPct = Math.round(apartmentReadyProgress * 100);
  const apartmentFactors = [
    { label: 'Credit score', value: `${creditScore}`, good: creditScore >= 680 },
    { label: 'On-time payments', value: `${onTimeStreakMonths} months`, good: onTimeStreakMonths >= 6 },
    { label: 'Utilization control', value: `${utilPct}% now`, good: utilPct < 30 },
    { label: 'No-interest behavior', value: `${noInterestStreakMonths} months`, good: noInterestStreakMonths >= 3 },
    { label: 'Available credit', value: formatCurrency(available), good: available > 0 },
  ];

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title="Pulse Insights" kicker="WHAT'S WORKING, WHAT'S NOT" />

      {/* Credit score ring + forecast */}
      <Animated.View entering={FadeInDown.delay(40).duration(320)} style={styles.ringRow}>
        <View style={styles.ringCard}>
          <CircularProgress progress={scoreFraction} value={String(creditScore)} label="CREDIT SCORE" />
          <Text style={styles.ringNote}>Predicted {creditHealth.predictedScore} next close</Text>
        </View>
        <View style={styles.forecastCard}>
          <Text style={styles.kicker}>UTILIZATION FORECAST</Text>
          <Text style={styles.forecastBig}>{projectedUtil}%</Text>
          <Text style={styles.forecastNote}>
            Projected by {statementCloseLabel}, up from {utilPct}% today. Under 30% keeps your score trending up.
          </Text>
        </View>
      </Animated.View>

      {/* Spending mix donut */}
      <Animated.View entering={FadeInDown.delay(90).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>SPENDING MIX</Text>
        <View style={styles.donutRow}>
          <DonutChart slices={slices} centerValue={`${topCategory.pct}%`} centerLabel="TOP" />
          <View style={styles.legend}>
            {spending.map((s, i) => (
              <View key={s.category} style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: SLICE_COLORS[i % SLICE_COLORS.length] }]} />
                <Text style={styles.legendLabel}>{s.label}</Text>
                <Text style={styles.legendPct}>{s.pct}%</Text>
              </View>
            ))}
          </View>
        </View>
      </Animated.View>

      {/* Weekly spend trend */}
      <Animated.View entering={FadeInDown.delay(140).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>WEEKLY SPEND TREND</Text>
        <TrendLine data={weeklySpendTrend} width={296} height={84} />
        <Text style={styles.trendNote}>
          Last 6 weeks. This week is {weeklySpendTrend[weeklySpendTrend.length - 1] >= weeklySpendTrend[weeklySpendTrend.length - 2] ? 'up' : 'down'} from last week.
        </Text>
      </Animated.View>

      {/* Interest avoided + reward power */}
      <Animated.View entering={FadeInDown.delay(190).duration(320)} style={styles.dualRow}>
        <View style={styles.dualCard}>
          <Text style={styles.kicker}>INTEREST AVOIDED</Text>
          <Text style={styles.bigNumber}>{formatCurrency(interestAvoidedThisCycle)}</Text>
          <Text style={styles.dualNote}>Saved by paying before statement close</Text>
        </View>
        <View style={styles.dualCard}>
          <Text style={styles.kicker}>REWARD POWER</Text>
          <Text style={styles.bigNumber}>{rewardMultiplier.toFixed(1)}x</Text>
          <Text style={styles.dualNote}>From {currentRank} Rank + active streaks</Text>
        </View>
      </Animated.View>

      {/* Apartment Ready goal — real habit inputs */}
      <Animated.View entering={FadeInDown.delay(240).duration(320)} style={styles.goalCard}>
        <View style={styles.goalHead}>
          <Text style={styles.kicker}>APARTMENT READY</Text>
          <Text style={styles.goalPct}>{apartmentPct}%</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${apartmentPct}%`, backgroundColor: colors.syfYellow }]} />
        </View>
        <View style={styles.factorList}>
          {apartmentFactors.map((f) => (
            <View key={f.label} style={styles.factorRow}>
              <View style={[styles.factorDot, { backgroundColor: f.good ? colors.semantic.healthy : colors.syfYellow }]} />
              <Text style={styles.factorLabel}>{f.label}</Text>
              <Text style={styles.factorValue}>{f.value}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.goalNote}>
          Based on habits that typically support future rental applications. Not a guarantee of approval.
        </Text>
      </Animated.View>

      {/* What changed + do next */}
      <Animated.View entering={FadeInDown.delay(290).duration(320)} style={styles.card}>
        <Text style={styles.kicker}>WHAT CHANGED THIS WEEK</Text>
        <Text style={styles.changeText}>
          {pulseStatus === 'Strong'
            ? 'Utilization stayed low and no risky spend crossed your pace — your predicted score ticked up.'
            : 'Spending edged above pace this week, which nudged your Pulse. A small payment resets it.'}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(330).duration(320)} style={styles.actionCard}>
        <View style={styles.actionDot} />
        <Text style={styles.actionText}>
          Do next: keep utilization under 10% through {statementCloseLabel} to lock in your predicted score gain.
        </Text>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  ringRow: { flexDirection: 'row', gap: spacing.sm },
  ringCard: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    paddingVertical: spacing.md,
    gap: 8,
  },
  ringNote: { ...typography.caption, color: colors.textTertiary, textAlign: 'center', paddingHorizontal: 6 },
  forecastCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    justifyContent: 'center',
    gap: 4,
  },
  forecastBig: { ...typography.numericLarge, fontSize: 34, lineHeight: 38, color: colors.textPrimary },
  forecastNote: { ...typography.caption, color: colors.textTertiary },

  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  kicker: { ...typography.micro, color: colors.textTertiary },

  donutRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  legend: { flex: 1, gap: 7 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { ...typography.caption, color: colors.textSecondary, flex: 1 },
  legendPct: { ...typography.caption, color: colors.textPrimary, fontWeight: '600', fontVariant: ['tabular-nums'] },

  trendNote: { ...typography.caption, color: colors.textTertiary, marginTop: spacing.xs },

  dualRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  dualCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    gap: 4,
  },
  bigNumber: { ...typography.numericLarge, fontSize: 30, lineHeight: 34, color: colors.textPrimary },
  dualNote: { ...typography.caption, color: colors.textTertiary },

  goalCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  goalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  goalPct: { ...typography.bodyEmphasis, color: colors.textPrimary },
  track: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.07)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  factorList: { gap: 8, marginTop: 4 },
  factorRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  factorDot: { width: 7, height: 7, borderRadius: 4 },
  factorLabel: { ...typography.caption, color: colors.textSecondary, flex: 1 },
  factorValue: { ...typography.caption, color: colors.textPrimary, fontWeight: '600' },
  goalNote: { ...typography.caption, color: colors.textTertiary, lineHeight: 18 },

  changeText: { ...typography.body, color: colors.textSecondary, marginTop: 6 },

  actionCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    borderRadius: radius.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.syfYellow,
    backgroundColor: 'rgba(255, 194, 14, 0.06)',
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  actionDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.syfYellow, marginTop: 6 },
  actionText: { ...typography.body, color: colors.textSecondary, flex: 1 },
});
