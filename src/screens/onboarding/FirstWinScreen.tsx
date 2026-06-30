import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import { useStore } from '@/state/store';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Win'>;

const PRINCIPLES = [
  {
    title: 'See where you stand',
    body: 'Balance, utilization, and what is due \u2014 at a glance.',
  },
  {
    title: 'Learn how to improve',
    body: 'Track exactly why your score moves, week by week.',
  },
  {
    title: 'Ask Lumen anything',
    body: 'A credit companion that gives real answers, not lectures.',
  },
];

export function FirstWinScreen({ route, navigation: _nav }: Props) {
  const insets = useSafeAreaInsets();
  const completeOnboarding = useStore((s) => s.completeOnboarding);
  const consumeCelebration = useStore((s) => s.consumeCelebration);

  const begin = () => {
    haptics.light();
    completeOnboarding(route.params.firstName);
    consumeCelebration();
  };

  return (
    <LinearGradient
      colors={[colors.bgGradient[0], colors.bgGradient[1], colors.bgGradient[2]]}
      style={styles.bg}
    >
      <View style={[styles.content, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg }]}>
        <Animated.View entering={FadeInDown.duration(500)}>
          <Text style={styles.kicker}>{'YOU\u2019RE IN'}</Text>
          <Text style={styles.headline}>Welcome to Pulse, {route.params.firstName}.</Text>
          <Text style={styles.sub}>
            {'Here\u2019s how Pulse helps you get better at credit, every day.'}
          </Text>
        </Animated.View>

        <View style={styles.list}>
          {PRINCIPLES.map((p, i) => (
            <Animated.View
              key={p.title}
              entering={FadeInUp.delay(160 + i * 80).duration(500)}
              style={styles.card}
            >
              <View style={styles.bullet} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.cardTitle}>{p.title}</Text>
                <Text style={styles.cardBody}>{p.body}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInUp.delay(520).duration(500)}>
          <Pressable style={styles.cta} onPress={begin} accessibilityRole="button">
            <Text style={styles.ctaLabel}>Open Pulse</Text>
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
  list: {
    gap: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.semantic.info,
    marginTop: 7,
  },
  cardTitle: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
  cardBody: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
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
