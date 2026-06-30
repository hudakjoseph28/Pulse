import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { colors, motion, radius, shadow, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import type { Insight } from '@/state/types';

type Props = {
  insight: Insight;
};

const toneAccent: Record<Insight['tone'], string> = {
  positive: colors.teal,
  neutral: colors.pulse,
  gentle: colors.syfBlue,
};

export function InsightCard({ insight }: Props) {
  const [expanded, setExpanded] = useState(false);
  const press = useSharedValue(1);

  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: press.value }],
  }));

  const toggle = () => {
    haptics.selection();
    press.value = withSequence(
      withSpring(0.98, motion.springBouncy),
      withSpring(1, motion.springBouncy),
    );
    setExpanded((v) => !v);
  };

  return (
    <Animated.View style={animated} layout={LinearTransition.springify().damping(20)}>
      <Pressable onPress={toggle} style={styles.card}>
        <View style={[styles.accent, { backgroundColor: toneAccent[insight.tone] }]} />
        <View style={styles.body}>
          <Text style={styles.kicker}>Today's Insight</Text>
          <Text style={styles.headline}>{insight.headline}</Text>
          {expanded && (
            <Animated.Text
              entering={FadeIn.duration(motion.durationBase)}
              style={styles.detail}
            >
              {insight.detail}
            </Animated.Text>
          )}
          <Text style={styles.cta}>{expanded ? 'Tap to collapse' : 'Why this matters'}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadow.sm,
  },
  accent: {
    width: 4,
  },
  body: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  kicker: {
    ...typography.micro,
    color: colors.textTertiary,
  },
  headline: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  detail: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  cta: {
    ...typography.caption,
    color: colors.syfBlue,
    marginTop: spacing.xxs,
    fontWeight: '600',
  },
});
