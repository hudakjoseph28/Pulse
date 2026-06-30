import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, radius, spacing, typography } from '@/theme';
import { useStore } from '@/state/store';
import { formatRelativeTime } from '@/lib/format';
import { computeRank } from '@/state/rank';
import type { Habit, HabitStatus, ScoreMovement, SpendingSlice } from '@/state/types';

function statusColor(s: HabitStatus) {
  switch (s) {
    case 'excellent':
      return colors.semantic.healthy;
    case 'good':
      return colors.semantic.healthy;
    case 'watch':
      return colors.semantic.attention;
    case 'urgent':
      return colors.semantic.urgent;
  }
}

function statusLabel(s: HabitStatus) {
  switch (s) {
    case 'excellent':
      return 'Excellent';
    case 'good':
      return 'Good';
    case 'watch':
      return 'Watch this';
    case 'urgent':
      return 'Needs attention';
  }
}

function MetricCard({
  label,
  value,
  sub,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'neutral' | 'good' | 'attention';
}) {
  const accent =
    tone === 'good'
      ? colors.semantic.healthy
      : tone === 'attention'
      ? colors.semantic.attention
      : colors.textPrimary;
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricKicker}>{label}</Text>
      <Text style={[styles.metricValue, { color: accent }]}>{value}</Text>
      {sub && <Text style={styles.metricSub}>{sub}</Text>}
    </View>
  );
}

function MovementRow({ m }: { m: ScoreMovement }) {
  const isPositive = m.delta > 0;
  const isNeutral = m.delta === 0;
  const arrow = isPositive ? '▲' : isNeutral ? '·' : '▼';
  const color = isPositive
    ? colors.semantic.healthy
    : isNeutral
    ? colors.textTertiary
    : colors.semantic.urgent;
  return (
    <View style={styles.movementRow}>
      <Text style={[styles.movementArrow, { color }]}>{arrow}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.movementLabel}>{m.label}</Text>
        <Text style={styles.movementWhen}>{formatRelativeTime(m.occurredAt)}</Text>
      </View>
      <Text style={[styles.movementDelta, { color }]}>
        {isNeutral ? '—' : isPositive ? `+${m.delta}` : `${m.delta}`}
      </Text>
    </View>
  );
}

const sliceColor = (i: number) =>
  [
    colors.semantic.info,
    colors.accentPurple,
    colors.semantic.healthy,
    colors.semantic.attention,
    colors.accentBlue,
    colors.textTertiary,
  ][i % 6];

function SpendingBar({ slice, index }: { slice: SpendingSlice; index: number }) {
  return (
    <View style={styles.spendRow}>
      <View style={styles.spendLabelRow}>
        <View style={[styles.spendDot, { backgroundColor: sliceColor(index) }]} />
        <Text style={styles.spendLabel}>{slice.label}</Text>
        <Text style={styles.spendPct}>{slice.pct}%</Text>
      </View>
      <View style={styles.spendTrack}>
        <View
          style={[
            styles.spendFill,
            { width: `${slice.pct}%`, backgroundColor: sliceColor(index) },
          ]}
        />
      </View>
    </View>
  );
}

