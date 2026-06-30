import React, { useCallback, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { PulseRing } from '@/components/PulseRing';
import { SynchronyMark } from '@/components/SynchronyMark';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { formatCurrency, formatPercent } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { useStore } from '@/state/store';

// ─── Slider ─────────────────────────────────────────────────────────────────

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  formatValue: (v: number) => string;
  accentColor?: string;
  onChange: (v: number) => void;
};

function SimulatorSlider({
  label,
  value,
  min,
  max,
  step = 1,
  formatValue,
  accentColor = colors.syfYellow,
  onChange,
}: SliderProps) {
  const trackRef = useRef<View>(null);
  const trackWidthRef = useRef(0);
  const startXRef = useRef(0);
  const startValueRef = useRef(value);

  const progress = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const thumbLeft = trackWidthRef.current * progress;

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (_, { x0 }) => {
        startXRef.current = x0;
        startValueRef.current = value;
      },
      onPanResponderMove: (_, { dx }) => {
        if (trackWidthRef.current === 0) return;
        const deltaRatio = dx / trackWidthRef.current;
        const rawVal = startValueRef.current + deltaRatio * (max - min);
        const stepped = Math.round(rawVal / step) * step;
        const clamped = Math.max(min, Math.min(max, stepped));
        onChange(clamped);
      },
    }),
  ).current;

  return (
    <View style={sliderStyles.wrap}>
      <View style={sliderStyles.labelRow}>
        <Text style={sliderStyles.label}>{label}</Text>
        <Text style={[sliderStyles.value, { color: accentColor }]}>{formatValue(value)}</Text>
      </View>
      <View
        ref={trackRef}
        onLayout={(e) => {
          trackWidthRef.current = e.nativeEvent.layout.width;
        }}
        style={sliderStyles.trackHitArea}
        {...pan.panHandlers}
      >
        {/* Track background */}
        <View style={sliderStyles.track}>
          <View
            style={[
              sliderStyles.fill,
              { width: `${progress * 100}%`, backgroundColor: accentColor },
            ]}
          />
        </View>
        {/* Thumb */}
        <View
          style={[
            sliderStyles.thumb,
            {
              left: thumbLeft - 14,
              borderColor: accentColor,
            },
          ]}
        />
      </View>
      <View style={sliderStyles.rangeRow}>
        <Text style={sliderStyles.rangeLabel}>{formatValue(min)}</Text>
        <Text style={sliderStyles.rangeLabel}>{formatValue(max)}</Text>
      </View>
    </View>
  );
}

const sliderStyles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
  value: {
    ...typography.heading,
    fontWeight: '700',
  },
  trackHitArea: {
    height: 44,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    height: 6,
    backgroundColor: colors.paperSoft,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  thumb: {
    position: 'absolute',
    top: 44 / 2 - 14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.contrast,
    borderWidth: 2.5,
    ...shadow.sm,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rangeLabel: {
    ...typography.micro,
    color: colors.textTertiary,
  },
});

// ─── Consequence text ────────────────────────────────────────────────────────

function getConsequence(
  purchaseAmount: number,
  simUtil: number,
  simScore: number,
  baseScore: number,
): { headline: string; body: string; tone: 'positive' | 'neutral' | 'warn' } {
  const scoreDelta = simScore - baseScore;

  if (purchaseAmount === 0) {
    return {
      headline: 'No change — you\'re in the clear.',
      body: 'Your current balance keeps your score right where it is. Holding steady is a move too.',
      tone: 'positive',
    };
  }

  if (simUtil < 0.3) {
    return {
      headline: `Still in the safe zone.`,
      body: `A ${formatCurrency(purchaseAmount)} purchase keeps you under 30% utilization. Your score stays healthy${scoreDelta < 0 ? ` — a small dip of ~${Math.abs(scoreDelta)} pts is expected, but temporary.` : '.'}`,
      tone: 'positive',
    };
  }

  if (simUtil < 0.5) {
    return {
      headline: `Entering the caution zone.`,
      body: `That purchase would push you to ${formatPercent(simUtil)} utilization. Your score could drop ~${Math.abs(scoreDelta)} pts. Consider paying down your balance first.`,
      tone: 'neutral',
    };
  }

  return {
    headline: `High utilization territory.`,
    body: `${formatPercent(simUtil)} utilization would signal elevated risk to lenders. Your score could drop ~${Math.abs(scoreDelta)} pts. This is the clearest sign to wait.`,
    tone: 'warn',
  };
}

// ─── Main screen ─────────────────────────────────────────────────────────────

