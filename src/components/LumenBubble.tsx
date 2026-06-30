import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import type { LumenMessage } from '@/state/types';

type Props = {
  message: LumenMessage;
  onDismiss: () => void;
};

function LumenOrb() {
  const glow = useSharedValue(0.7);

  useEffect(() => {
    glow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1200 }),
        withTiming(0.7, { duration: 1200 }),
      ),
      -1,
      true,
    );
  }, [glow]);

  const orbStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ scale: 0.92 + glow.value * 0.08 }],
  }));

  return (
    <Animated.View style={[styles.orbWrap, orbStyle]}>
      {/* Outer glow ring */}
      <View style={styles.orbGlow} />
      {/* Core */}
      <View style={styles.orbCore}>
        <Text style={styles.orbGlyph}>◈</Text>
      </View>
    </Animated.View>
  );
}

export function LumenBubble({ message, onDismiss }: Props) {
  const handleDismiss = () => {
    haptics.light();
    onDismiss();
  };

  return (
    <Animated.View
      entering={SlideInDown.springify().damping(18).stiffness(160)}
      exiting={SlideOutDown.duration(240)}
      style={styles.container}
    >
      <Pressable
        onPress={handleDismiss}
        accessibilityRole="button"
        accessibilityLabel="Dismiss Lumen message"
        style={styles.card}
      >
        <LumenOrb />
        <View style={styles.textWrap}>
          <Text style={styles.name}>Lumen</Text>
          <Text style={styles.message}>{message.text}</Text>
        </View>
        <Text style={styles.dismiss}>✕</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 130,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.ink,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: `${colors.syfYellow}30`,
    ...shadow.lg,
  },
  orbWrap: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbGlow: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${colors.syfYellow}25`,
  },
  orbCore: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${colors.syfYellow}18`,
    borderWidth: 1.5,
    borderColor: `${colors.syfYellow}60`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbGlyph: {
    fontSize: 16,
    color: colors.syfYellow,
  },
  textWrap: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...typography.micro,
    color: colors.syfYellow,
    letterSpacing: 1.2,
  },
  message: {
    ...typography.caption,
    color: colors.paper,
    lineHeight: 18,
  },
  dismiss: {
    fontSize: 13,
    color: colors.inkMuted,
    paddingLeft: spacing.xs,
  },
});
