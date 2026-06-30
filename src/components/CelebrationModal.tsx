import React, { useEffect, useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, motion, radius, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import { useStore, type CelebrationPayload } from '@/state/store';

const PARTICLE_COUNT = 18;

function celebrationContent(p: CelebrationPayload): {
  kicker: string;
  title: string;
  body: string;
  glyph: string;
  cta: string;
} {
  switch (p.kind) {
    case 'activation':
      return {
        kicker: 'CARD ACTIVATED',
        title: p.title,
        body: p.subtitle,
        glyph: '\u2728',
        cta: 'Begin',
      };
    case 'achievement':
      return {
        kicker: 'ACHIEVEMENT UNLOCKED',
        title: p.achievement.title,
        body: p.achievement.description,
        glyph: '\uD83C\uDFC6',
        cta: `+${p.achievement.xpReward} XP \u00b7 Nice`,
      };
    case 'xp':
      return {
        kicker: 'YOU EARNED XP',
        title: `+${p.amount} XP`,
        body: p.reason,
        glyph: '\u26A1',
        cta: 'Keep going',
      };
    case 'challenge':
      return {
        kicker: 'CHALLENGE COMPLETE',
        title: p.challenge.title,
        body: p.challenge.lesson,
        glyph: '\u2b50',
        cta: `+${p.challenge.xpReward} XP \u00b7 Keep going`,
      };
  }
}

function Particle({ index }: { index: number }) {
  const angle = (index / PARTICLE_COUNT) * Math.PI * 2;
  const radial = 130 + (index % 3) * 24;
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    const delay = (index % 6) * 30;
    opacity.value = withDelay(delay, withTiming(1, { duration: 200 }));
    scale.value = withDelay(delay, withSpring(1, motion.springBouncy));
    translateX.value = withDelay(
      delay,
      withSpring(Math.cos(angle) * radial, motion.springGentle),
    );
    translateY.value = withDelay(
      delay,
      withSpring(Math.sin(angle) * radial, motion.springGentle),
    );
    opacity.value = withDelay(delay + 700, withTiming(0, { duration: 600 }));
  }, [angle, radial, index, opacity, scale, translateX, translateY]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const palette = [colors.teal, colors.gold, colors.coral, colors.syfBlue];
  const color = palette[index % palette.length];

  return <Animated.View style={[styles.particle, { backgroundColor: color }, style]} />;
}

export function CelebrationModal() {
  const payload = useStore((s) => s.pendingCelebration);
  const consume = useStore((s) => s.consumeCelebration);

  const haloScale = useSharedValue(0.4);
  const haloOpacity = useSharedValue(0);

  useEffect(() => {
    if (!payload) return;
    haptics.success();
    haloScale.value = withSpring(1, motion.springBouncy);
    haloOpacity.value = withSequence(
      withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) }),
      withRepeat(
        withSequence(
          withTiming(0.7, { duration: 900 }),
          withTiming(1, { duration: 900 }),
        ),
        -1,
        true,
      ),
    );
  }, [payload, haloScale, haloOpacity]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
    opacity: haloOpacity.value,
  }));

  const particles = useMemo(
    () => Array.from({ length: PARTICLE_COUNT }, (_, i) => i),
    [],
  );

  if (!payload) return null;
  const content = celebrationContent(payload);

  return (
    <Modal transparent animationType="none" visible onRequestClose={consume}>
      <Animated.View
        entering={FadeIn.duration(motion.durationBase)}
        exiting={FadeOut.duration(motion.durationBase)}
        style={styles.backdrop}
      >
        <LinearGradient
          colors={[colors.ink, '#162B5C', '#0B3FB5']}
          style={StyleSheet.absoluteFillObject}
        />

        <View style={styles.center} pointerEvents="box-none">
          <Animated.View style={[styles.halo, haloStyle]} />

          <View style={styles.particleAnchor} pointerEvents="none">
            {particles.map((i) => (
              <Particle key={i} index={i} />
            ))}
          </View>

          <Animated.View
            entering={FadeIn.delay(120).springify().damping(14)}
            style={styles.card}
          >
            <Text style={styles.glyph}>{content.glyph}</Text>
            <Text style={styles.kicker}>{content.kicker}</Text>
            <Text style={styles.title}>{content.title}</Text>
            <Text style={styles.body}>{content.body}</Text>
            <Pressable onPress={consume} style={styles.cta} accessibilityRole="button">
              <Text style={styles.ctaLabel}>{content.cta}</Text>
            </Pressable>
          </Animated.View>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  halo: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(45, 212, 191, 0.22)',
  },
  particleAnchor: {
    position: 'absolute',
    width: 1,
    height: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  particle: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(251, 248, 243, 0.98)',
    gap: spacing.sm,
  },
  glyph: {
    fontSize: 56,
    marginBottom: spacing.xs,
  },
  kicker: {
    ...typography.micro,
    color: colors.syfBlue,
    letterSpacing: 1.6,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xxs,
  },
  cta: {
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
  },
  ctaLabel: {
    ...typography.bodyEmphasis,
    color: colors.paper,
  },
});
