import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors, motion, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import type { HealthBand } from '@/state/types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  score: number;
  scoreMin?: number;
  scoreMax?: number;
  health: HealthBand;
  size?: number;
  strokeWidth?: number;
  label?: string;
  onPress?: () => void;
};

const bandColor: Record<HealthBand, string> = {
  excellent: colors.health.excellent,
  good: colors.health.good,
  fair: colors.health.fair,
  poor: colors.health.poor,
};

export function PulseRing({
  score,
  scoreMin = 300,
  scoreMax = 850,
  health,
  size = 260,
  strokeWidth = 14,
  label = 'Credit Score',
  onPress,
}: Props) {
  const ratio = useMemo(() => {
    const clamped = Math.max(scoreMin, Math.min(scoreMax, score));
    return (clamped - scoreMin) / (scoreMax - scoreMin);
  }, [score, scoreMin, scoreMax]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress = useSharedValue(0);
  const breath = useSharedValue(1);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    progress.value = withSpring(ratio, motion.spring);
  }, [ratio, progress]);

  useEffect(() => {
    breath.value = withRepeat(
      withSequence(
        withTiming(1.025, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [breath]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breath.value * pressScale.value }],
  }));

  const handlePress = () => {
    pressScale.value = withSequence(
      withSpring(0.94, motion.springBouncy),
      withSpring(1, motion.springBouncy),
    );
    haptics.medium();
    onPress?.();
  };

  const accent = bandColor[health];

  return (
    <Pressable onPress={handlePress} hitSlop={12} accessibilityRole="button">
      <Animated.View style={[styles.container, { width: size, height: size }, containerStyle]}>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id="pulseGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={accent} stopOpacity={1} />
              <Stop offset="1" stopColor={colors.pulseDeep} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.line}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#pulseGrad)"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            animatedProps={animatedProps}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.center} pointerEvents="none">
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.score}>{Math.round(score)}</Text>
          <Text style={[styles.band, { color: accent }]}>{health.toUpperCase()}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.micro,
    color: colors.textTertiary,
  },
  score: {
    ...typography.numericDisplay,
    color: colors.textPrimary,
    marginTop: 2,
  },
  band: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 4,
  },
});
