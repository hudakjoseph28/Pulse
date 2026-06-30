import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { colors, motion, radius, spacing, typography } from '@/theme';
import { levelForXp } from '@/state/levels';

type Props = {
  xp: number;
};

export function XPBar({ xp }: Props) {
  const { current, next, progress } = levelForXp(xp);
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withSpring(progress, motion.springGentle);
  }, [progress, width]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.max(2, width.value * 100)}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.level}>{current.name}</Text>
        <Text style={styles.xp}>
          {xp.toLocaleString()}
          {next ? <Text style={styles.xpMuted}> / {next.xpRequired.toLocaleString()} XP</Text> : ' XP'}
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  level: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
  xp: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  xpMuted: {
    color: colors.textTertiary,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.syfBlue,
  },
});