export function WhatIfScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const creditScore = useStore((s) => s.creditScore);
  const creditLimit = useStore((s) => s.creditLimit);
  const currentBalance = useStore((s) => s.currentBalance);
  const simulatedUtil = useStore((s) => s.simulatedUtilization);
  const simulatedScoreFn = useStore((s) => s.simulatedScore);
  const simulatedHealth = useStore((s) => s.simulatedHealthBand);
  const recordSimulation = useStore((s) => s.recordSimulation);

  const [purchase, setPurchase] = useState(0);
  const [saved, setSaved] = useState(false);

  const handlePurchaseChange = useCallback((v: number) => {
    setPurchase(v);
    setSaved(false);
  }, []);

  const simUtil = simulatedUtil(purchase);
  const simScore = simulatedScoreFn(purchase);
  const simHealth = simulatedHealth(purchase);
  const consequence = getConsequence(purchase, simUtil, simScore, creditScore);

  const toneColor = {
    positive: colors.teal,
    neutral: colors.syfYellow,
    warn: colors.coral,
  }[consequence.tone];

  const handleSave = () => {
    if (saved) return;
    haptics.success();
    setSaved(true);
    recordSimulation({
      purchaseAmount: purchase,
      simulatedBalance: currentBalance + purchase,
      simulatedUtilization: simUtil,
      simulatedScore: simScore,
      createdAt: Date.now(),
    });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.md }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(300)} style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            accessibilityRole="button"
          >
            <Text style={styles.backArrow}>←</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.screenTitle}>What If?</Text>
            <Text style={styles.screenSub}>Run the numbers before you spend.</Text>
          </View>
          <SynchronyMark size="sm" variant="mark-only" />
        </Animated.View>

        {/* Live PulseRing */}
        <Animated.View
          entering={FadeInDown.delay(60).duration(320).springify().damping(20)}
          style={styles.ringSection}
        >
          <Text style={styles.ringLabel}>Simulated Score</Text>
          <PulseRing
            score={simScore}
            health={simHealth}
            size={220}
            label="Simulated"
          />
          <View style={styles.scoreDeltaRow}>
            {purchase > 0 && (
              <Text style={[styles.scoreDelta, { color: simScore < creditScore ? colors.coral : colors.teal }]}>
                {simScore < creditScore ? '▼' : '▲'} {Math.abs(simScore - creditScore)} pts from current
              </Text>
            )}
          </View>
        </Animated.View>

        {/* Stats comparison */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(300).springify().damping(20)}
          style={styles.compareRow}
        >
          <View style={styles.compareCell}>
            <Text style={styles.compareLabel}>Now</Text>
            <Text style={styles.compareValue}>{creditScore}</Text>
            <Text style={styles.compareUtil}>{formatPercent(currentBalance / creditLimit)} util</Text>
          </View>
          <View style={styles.compareDivider}>
            <Text style={styles.compareArrow}>→</Text>
          </View>
          <View style={styles.compareCell}>
            <Text style={[styles.compareLabel, { color: toneColor }]}>After</Text>
            <Text style={[styles.compareValue, { color: toneColor }]}>{simScore}</Text>
            <Text style={styles.compareUtil}>{formatPercent(simUtil)} util</Text>
          </View>
        </Animated.View>

        {/* Slider */}
        <Animated.View
          entering={FadeInDown.delay(140).duration(300).springify().damping(20)}
          style={styles.sliderCard}
        >
          <Text style={styles.sliderCardTitle}>How much would you spend?</Text>
          <SimulatorSlider
            label="Purchase amount"
            value={purchase}
            min={0}
            max={Math.max(300, creditLimit)}
            step={5}
            formatValue={formatCurrency}
            accentColor={toneColor}
            onChange={handlePurchaseChange}
          />
        </Animated.View>

        {/* Consequence card */}
        <Animated.View
          entering={FadeInDown.delay(180).duration(300).springify().damping(20)}
          style={[styles.consequenceCard, { borderLeftColor: toneColor }]}
        >
          <Text style={[styles.consequenceHeadline, { color: toneColor }]}>
            {consequence.headline}
          </Text>
          <Text style={styles.consequenceBody}>{consequence.body}</Text>
        </Animated.View>

        {/* CTA */}
        <Animated.View
          entering={FadeInDown.delay(220).duration(300).springify().damping(20)}
          style={styles.ctaRow}
        >
          <Pressable
            onPress={handleSave}
            style={[styles.ctaButton, saved && styles.ctaButtonDone]}
            accessibilityRole="button"
          >
            <Text style={styles.ctaLabel}>
              {saved ? '✓ Simulation saved · +75 XP' : 'Save this simulation'}
            </Text>
          </Pressable>
        </Animated.View>

        {/* Learning note */}
        <Animated.View
          entering={FadeInDown.delay(260).duration(300).springify().damping(20)}
          style={styles.learnNote}
        >
          <Text style={styles.learnKicker}>GOOD TO KNOW</Text>
          <Text style={styles.learnBody}>
            Credit utilization is calculated at the time your statement closes — not when you spend. 
            Paying before the statement date can significantly improve your reported ratio.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 18,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  screenTitle: {
    ...typography.title,
    color: colors.textPrimary,
  },
  screenSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  ringSection: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  ringLabel: {
    ...typography.micro,
    color: colors.textTertiary,
    letterSpacing: 1.2,
  },
  scoreDeltaRow: {
    height: 20,
    justifyContent: 'center',
  },
  scoreDelta: {
    ...typography.caption,
    fontWeight: '700',
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  compareCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  compareLabel: {
    ...typography.micro,
    color: colors.textTertiary,
    letterSpacing: 1,
  },
  compareValue: {
    ...typography.title,
    color: colors.textPrimary,
  },
  compareUtil: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  compareDivider: {
    paddingHorizontal: spacing.md,
  },
  compareArrow: {
    fontSize: 20,
    color: colors.textTertiary,
  },
  sliderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    gap: spacing.md,
    ...shadow.sm,
  },
  sliderCardTitle: {
    ...typography.bodyEmphasis,
    color: colors.textSecondary,
  },
  consequenceCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderLeftWidth: 4,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.line,
  },
  consequenceHeadline: {
    ...typography.bodyEmphasis,
  },
  consequenceBody: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  ctaRow: {
    marginTop: spacing.xs,
  },
  ctaButton: {
    backgroundColor: colors.syfBlue,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    ...shadow.sm,
  },
  ctaButtonDone: {
    backgroundColor: colors.teal,
  },
  ctaLabel: {
    ...typography.bodyEmphasis,
    color: colors.contrast,
  },
  learnNote: {
    backgroundColor: `${colors.syfBlue}10`,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  learnKicker: {
    ...typography.micro,
    color: colors.syfBlue,
    letterSpacing: 1.4,
  },
  learnBody: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
