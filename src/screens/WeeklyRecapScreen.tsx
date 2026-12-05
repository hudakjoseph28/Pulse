import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/theme';
import { useStore } from '@/state/store';
import { formatCurrency } from '@/lib/format';
import type { AppStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;

export function WeeklyRecapScreen() {
  const navigation = useNavigation<Nav>();
  const transactions = useStore((s) => s.transactions);
  const apartmentReadyProgress = useStore((s) => s.apartmentReadyProgress);
  const utilPct = useStore((s) => s.utilizationPct());
  const currentRank = useStore((s) => s.currentRank);
  const interestAvoidedThisCycle = useStore((s) => s.interestAvoidedThisCycle);
  const pulseStatus = useStore((s) => s.pulseStatus);
  const recommendedPaymentAmount = useStore((s) => s.recommendedPaymentAmount);
  const recommendedPaymentReason = useStore((s) => s.recommendedPaymentReason);
  const scheduledPayments = useStore((s) => s.scheduledPayments);
  const noInterestStreakMonths = useStore((s) => s.noInterestStreakMonths);
  const minimumDue = useStore((s) => s.minimumDue);
  const payNow = useStore((s) => s.payNow);

  const week = transactions.filter((t) => t.amount > 0).slice(0, 12);
  const purchases = week.length;
  const smart = week.filter((t) => t.swipeClass === 'Smart').length;
  const neutral = week.filter((t) => t.swipeClass === 'Neutral').length;
  const stretch = week.filter((t) => t.swipeClass === 'Stretch').length;
  const risk = week.filter((t) => t.swipeClass === 'Risk').length;

  const apartmentPct = Math.round(apartmentReadyProgress * 100);
  const apartmentPrev = Math.max(0, apartmentPct - 5);
  const healthy = pulseStatus === 'Strong' || pulseStatus === 'Steady';
  const payAmount = recommendedPaymentAmount > 0 ? recommendedPaymentAmount : minimumDue;

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title="Your Week in Credit" kicker="WEEKLY RECAP" />

      <Animated.View entering={FadeInDown.delay(40).duration(320)} style={styles.hero}>
        <Text style={styles.heroBig}>{purchases}</Text>
        <Text style={styles.heroLabel}>purchases this week · Pulse {pulseStatus}</Text>
        <View style={styles.tagRow}>
          <Tag label={`${smart} Smart`} color={colors.semantic.healthy} />
          <Tag label={`${neutral} Neutral`} color={colors.semantic.info} />
          <Tag label={`${stretch} Stretch`} color={colors.syfYellow} />
          {risk > 0 && <Tag label={`${risk} Risk`} color={colors.semantic.urgent} />}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(90).duration(320)} style={styles.block}>
        <Text style={styles.kicker}>WHAT WENT WELL</Text>
        <Text style={styles.item}>You avoided {formatCurrency(interestAvoidedThisCycle)} in interest.</Text>
        <Text style={styles.item}>{noInterestStreakMonths}-month No-Interest Streak protected.</Text>
        {healthy && <Text style={styles.item}>Utilization held at {utilPct}%.</Text>}
        <Text style={styles.item}>{currentRank} Rank reward power stayed intact.</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(140).duration(320)} style={styles.block}>
        <Text style={styles.kicker}>WATCH NEXT WEEK</Text>
        <Text style={styles.item}>
          {stretch + risk > 0
            ? 'Going Out and delivery pace pushed your balance faster than usual.'
            : 'Nothing pressing — keep the current rhythm.'}
        </Text>
        <Text style={styles.item}>Utilization is {utilPct}% ({utilPct < 30 ? 'safe zone' : 'above the safe zone'}).</Text>
      </Animated.View>

      {scheduledPayments.length > 0 && (
        <Animated.View entering={FadeInDown.delay(180).duration(320)} style={styles.block}>
          <Text style={styles.kicker}>SCHEDULED PAYMENTS</Text>
          {scheduledPayments.map((s) => (
            <View key={s.id} style={styles.schedRow}>
              <Text style={styles.item}>{s.whenLabel}</Text>
              <Text style={styles.schedAmt}>{formatCurrency(s.amount)}</Text>
            </View>
          ))}
        </Animated.View>
      )}

      <Animated.View entering={FadeInDown.delay(220).duration(320)} style={styles.goalCard}>
        <Text style={styles.kicker}>APARTMENT READY</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${apartmentPct}%` }]} />
        </View>
        <Text style={styles.goalText}>
          {apartmentPrev}% → {apartmentPct}% this week. Based on habits that typically support future
          rental applications.
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(260).duration(320)} style={styles.actionBlock}>
        <Text style={styles.actionHeadline}>
          {recommendedPaymentAmount > 0
            ? recommendedPaymentReason
            : `You're finishing the week in ${pulseStatus} Pulse. No payment needed.`}
        </Text>
        <Pressable style={styles.actionBtn} onPress={() => payNow(payAmount)}>
          <Text style={styles.actionText}>Pay {formatCurrency(payAmount)} now</Text>
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300).duration(320)}>
        <Pressable style={styles.demoCta} onPress={() => navigation.navigate('WalletDemo')}>
          <View style={styles.demoCtaDot} />
          <Text style={styles.demoCtaTitle}>Tap to Pay Demo</Text>
          <Text style={styles.demoCtaChevron}>›</Text>
        </Pressable>
      </Animated.View>
    </ScreenContainer>
  );
}

function Tag({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.tag, { borderColor: `${color}55`, backgroundColor: `${color}14` }]}>
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.lg,
    alignItems: 'flex-start',
  },
  heroBig: {
    fontSize: 52,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -2,
    lineHeight: 56,
    fontVariant: ['tabular-nums'],
  },
  heroLabel: { ...typography.body, color: colors.textTertiary },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
  tag: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1 },
  tagText: { ...typography.caption, fontWeight: '600' },

  block: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: 8,
  },
  kicker: { ...typography.micro, color: colors.textTertiary },
  item: { ...typography.body, color: colors.textSecondary },
  schedRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  schedAmt: { ...typography.bodyEmphasis, color: colors.textPrimary, fontVariant: ['tabular-nums'] },

  goalCard: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  track: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.07)', overflow: 'hidden', marginTop: spacing.sm },
  fill: { height: '100%', borderRadius: 3, backgroundColor: colors.syfYellow },
  goalText: { ...typography.caption, color: colors.textSecondary, marginTop: 8, lineHeight: 18 },

  actionBlock: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 14, 0.35)',
    backgroundColor: 'rgba(255, 194, 14, 0.08)',
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: 12,
  },
  actionHeadline: { ...typography.bodyEmphasis, color: colors.textPrimary },
  actionBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: colors.syfYellow,
  },
  actionText: { ...typography.caption, color: '#1A1206', fontWeight: '700' },

  demoCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: spacing.lg,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
  },
  demoCtaDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.semantic.info },
  demoCtaTitle: { ...typography.caption, color: colors.textSecondary, fontWeight: '600', flex: 1 },
  demoCtaChevron: { ...typography.subheading, color: colors.semantic.info },
});
