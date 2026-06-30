import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, Modal } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, spacing, typography, shadow } from '@/theme';
import { haptics } from '@/lib/haptics';
import type { LumenPrompt } from '@/state/types';

type Props = {
  prompts: LumenPrompt[];
};

function LumenOrb({ size = 22 }: { size?: number }) {
  const pulse = useSharedValue(0.7);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1400 }),
        withTiming(0.7, { duration: 1400 }),
      ),
      -1,
      true,
    );
  }, [pulse]);

  const style = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: 0.9 + pulse.value * 0.1 }],
  }));

  return (
    <View style={{ width: size + 12, height: size + 12, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size + 12,
            height: size + 12,
            borderRadius: (size + 12) / 2,
            backgroundColor: 'rgba(94, 200, 255, 0.20)',
          },
          style,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: 'rgba(0, 115, 230, 0.30)',
          borderWidth: 1,
          borderColor: 'rgba(94, 200, 255, 0.55)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: size * 0.4,
            height: size * 0.4,
            borderRadius: size * 0.2,
            backgroundColor: colors.semantic.info,
          }}
        />
      </View>
    </View>
  );
}

/**
 * Lumen Panel — the credit-companion's voice.
 * Lives on Home. Shows suggested contextual prompts.
 * Tap a prompt → opens a focused answer sheet (no random pop-ups, no ChatGPT vibe).
 */
export function LumenPanel({ prompts }: Props) {
  const [active, setActive] = useState<LumenPrompt | null>(null);

  const open = (p: LumenPrompt) => {
    haptics.light();
    setActive(p);
  };

  const close = () => {
    haptics.selection();
    setActive(null);
  };

  return (
    <>
      <View style={styles.container}>
        <LinearGradient
          colors={['rgba(0, 115, 230, 0.14)', 'rgba(94, 200, 255, 0.05)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.header}>
          <LumenOrb size={20} />
          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>ASK LUMEN</Text>
            <Text style={styles.headline}>What do you want to know?</Text>
          </View>
        </View>

        <View style={styles.prompts}>
          {prompts.slice(0, 5).map((p) => (
            <Pressable key={p.id} onPress={() => open(p)} style={styles.prompt}>
              <Text style={styles.promptText}>{p.label}</Text>
              <Text style={styles.arrow}>→</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Modal
        visible={active !== null}
        transparent
        animationType="none"
        onRequestClose={close}
      >
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(180)}
          style={styles.backdrop}
        >
          <Pressable style={StyleSheet.absoluteFillObject} onPress={close} />
          {active && (
            <Animated.View
              entering={SlideInDown.springify().damping(20).stiffness(180)}
              exiting={SlideOutDown.duration(240)}
              style={styles.sheet}
            >
              <LinearGradient
                colors={['#06122B', '#030814']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={styles.sheetHandle} />
              <View style={styles.sheetHeader}>
                <LumenOrb size={24} />
                <Text style={styles.sheetKicker}>LUMEN</Text>
              </View>
              <Text style={styles.sheetQuestion}>{active.label}</Text>
              <Text style={styles.sheetAnswer}>{active.answer}</Text>
              <Pressable style={styles.sheetClose} onPress={close}>
                <Text style={styles.sheetCloseText}>Got it</Text>
              </Pressable>
            </Animated.View>
          )}
        </Animated.View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    padding: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  kicker: {
    ...typography.micro,
    color: colors.semantic.info,
    letterSpacing: 1.6,
  },
  headline: {
    ...typography.subheading,
    color: colors.textPrimary,
    marginTop: 2,
  },
  prompts: {
    gap: 2,
  },
  prompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  promptText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  arrow: {
    ...typography.body,
    color: colors.textMuted,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    padding: spacing.lg,
    paddingBottom: spacing.xl + spacing.md,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    overflow: 'hidden',
    gap: spacing.md,
    ...shadow.lg,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sheetKicker: {
    ...typography.micro,
    color: colors.semantic.info,
    letterSpacing: 1.6,
  },
  sheetQuestion: {
    ...typography.title,
    color: colors.textPrimary,
  },
  sheetAnswer: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  sheetClose: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  sheetCloseText: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
});
