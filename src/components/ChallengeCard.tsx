import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { colors, motion, radius, shadow, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import type { Challenge } from '@/state/types';

type Props = {
  challenge: Challenge;
  onComplete: (id: string) => void;
  index?: number;
};

const RING = 28;
const STROKE = 4;
const R = (RING - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

const cadenceLabel: Record<string, string> = {
  daily: 'DAILY',
  weekly: 'WEEKLY',
  anytime: 'ANYTIME',
};

const cadenceColor: Record<string, string> = {
  daily: colors.syfYellow,
  weekly: colors.syfBlue,
  anytime: colors.teal,
};

function MiniProgressRing({ progress }: { progress: number }) {
  const offset = useSharedValue(CIRC);

  useEffect(() => {
    offset.value = withSpring(CIRC * (1 - Math.max(0, Math.min(1, progress))), motion.spring);
  }, [progress, offset]);

  return (
    <Svg width={RING} height={RING}>
      <Circle
        cx={RING / 2}
        cy={RING / 2}
        r={R}
        stroke={colors.line}
        strokeWidth={STROKE}
        fill="none"
      />
      <Circle
        cx={RING / 2}
        cy={RING / 2}
        r={R}
        stroke={colors.syfYellow}
        strokeWidth={STROKE}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${CIRC} ${CIRC}`}
        strokeDashoffset={CIRC * (1 - Math.max(0, Math.min(1, progress)))}
        transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
      />
    </Svg>
  );
}

export function ChallengeCard({ challenge, onComplete, index = 0 }: Props) {
  const scale = useSharedValue(1);
  const done = !!challenge.completedAt;
  const accent = cadenceColor[challenge.cadence];

  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (done) return;
    haptics.medium();
    scale.value = withSequence(
      withSpring(0.96, motion.springBouncy),
      withSpring(1, motion.springBouncy),
    );
    onComplete(challenge.id);
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 60).duration(300).springify().damping(20)}
      style={animated}
    >
      <Pressable
        onPress={handlePress}
        disabled={done}
        accessibilityRole="button"
        style={[styles.card, done && styles.cardDone]}
      >
        {/* Top accent bar tinted by cadence */}
        <View style={[styles.accentBar, { backgroundColor: accent }]} />

        <View style={styles.body}>
          <View style={styles.headerRow}>
            <Text style={[styles.cadence, { color: accent }]}>
              {cadenceLabel[challenge.cadence]}
            </Text>
            <Text style={styles.xp}>+{challenge.xpReward} XP</Text>
          </View>

          <Text style={[styles.title, done && styles.titleDone]}>{challenge.title}</Text>
          <Text style={styles.description}>{challenge.description}</Text>

          <View style={styles.footer}>
            <View style={styles.progressRow}>
              <MiniProgressRing progress={done ? 1 : challenge.progress} />
              <Text style={styles.progressLabel}>
                {done
                  ? 'Complete ✓'
                  : challenge.progress > 0
                  ? `${Math.round(challenge.progress * 100)}% there`
                  : 'Tap to start'}
              </Text>
            </View>

            {!done && (
              <View style={[styles.ctaBadge, { backgroundColor: `${accent}18` }]}>
                <Text style={[styles.ctaText, { color: accent }]}>
                  {challenge.progress > 0 ? 'Continue' : 'Start'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    ...shadow.sm,
  },
  cardDone: {
    borderColor: `${colors.syfYellow}55`,
    backgroundColor: `${colors.syfYellow}08`,
  },
  accentBar: {
    height: 3,
    width: '100%',
  },
  body: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cadence: {
    ...typography.micro,
    letterSpacing: 1.4,
  },
  xp: {
    ...typography.micro,
    color: colors.textTertiary,
    letterSpacing: 0.8,
  },
  title: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
    marginTop: 2,
  },
  titleDone: {
    color: colors.textSecondary,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  progressLabel: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  ctaBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  ctaText: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
});
