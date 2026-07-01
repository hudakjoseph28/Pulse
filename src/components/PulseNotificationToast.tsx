import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SyfBarMark } from '@/components/SynchronyMark';
import { useStore } from '@/state/store';
import { colors, radius, spacing, typography, shadow } from '@/theme';
import type { SwipeClass } from '@/state/types';
import type { AppStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;

const AUTO_DISMISS_MS = 5200;

function swipeColor(s?: SwipeClass): string {
  switch (s) {
    case 'Smart':
      return colors.semantic.healthy;
    case 'Stretch':
      return colors.syfYellow;
    case 'Risk':
      return colors.semantic.urgent;
    default:
      return colors.semantic.info;
  }
}

/**
 * The PRIMARY, branded notification experience — a Pulse-native card that
 * slides down from the top after simulated Activity purchases. Uses the app's
 * card/icon treatment and Pulse language rather than a generic iOS alert.
 * Tapping opens the full Purchase Impact for that exact transaction.
 */
export function PulseNotificationToast() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const activeToast = useStore((s) => s.activeToast);
  const dismissToast = useStore((s) => s.dismissToast);

  const translateY = useSharedValue(-240);
  const opacity = useSharedValue(0);

  const hide = () => {
    translateY.value = withTiming(-240, { duration: 260, easing: Easing.in(Easing.cubic) });
    opacity.value = withTiming(0, { duration: 220 }, (finished) => {
      if (finished) runOnJS(dismissToast)();
    });
  };

  useEffect(() => {
    if (!activeToast) return;
    translateY.value = withTiming(0, { duration: 420, easing: Easing.out(Easing.cubic) });
    opacity.value = withTiming(1, { duration: 300 });
    const t = setTimeout(hide, AUTO_DISMISS_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeToast?.id]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!activeToast) return null;

  const accent = swipeColor(activeToast.swipeClass);

  const onPress = () => {
    if (activeToast.transactionId) {
      navigation.navigate('PurchaseImpact', { transactionId: activeToast.transactionId });
    }
    hide();
  };

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.host, { paddingTop: insets.top + 6 }, animStyle]}
    >
      <Pressable style={[styles.card, shadow.blueGlow]} onPress={onPress}>
        <LinearGradient
          colors={['#0C2350', '#0A1A38', '#06122B']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.95, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Accent rail keyed to swipe class */}
        <View style={[styles.rail, { backgroundColor: accent }]} />

        {/* Pulse card/icon thumbnail */}
        <View style={styles.thumb}>
          <LinearGradient
            colors={['#0A1F47', '#04101F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <SyfBarMark height={18} />
        </View>

        <View style={styles.body}>
          <View style={styles.topRow}>
            <Text style={styles.brand}>PULSE</Text>
            <View style={[styles.swipePill, { borderColor: `${accent}55` }]}>
              <View style={[styles.swipeDot, { backgroundColor: accent }]} />
              <Text style={[styles.swipeText, { color: accent }]}>
                {activeToast.swipeClass ?? 'Update'}
              </Text>
            </View>
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {activeToast.title}
          </Text>
          <Text style={styles.impact} numberOfLines={2}>
            {activeToast.body}
          </Text>
          <Text style={styles.cta}>Tap to see the full impact ›</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.md,
    zIndex: 1000,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    overflow: 'hidden',
    padding: spacing.sm + 2,
  },
  rail: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  body: { flex: 1, gap: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { ...typography.micro, color: colors.textTertiary, letterSpacing: 2 },
  swipePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  swipeDot: { width: 6, height: 6, borderRadius: 3 },
  swipeText: { ...typography.micro, fontWeight: '700' },
  title: { ...typography.bodyEmphasis, color: colors.textPrimary },
  impact: { ...typography.caption, color: colors.textSecondary, lineHeight: 17 },
  cta: { ...typography.micro, color: colors.semantic.info, marginTop: 3 },
});
