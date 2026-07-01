import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LumenButton } from '@/components/LumenButton';
import { colors, radius, spacing, typography } from '@/theme';
import { formatCurrency } from '@/lib/format';
import { useStore } from '@/state/store';
import type { PayPlanId, PayPlanPreview } from '@/state/types';

export function PayInPartsScreen() {
  const navigation = useNavigation();
  // Subscribe to primitives so the previews recompute when the balance changes,
  // WITHOUT returning a fresh array from the selector (which crashes the store).
  const currentBalance = useStore((s) => s.currentBalance);
  const creditLimit = useStore((s) => s.creditLimit);
  const minimumDue = useStore((s) => s.minimumDue);
  const applyPayPlan = useStore((s) => s.applyPayPlan);
  const currentRank = useStore((s) => s.currentRank);

  const previews = useMemo(
    () => useStore.getState().payPlanPreviews(),
    [currentBalance, creditLimit, minimumDue],
  );

  const [selected, setSelected] = useState<PayPlanId>('split-3');
  const [customAmount, setCustomAmount] = useState<number>(
    Math.max(minimumDue, Math.round(currentBalance / 4)),
  );
  const [confirmed, setConfirmed] = useState(false);

  const utilAfter = (bal: number) =>
    Math.round((Math.max(0, bal) / creditLimit) * 100);

  // Synthetic preview for the custom plan built from the live custom amount.
  const customPreview: PayPlanPreview = useMemo(() => {
    const amt = Math.max(0, Math.min(customAmount, currentBalance));
    const resulting = utilAfter(currentBalance - amt);
    return {
      id: 'custom',
      title: 'Custom plan',
      subtitle: `${formatCurrency(amt)} today · you choose the amount`,
      todayAmount: amt,
      schedule: [],
      resultingUtilizationPct: resulting,
      protectsRank: resulting < 30,
      protectsNoInterest: amt >= currentBalance - 0.01,
      pointsEarned: Math.round(30 * 1.8),
      benefits: [
        `Utilization drops to ~${resulting}%`,
        resulting < 30 ? `Protects ${currentRank} Rank` : `Push a bit higher to fully protect ${currentRank} Rank`,
        amt >= currentBalance - 0.01
          ? 'Clears the balance — no interest'
          : 'Remaining balance can carry to statement close',
      ],
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customAmount, currentBalance, creditLimit, currentRank]);

  const options: PayPlanPreview[] = useMemo(
    () => [...previews, customPreview],
    [previews, customPreview],
  );

  const active: PayPlanPreview | undefined = useMemo(
    () => options.find((p) => p.id === selected),
    [options, selected],
  );

  const stepCustom = (delta: number) => {
    setCustomAmount((v) => {
      const next = Math.round(Math.max(minimumDue, Math.min(currentBalance, v + delta)));
      return next;
    });
  };

  const handleConfirm = () => {
    if (!active || confirmed) return;
    applyPayPlan(active.id, active.id === 'custom' ? active.todayAmount : undefined);
    setConfirmed(true);
    setTimeout(() => navigation.goBack(), 1400);
  };

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title="Pay in Parts" kicker="RESPONSIBLE REPAYMENT" />

      <Animated.View entering={FadeInDown.delay(40).duration(300)} style={styles.intro}>
        <Text style={styles.introText}>
          Pay down your balance without draining your checking account. This is repayment planning —
          not buy-now-pay-later.
        </Text>
        <LumenButton surface="payInParts" label="Which plan is best?" style={{ marginTop: spacing.sm }} />
      </Animated.View>

      {options.map((p, i) => {
        const isSelected = p.id === selected;
        return (
          <Animated.View key={p.id} entering={FadeInDown.delay(80 + i * 40).duration(300)}>
            <Pressable
              style={[styles.option, isSelected && styles.optionSelected]}
              onPress={() => setSelected(p.id)}
            >
              <View style={styles.optionTop}>
                <View style={[styles.radio, isSelected && styles.radioOn]}>
                  {isSelected && <View style={styles.radioDot} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optionTitle}>{p.title}</Text>
                  <Text style={styles.optionSubtitle}>{p.subtitle}</Text>
                </View>
              </View>

              {p.id === 'custom' && isSelected && (
                <View style={styles.stepperRow}>
                  <Pressable style={styles.stepBtn} onPress={() => stepCustom(-10)} hitSlop={8}>
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Text style={styles.stepAmount}>{formatCurrency(customPreview.todayAmount)}</Text>
                  <Pressable style={styles.stepBtn} onPress={() => stepCustom(10)} hitSlop={8}>
                    <Text style={styles.stepText}>+</Text>
                  </Pressable>
                </View>
              )}
            </Pressable>
          </Animated.View>
        );
      })}

      {active && (
        <Animated.View entering={FadeIn.duration(260)} style={styles.preview}>
          <Text style={styles.previewKicker}>PLAN IMPACT</Text>
          <Text style={styles.previewHeadline}>
            {active.todayAmount > 0 ? `${formatCurrency(active.todayAmount)} today` : 'No payment today'}
            {active.schedule.length > 0
              ? ` + ${active.schedule.map((s) => `${formatCurrency(s.amount)} ${s.whenLabel.toLowerCase()}`).join(' + ')}`
              : ''}
          </Text>
          <View style={styles.benefitList}>
            {active.benefits.map((b, i) => (
              <View key={i} style={styles.benefitRow}>
                <Text
                  style={[
                    styles.benefitMark,
                    { color: active.protectsRank ? colors.semantic.healthy : colors.syfYellow },
                  ]}
                >
                  {active.protectsRank ? '✓' : '•'}
                </Text>
                <Text style={styles.benefitText}>{b}</Text>
              </View>
            ))}
          </View>
          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Utilization after</Text>
              <Text style={styles.statValue}>{active.resultingUtilizationPct}%</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>{currentRank} Rank</Text>
              <Text
                style={[
                  styles.statValue,
                  { color: active.protectsRank ? colors.semantic.healthy : colors.syfYellow },
                ]}
              >
                {active.protectsRank ? 'Protected' : 'At risk'}
              </Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>No-Interest</Text>
              <Text
                style={[
                  styles.statValue,
                  { color: active.protectsNoInterest ? colors.semantic.healthy : colors.syfYellow },
                ]}
              >
                {active.protectsNoInterest ? 'Protected' : 'Carries'}
              </Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Points</Text>
              <Text style={styles.statValue}>+{active.pointsEarned}</Text>
            </View>
          </View>
        </Animated.View>
      )}

      <Animated.View entering={FadeInDown.delay(260).duration(300)}>
        <Pressable
          style={[styles.confirm, confirmed && styles.confirmDone]}
          onPress={handleConfirm}
          disabled={confirmed}
        >
          <Text style={styles.confirmText}>
            {confirmed ? 'Plan confirmed · streak protected' : 'Confirm plan'}
          </Text>
        </Pressable>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { marginBottom: spacing.sm },
  introText: { ...typography.body, color: colors.textSecondary },
  option: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  optionSelected: {
    borderColor: colors.glassHighlight,
    backgroundColor: 'rgba(94, 200, 255, 0.08)',
  },
  optionTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.textTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.semantic.info },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.semantic.info },
  optionTitle: { ...typography.bodyEmphasis, color: colors.textPrimary },
  optionSubtitle: { ...typography.caption, color: colors.textTertiary, marginTop: 2 },

  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { ...typography.heading, color: colors.textPrimary },
  stepAmount: { ...typography.subheading, color: colors.textPrimary, fontVariant: ['tabular-nums'] },

  preview: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 14, 0.3)',
    backgroundColor: 'rgba(255, 194, 14, 0.06)',
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  previewKicker: { ...typography.micro, color: colors.syfYellow },
  previewHeadline: { ...typography.subheading, color: colors.textPrimary },
  benefitList: { gap: 8 },
  benefitRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  benefitMark: { ...typography.bodyEmphasis, width: 16 },
  benefitText: { ...typography.body, color: colors.textSecondary, flex: 1 },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  stat: { gap: 2, flex: 1 },
  statLabel: { ...typography.micro, color: colors.textTertiary, letterSpacing: 0.4 },
  statValue: { ...typography.bodyEmphasis, color: colors.textPrimary },

  confirm: {
    marginTop: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.syfYellow,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  confirmDone: { backgroundColor: colors.semantic.healthy },
  confirmText: { ...typography.bodyEmphasis, color: '#1A1206' },
});
