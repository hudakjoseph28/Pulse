import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, motion, radius, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';

type Props = {
  days: number;
  onPress?: () => void;
};

function flameTone(days: number): { primary: string; secondary: string; tier: string } {
  if (days >= 100) return { primary: colors.coral, secondary: colors.gold, tier: 'Inferno' };
  if (days >= 30) return { primary: colors.gold, secondary: colors.coral, tier: 'Ember' };
  if (days >= 7) return { primary: colors.gold, secondary: colors.teal, tier: 'Flame' };
  return { primary: colors.teal, secondary: colors.pulse, tier: 'Spark' };
}

export function StreakFlame({ days, onPress }: Props) {
  const tone = flameTone(days);
  const flicker = useSharedValue(1);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    flicker.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 900, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.96, { duration: 900, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [flicker]);

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: flicker.value * pressScale.value }],
  }));

  const handlePress = () => {
    pressScale.value = withSequence(
      withSpring(0.9, motion.springBouncy),
      withSpring(1, motion.springBouncy),
    );
    haptics.light();
    onPress?.();
  };

  return (
    <Pressable onPress={handlePress} style={styles.pill} accessibilityRole="button">
      <Animated.View style={[styles.flame, { backgroundColor: tone.primary }, flameStyle]}>
        <View style={[styles.inner, { backgroundColor: tone.secondary }]} />
      </Animated.View>
      <View>
        <Text style={styles.days}>{days}</Text>
        <Text style={styles.label}>day {tone.tier}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  flame: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  days: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  label: {
    ...typography.micro,
    color: colors.textTertiary,
    letterSpacing: 0.8,
  },
});
