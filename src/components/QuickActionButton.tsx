import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { colors, motion, radius, shadow, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';

type Props = {
  icon: string;
  label: string;
  tone?: 'primary' | 'soft';
  onPress: () => void;
};

export function QuickActionButton({ icon, label, tone = 'soft', onPress }: Props) {
  const scale = useSharedValue(1);

  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.94, motion.springBouncy);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, motion.springBouncy);
  };

  const handlePress = () => {
    haptics.light();
    onPress();
  };

  const isPrimary = tone === 'primary';

  return (
    <Animated.View style={[styles.wrap, animated]}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.button, isPrimary ? styles.primary : styles.soft]}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <View style={[styles.iconWrap, isPrimary ? styles.iconPrimary : styles.iconSoft]}>
          <Text style={[styles.icon, isPrimary && styles.iconOnPrimary]}>{icon}</Text>
        </View>
        <Text style={[styles.label, isPrimary && styles.labelOnPrimary]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  button: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    alignItems: 'center',
    gap: spacing.xs,
    ...shadow.sm,
  },
  soft: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  primary: {
    backgroundColor: colors.syfBlue,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSoft: {
    backgroundColor: colors.paperSoft,
  },
  iconPrimary: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  icon: {
    fontSize: 20,
  },
  iconOnPrimary: {
    color: colors.paper,
  },
  label: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  labelOnPrimary: {
    color: colors.paper,
  },
});
