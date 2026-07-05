import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SyfPulseHero } from '@/components/SynchronyMark';
import { StatusMetrics } from '@/components/StatusMetrics';
import {
  pulseConfidenceMessage,
  pulseHeroColor,
  pulseProgressMetrics,
} from '@/lib/pulse';
import { colors, spacing } from '@/theme';
import type { PulseStatus } from '@/state/types';

/** Confidence line → analytics */
export const HOME_SECTION_GAP = spacing.md;
/** Analytics → credit card */
export const HOME_CARD_GAP = spacing.md;

type Props = {
  pulseStatus: PulseStatus;
  balance: number;
  creditLimit: number;
  pulsePoints: number;
  redemptionRequiredPoints: number;
  paymentDueInDays: number;
  dueDateLabel: string;
  onLongPress?: () => void;
};

export function HomeHeader({
  pulseStatus,
  balance,
  creditLimit,
  pulsePoints,
  redemptionRequiredPoints,
  paymentDueInDays,
  dueDateLabel,
  onLongPress,
}: Props) {
  const heroColor = pulseHeroColor(pulseStatus);
  const confidence = useMemo(() => pulseConfidenceMessage(pulseStatus), [pulseStatus]);
  const metrics = useMemo(
    () =>
      pulseProgressMetrics(balance, creditLimit, {
        pulsePoints,
        redemptionRequiredPoints,
        paymentDueInDays,
        dueDateLabel,
      }),
    [balance, creditLimit, pulsePoints, redemptionRequiredPoints, paymentDueInDays, dueDateLabel],
  );

  return (
    <Animated.View entering={FadeInDown.duration(380)} style={styles.wrap}>
      <Pressable onLongPress={onLongPress} delayLongPress={260} style={styles.heroPressable}>
        <Animated.View entering={FadeIn.delay(80).duration(500)} style={styles.hero}>
          <Text style={styles.pulseLabel}>PULSE</Text>
          <View style={styles.statusStack}>
            <SyfPulseHero size={80} markHeight={34} />
            <Text style={[styles.heroStatus, { color: heroColor, textShadowColor: `${heroColor}44` }]}>
              {pulseStatus}
            </Text>
          </View>
          <Text style={styles.confidence}>{confidence}</Text>
        </Animated.View>
      </Pressable>

      <StatusMetrics metrics={metrics} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: HOME_SECTION_GAP,
  },
  heroPressable: {
    alignItems: 'center',
    width: '100%',
  },
  hero: {
    alignItems: 'center',
    width: '100%',
  },
  pulseLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 4.5,
    lineHeight: 16,
    textAlign: 'center',
    marginBottom: 5,
  },
  statusStack: {
    alignItems: 'center',
  },
  heroStatus: {
    fontSize: 56,
    fontWeight: '800',
    letterSpacing: -2.4,
    lineHeight: 56,
    textAlign: 'center',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 22,
    marginTop: -6,
  },
  confidence: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.textSecondary,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 6,
  },
});
