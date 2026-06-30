import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  const next = () => {
    haptics.light();
    navigation.navigate('Ritual');
  };

  return (
    <LinearGradient colors={[colors.bgGradient[0], colors.bgGradient[1], colors.bgGradient[2]]} style={styles.bg}>
      <View style={[styles.content, { paddingTop: insets.top + spacing.xxl }]}>
        <Animated.View entering={FadeInDown.duration(600)}>
          <Text style={styles.wordmark}>PULSE</Text>
          <Text style={styles.bySync}>by Synchrony</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(180).duration(700)} style={styles.middle}>
          <Text style={styles.headline}>Your first step toward financial confidence.</Text>
          <Text style={styles.sub}>
            We built Pulse for first-time card holders. Not for finance bros. Not for spreadsheets.
            Just for you, getting a little smarter every day.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(360).duration(700)} style={{ paddingBottom: insets.bottom + spacing.lg }}>
          <Pressable style={styles.cta} onPress={next} accessibilityRole="button">
            <Text style={styles.ctaLabel}>Begin</Text>
          </Pressable>
          <Text style={styles.hint}>Takes about a minute.</Text>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  wordmark: {
    ...typography.title,
    color: colors.textPrimary,
    letterSpacing: 4,
    fontWeight: '700',
  },
  bySync: {
    ...typography.caption,
    color: colors.textTertiary,
    letterSpacing: 1.4,
    marginTop: 2,
  },
  middle: {
    gap: spacing.md,
  },
  headline: {
    ...typography.display,
    color: colors.textPrimary,
  },
  sub: {
    ...typography.body,
    color: colors.textSecondary,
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
  hint: {
    ...typography.caption,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
