import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PulseRing } from '@/components/PulseRing';
import { colors, radius, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import { useStore } from '@/state/store';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Reveal'>;

const TARGET_SCORE = 682;

export function RevealScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { firstName } = route.params;
  const healthBand = useStore((s) => s.healthBand);

  const [displayScore, setDisplayScore] = useState(300);
  const counter = useSharedValue(300);

  useEffect(() => {
    haptics.medium();
    counter.value = withTiming(TARGET_SCORE, {
      duration: 1800,
      easing: Easing.out(Easing.cubic),
    });
    const interval = setInterval(() => {
      setDisplayScore(Math.round(counter.value));
    }, 30);
    const stop = setTimeout(() => {
      setDisplayScore(TARGET_SCORE);
      clearInterval(interval);
      haptics.success();
    }, 1900);
    return () => {
      clearInterval(interval);
      clearTimeout(stop);
    };
  }, [counter]);

  const labelStyle = useAnimatedStyle(() => ({
    opacity: counter.value > 600 ? 1 : 0,
  }));

  const finish = () => {
    haptics.light();
    navigation.replace('Win', { firstName });
  };

  return (
    <LinearGradient colors={[colors.bgGradient[0], colors.bgGradient[1], colors.bgGradient[2]]} style={styles.bg}>
      <View style={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}>
        <Animated.View entering={FadeInDown.duration(500)}>
          <Text style={styles.kicker}>STEP 2 OF 3</Text>
          <Text style={styles.headline}>Your starting point.</Text>
          <Text style={styles.sub}>
            Not a judgment. Not a score that defines you. Just where you begin — the line your future
            self looks back at and smiles about.
          </Text>
        </Animated.View>

        <View style={styles.ringSlot}>
          <PulseRing score={displayScore} health={healthBand()} size={280} />
          <Animated.Text style={[styles.label, labelStyle]}>
            {firstName}, this is where the climb starts.
          </Animated.Text>
        </View>

        <Animated.View entering={FadeInUp.delay(1900).duration(500)}>
          <Pressable style={styles.cta} onPress={finish} accessibilityRole="button">
            <Text style={styles.ctaLabel}>Continue</Text>
          </Pressable>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  kicker: {
    ...typography.micro,
    color: colors.semantic.info,
    letterSpacing: 2,
  },
  headline: {
    ...typography.title,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  sub: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  ringSlot: {
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.glass,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  label: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  cta: {
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
  },
  ctaLabel: {
    ...typography.bodyEmphasis,
    color: colors.bg,
  },
});