function HabitRow({ habit }: { habit: Habit }) {
  const color = statusColor(habit.status);
  return (
    <View style={styles.habitRow}>
      <View style={[styles.habitDot, { backgroundColor: color }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.habitLabel}>{habit.label}</Text>
        <Text style={styles.habitNote}>{habit.note}</Text>
      </View>
      <Text style={[styles.habitStatus, { color }]}>{statusLabel(habit.status)}</Text>
    </View>
  );
}

export function GrowScreen() {
  const creditHealth = useStore((s) => s.creditHealth);
  const spending = useStore((s) => s.spending);
  const habits = useStore((s) => s.habits);
  const payments = useStore((s) => s.payments);
  const currentRank = useStore((s) => s.currentRank);
  const { daysAtRank } = computeRank(payments);

  return (
    <ScreenContainer>
      {/* Header */}
      <Animated.View entering={FadeInDown.duration(300)} style={styles.header}>
        <Text style={styles.kicker}>GROW</Text>
        <Text style={styles.title}>Credit Health</Text>
      </Animated.View>

      {/* Score prediction hero */}
      <Animated.View entering={FadeInDown.delay(60).duration(360)} style={styles.heroCard}>
        <Text style={styles.heroKicker}>CREDIT SCORE PREDICTION</Text>
        <View style={styles.heroRow}>
          <Text style={styles.heroScore}>{creditHealth.score}</Text>
          <View style={styles.heroDelta}>
            <Text style={styles.heroArrow}>▲</Text>
            <Text style={styles.heroDeltaText}>
              +{creditHealth.predictedScore - creditHealth.score}
            </Text>
          </View>
        </View>
        <Text style={styles.heroReason}>{creditHealth.predictionReason}</Text>
      </Animated.View>

      {/* Metric grid */}
      <Animated.View entering={FadeInDown.delay(120).duration(360)} style={styles.metricGrid}>
        <MetricCard
          label="Utilization"
          value={`${creditHealth.utilizationPct}%`}
          sub="Excellent"
          tone="good"
        />
        <MetricCard
          label="Payment History"
          value={`${creditHealth.paymentHistoryPct}%`}
          sub="Perfect"
          tone="good"
        />
        <MetricCard
          label="Age of Credit"
          value={`${creditHealth.ageMonths} mo`}
          sub="Building"
        />
        <MetricCard
          label="Hard Inquiries"
          value={String(creditHealth.hardInquiries)}
          sub="Low impact"
        />
      </Animated.View>

      {/* Why your score moved */}
      <Animated.View entering={FadeInDown.delay(180).duration(360)} style={styles.sectionCard}>
        <Text style={styles.sectionKicker}>WHY YOUR SCORE MOVED</Text>
        <View style={{ gap: 2, marginTop: spacing.xs }}>
          {creditHealth.movements.map((m, i) => (
            <View key={m.id}>
              {i > 0 && <View style={styles.thinDivider} />}
              <MovementRow m={m} />
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Spending breakdown */}
      <Animated.View entering={FadeInDown.delay(240).duration(360)} style={styles.sectionCard}>
        <Text style={styles.sectionKicker}>SPENDING BREAKDOWN</Text>
        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          {spending.map((s, i) => (
            <SpendingBar key={s.category} slice={s} index={i} />
          ))}
        </View>
      </Animated.View>

      {/* Habits */}
      <Animated.View entering={FadeInDown.delay(300).duration(360)} style={styles.sectionCard}>
        <Text style={styles.sectionKicker}>HABITS</Text>
        <View style={{ marginTop: spacing.xs }}>
          {habits.map((h, i) => (
            <View key={h.id}>
              {i > 0 && <View style={styles.thinDivider} />}
              <HabitRow habit={h} />
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Rank — intentionally tiny */}
      <Animated.View entering={FadeInDown.delay(360).duration(360)} style={styles.rankRow}>
        <Text style={styles.rankLabel}>Rank</Text>
        <Text style={styles.rankValue}>{currentRank}</Text>
        <Text style={styles.rankSub}>· Top 18% · {daysAtRank}d</Text>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
    marginBottom: spacing.xs,
  },
  kicker: {
    ...typography.micro,
    color: colors.textTertiary,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },

  heroCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    gap: spacing.xs,
  },
  heroKicker: {
    ...typography.micro,
    color: colors.semantic.info,
    letterSpacing: 1.6,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginTop: 4,
  },
  heroScore: {
    ...typography.numericLarge,
    color: colors.textPrimary,
  },
  heroDelta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
    marginBottom: 6,
  },
  heroArrow: {
    color: colors.semantic.healthy,
    fontSize: 11,
  },
  heroDeltaText: {
    color: colors.semantic.healthy,
    fontSize: 13,
    fontWeight: '700',
  },
  heroReason: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCard: {
    flexBasis: '47%',
    flexGrow: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    gap: 4,
  },
  metricKicker: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: colors.textTertiary,
    textTransform: 'uppercase',
  },
  metricValue: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  metricSub: {
    ...typography.caption,
    color: colors.textTertiary,
  },

  sectionCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
  },
  sectionKicker: {
    ...typography.micro,
    color: colors.textTertiary,
  },
  thinDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
  },

  movementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
  },
  movementArrow: {
    width: 16,
    textAlign: 'center',
    fontSize: 11,
  },
  movementLabel: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
  movementWhen: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: 1,
  },
  movementDelta: {
    ...typography.bodyEmphasis,
    fontVariant: ['tabular-nums'],
  },

  spendRow: {
    gap: 6,
  },
  spendLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  spendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  spendLabel: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  spendPct: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  spendTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  spendFill: {
    height: '100%',
    borderRadius: 2,
  },

  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
  },
  habitDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  habitLabel: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
  habitNote: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: 1,
  },
  habitStatus: {
    ...typography.caption,
    fontWeight: '600',
  },

  rankRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
  },
  rankLabel: {
    ...typography.micro,
    color: colors.textTertiary,
  },
  rankValue: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
  rankSub: {
    ...typography.caption,
    color: colors.textTertiary,
  },
});
