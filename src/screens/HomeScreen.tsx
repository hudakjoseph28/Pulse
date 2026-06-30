import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { CardArt } from '@/components/CardArt';
import { LumenPanel } from '@/components/LumenPanel';
import { TransactionRow } from '@/components/TransactionRow';
import { SyfBarMark } from '@/components/SynchronyMark';
import { colors, radius, spacing, typography } from '@/theme';
import { formatCurrency } from '@/lib/format';
import { useStore } from '@/state/store';
import type { AppStackParamList } from '@/navigation/types';

type HomeNav = NativeStackNavigationProp<AppStackParamList>;

function greetingFor(date: Date) {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Animates a numeric value from 0 to `value` over `duration` ms using
 * an ease-out cubic. Returns the current snapshot as state.
 */
function useCountUp(value: number, duration = 900) {
  const [shown, setShown] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const start = Date.now();
    const from = previous.current;
    const delta = value - from;
    let frame: number;

    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(from + delta * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
      else previous.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return shown;
}

export function HomeScreen() {
  const navigation = useNavigation<HomeNav>();

  const firstName = useStore((s) => s.firstName);
  const creditLimit = useStore((s) => s.creditLimit);
  const currentBalance = useStore((s) => s.currentBalance);
  const utilization = useStore((s) => s.utilization());
  const transactions = useStore((s) => s.transactions);
  const lumenPrompts = useStore((s) => s.lumenPrompts);
  const todayInsight = useStore((s) => s.todayInsight);
  const paymentDueInDays = useStore((s) => s.paymentDueInDays);

  const greeting = useMemo(() => greetingFor(new Date()), []);
  const utilPct = Math.round(utilization * 100);
  const available = creditLimit - currentBalance;

  // Standing tier drives the yellow "jewelry" treatment.
  // < 30% util + payment > 7 days away  =  Good Standing (yellow).
  const goodStanding = utilPct < 30 && paymentDueInDays >= 7;

  // Anchor Day — the personal ritual day (first on-time payment day becomes sacred)
  const isAnchorDay = paymentDueInDays <= 1;

  const dueTone = isAnchorDay
    ? { fg: colors.syfYellow, bg: 'rgba(255, 194, 14, 0.16)', border: 'rgba(255, 194, 14, 0.45)' }
    : paymentDueInDays >= 7
    ? { fg: colors.syfYellow, bg: 'rgba(255, 194, 14, 0.10)', border: 'rgba(255, 194, 14, 0.30)' }
    : paymentDueInDays >= 3
    ? { fg: colors.semantic.info, bg: 'rgba(94, 200, 255, 0.10)', border: 'rgba(94, 200, 255, 0.30)' }
    : { fg: colors.semantic.urgent, bg: 'rgba(255, 94, 91, 0.10)', border: 'rgba(255, 94, 91, 0.30)' };
  const utilTone =
    utilPct < 30
      ? colors.semantic.info
      : utilPct < 50
      ? colors.syfYellow
      : colors.semantic.urgent;

  const animatedBalance = useCountUp(currentBalance, 1100);
  const animatedAvailable = useCountUp(available, 1100);

  // Animated utilization bar
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withTiming(Math.min(1, utilPct / 100), {
      duration: 1100,
      easing: Easing.out(Easing.cubic),
    });
  }, [utilPct, fill]);
  const fillStyle = useAnimatedStyle(() => ({
    width: `${fill.value * 100}%`,
  }));

  return (
    <ScreenContainer contentStyle={styles.scroll}>
      {/* Brand row: SYF mark + wordmark on left, status pill on right */}
      <Animated.View entering={FadeInDown.duration(280)} style={styles.brandRow}>
        <View style={styles.brandLockup}>
          <SyfBarMark height={18} variant="yellow" />
          <Text style={styles.brandWord}>synchrony</Text>
          <View style={styles.brandDot} />
          <Text style={styles.brandProduct}>Pulse</Text>
        </View>
        <View style={[styles.dueChip, { backgroundColor: dueTone.bg, borderColor: dueTone.border }]}>
          <View style={[styles.dueDot, { backgroundColor: dueTone.fg }]} />
          <Text style={[styles.dueText, { color: dueTone.fg }]}>
            {isAnchorDay
              ? 'Anchor Day'
              : paymentDueInDays >= 7
              ? `On track · ${paymentDueInDays}d`
              : `Due in ${paymentDueInDays}d`}
          </Text>
        </View>
      </Animated.View>

      {/* Hero header — uses the empty space above the card */}
      <Animated.View entering={FadeInDown.delay(60).duration(340)} style={styles.hero}>
        <Text style={styles.heroKicker}>{greeting}, {firstName.toLowerCase()}.</Text>
        <Text style={styles.heroTitle}>Student Card.</Text>
        <Text style={styles.heroSub}>
          Your Synchrony Mastercard — built for the next four years.
        </Text>
      </Animated.View>

      {/* The Card — perfectly centered, larger, only animates on tap */}
      <Animated.View
        entering={FadeInDown.delay(140).duration(380)}
        style={styles.cardSlot}
      >
        <CardArt firstName={firstName} settled={goodStanding} />
      </Animated.View>

      {/* Balance — clear hierarchy: hero balance → secondary available → tertiary util */}
      <Animated.View
        entering={FadeInDown.delay(180).duration(380)}
        style={[styles.balanceCard, styles.afterCard]}
      >
        <Text style={styles.kicker}>CURRENT BALANCE</Text>
        <Text style={styles.balanceValue}>
          {formatCurrency(animatedBalance)}
        </Text>
        <Text style={styles.availableLine}>
          <Text style={styles.availableEm}>{formatCurrency(animatedAvailable)}</Text>
          <Text style={styles.availableMuted}> available of {formatCurrency(creditLimit)}</Text>
        </Text>

        <View style={styles.utilTrack}>
          <Animated.View
            style={[
              styles.utilFill,
              fillStyle,
              { backgroundColor: utilTone, shadowColor: utilTone },
            ]}
          />
        </View>
        <View style={styles.utilFootRow}>
          <Text style={styles.utilFootLabel}>UTILIZATION</Text>
          <Text style={[styles.utilFootValue, { color: utilTone }]}>{utilPct}%</Text>
        </View>
      </Animated.View>

      {/* Recent Activity — full-size rows (tap to expand → Ask Lumen inline) */}
      <Animated.View entering={FadeInDown.delay(260).duration(380)} style={styles.activityCard}>
        <View style={styles.activityHeader}>
          <Text style={styles.section}>Recent Activity</Text>
          <Pressable onPress={() => navigation.navigate('Activity')} hitSlop={8}>
            <Text style={styles.viewAll}>View all →</Text>
          </Pressable>
        </View>
        <View>
          {transactions.slice(0, 3).map((t, i) => (
            <View key={t.id}>
              {i > 0 && <View style={styles.divider} />}
              <TransactionRow
                transaction={t}
                onAskLumin={() =>
                  navigation.navigate('Activity')
                }
              />
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Ask Lumen */}
      <Animated.View entering={FadeInDown.delay(340).duration(380)}>
        <LumenPanel prompts={lumenPrompts} />
      </Animated.View>

      {/* Today's Insight — yellow jewelry: signals a positive observation */}
      <Animated.View entering={FadeInDown.delay(420).duration(380)} style={styles.insight}>
        <View style={styles.insightDot} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.insightKicker}>{todayInsight.kicker}</Text>
          <Text style={styles.insightBody}>{todayInsight.body}</Text>
        </View>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.lg, // base rhythm between sections
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandWord: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: 0.2,
  },
  brandDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.textTertiary,
    marginHorizontal: 2,
  },
  brandProduct: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  hero: {
    gap: 4,
    marginTop: spacing.xs,
  },
  heroKicker: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.textTertiary,
    letterSpacing: -0.1,
  },
  heroTitle: {
    fontSize: 44,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -1.8,
    lineHeight: 48,
    marginTop: 2,
  },
  heroSub: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.textSecondary,
    marginTop: 4,
    maxWidth: 320,
    lineHeight: 20,
  },
  cardSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  afterCard: {
    marginTop: spacing.md,
  },
  dueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginBottom: 6,
  },
  dueDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dueText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  balanceCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    paddingTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    gap: spacing.xs,
  },
  kicker: {
    ...typography.micro,
    color: colors.textTertiary,
  },
  balanceValue: {
    fontSize: 52,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -1.8,
    lineHeight: 56,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  availableLine: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
  },
  availableEm: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  availableMuted: {
    color: colors.textTertiary,
    fontWeight: '400',
  },
  utilTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
    marginTop: spacing.md,
  },
  utilFill: {
    height: '100%',
    borderRadius: 3,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
  },
  utilFootRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  utilFootLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textTertiary,
    letterSpacing: 1.4,
  },
  utilFootValue: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.2,
  },
  activityCard: {
    borderRadius: radius.lg,
    padding: spacing.sm,
    paddingTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xs,
  },
  section: {
    ...typography.micro,
    color: colors.textTertiary,
  },
  viewAll: {
    ...typography.caption,
    color: colors.semantic.info,
    fontWeight: '600',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
    marginHorizontal: spacing.sm,
  },
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.syfYellow,
    backgroundColor: 'rgba(255, 194, 14, 0.06)',
  },
  insightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.syfYellow,
    marginTop: 6,
    shadowColor: colors.syfYellow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  insightKicker: {
    ...typography.micro,
    color: colors.syfYellow,
    letterSpacing: 1.4,
  },
  insightBody: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
