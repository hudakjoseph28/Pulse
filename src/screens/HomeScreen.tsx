import React, { useMemo, useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { CardArt } from '@/components/CardArt';
import { RankEmblem } from '@/components/RankEmblem';
import { colors, radius, spacing, typography } from '@/theme';
import { formatCurrency } from '@/lib/format';
import { useStore } from '@/state/store';
import { nextRank, rankColor } from '@/state/rank';
import type { AppStackParamList } from '@/navigation/types';
import type { PulseStatus } from '@/state/types';
import { PULSE_WEBSITE_URL } from '@/config/website';

type HomeNav = NativeStackNavigationProp<AppStackParamList>;

function greetingFor(date: Date): string {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function pulseTone(status: PulseStatus): string {
  switch (status) {
    case 'Strong':
      return colors.semantic.info;
    case 'Steady':
      return '#99D7FF';
    case 'Caution':
      return colors.syfYellow;
    case 'At Risk':
      return colors.semantic.urgent;
  }
}

export function HomeScreen() {
  const navigation = useNavigation<HomeNav>();
  const firstName = useStore((s) => s.firstName);
  const creditLimit = useStore((s) => s.creditLimit);
  const currentBalance = useStore((s) => s.currentBalance);
  const available = useStore((s) => s.available());
  const utilPct = useStore((s) => s.utilizationPct());
  const pulseStatus = useStore((s) => s.pulseStatus);
  const pulseDetail = useStore((s) => s.pulseDetail);
  const minimumDue = useStore((s) => s.minimumDue);
  const statementCloseLabel = useStore((s) => s.statementCloseLabel);
  const dueDateLabel = useStore((s) => s.dueDateLabel);
  const recommendedPaymentReason = useStore((s) => s.recommendedPaymentReason);
  const recommendedPaymentAmount = useStore((s) => s.recommendedPaymentAmount);
  const latestNotification = useStore((s) => s.latestNotification);
  const todayInsight = useStore((s) => s.todayInsight);
  const currentRank = useStore((s) => s.currentRank);
  const rankProgress = useStore((s) => s.rankProgress);
  const rewardMultiplier = useStore((s) => s.rewardMultiplier);
  const onTimeStreakMonths = useStore((s) => s.onTimeStreakMonths);
  const interestCarried = useStore((s) => s.interestCarried);
  const settledCard = useStore((s) => s.settledCard);
  const transactions = useStore((s) => s.transactions);
  const payNow = useStore((s) => s.payNow);
  const openLumen = useStore((s) => s.openLumen);

  const [mirrorOpen, setMirrorOpen] = useState(false);

  const greeting = useMemo(() => greetingFor(new Date()), []);
  const tone = pulseTone(pulseStatus);
  const next = nextRank(currentRank);
  const atRisk = pulseStatus === 'At Risk';
  // Navigate to the most recent transaction that actually has a Pulse breakdown.
  const latestImpactTxId = useMemo(
    () => transactions.find((t) => t.impact)?.id,
    [transactions],
  );
  const payNowAmount = recommendedPaymentAmount > 0 ? recommendedPaymentAmount : minimumDue;

  return (
    <ScreenContainer contentStyle={styles.scroll} noTabClearance>
      {/* Top — greeting + Pulse status */}
      <Animated.View entering={FadeInDown.duration(300)} style={styles.top}>
        <Pressable onLongPress={() => setMirrorOpen(true)} delayLongPress={260}>
          <Text style={styles.greeting}>
            {greeting}, {firstName.split(' ')[0]}.
          </Text>
        </Pressable>
        <Text style={[styles.pulseStatus, { color: tone }]}>Pulse: {pulseStatus}</Text>
        <Text style={styles.pulseDetail}>{pulseDetail}</Text>
      </Animated.View>

      {/* Hero card */}
      <Animated.View entering={FadeInDown.delay(70).duration(340)} style={styles.cardSlot}>
        <CardArt firstName={firstName} settled={settledCard} />
        <Pressable
          style={styles.learnMoreBtn}
          onPress={() => Linking.openURL(PULSE_WEBSITE_URL).catch(() => {})}
          accessibilityRole="link"
          accessibilityLabel="Learn more about Pulse by Synchrony"
        >
          <Text style={styles.learnMoreText}>Learn more</Text>
          <Text style={styles.learnMoreChevron}>›</Text>
        </Pressable>
      </Animated.View>

      {/* Balance + Payment block — most important section */}
      <Animated.View
        entering={FadeInDown.delay(120).duration(340)}
        style={[styles.payBlock, atRisk && styles.payBlockAtRisk]}
      >
        <Text style={styles.kicker}>CURRENT BALANCE</Text>
        <Text style={styles.balance}>{formatCurrency(currentBalance)}</Text>
        <Text style={styles.availLine}>
          <Text style={[styles.availEm, available < 0 && { color: colors.semantic.urgent }]}>
            {formatCurrency(available)}
          </Text>
          <Text style={styles.availMuted}> available of {formatCurrency(creditLimit)} · {utilPct}% utilization</Text>
        </Text>

        <View style={styles.payRow}>
          <Pressable
            style={[styles.payBtn, styles.payPrimary, atRisk && styles.payPrimaryAtRisk]}
            onPress={() => payNow(payNowAmount)}
          >
            <Text style={[styles.payPrimaryText, atRisk && { color: colors.textPrimary }]}>
              {atRisk ? `Pay ${formatCurrency(payNowAmount)}` : 'Pay Now'}
            </Text>
          </Pressable>
          <Pressable style={styles.payBtn} onPress={() => navigation.navigate('PayInParts')}>
            <Text style={styles.payText}>Pay in Parts</Text>
          </Pressable>
          <Pressable style={styles.payBtn} onPress={() => navigation.navigate('PayInParts')}>
            <Text style={styles.payText}>Schedule</Text>
          </Pressable>
        </View>

        <View style={styles.detailGrid}>
          <View style={styles.detailCol}>
            <Text style={styles.detailLabel}>Minimum due</Text>
            <Text style={styles.detailValue}>{formatCurrency(minimumDue)}</Text>
          </View>
          <View style={styles.detailCol}>
            <Text style={styles.detailLabel}>Statement closes</Text>
            <Text style={styles.detailValue}>{statementCloseLabel}</Text>
          </View>
          <View style={styles.detailCol}>
            <Text style={styles.detailLabel}>Due date</Text>
            <Text style={styles.detailValue}>{dueDateLabel}</Text>
          </View>
        </View>

        <View style={styles.recommend}>
          <View style={[styles.recommendDot, atRisk && { backgroundColor: colors.semantic.urgent }]} />
          <Text style={styles.recommendText}>{recommendedPaymentReason}</Text>
        </View>
      </Animated.View>

      {/* Tap to Pay Demo entry — compact, unobtrusive */}
      <Animated.View entering={FadeInDown.delay(150).duration(320)}>
        <Pressable style={styles.walletCta} onPress={() => navigation.navigate('WalletDemo')}>
          <View style={styles.walletCtaDot} />
          <Text style={styles.walletCtaTitle}>Tap to Pay Demo</Text>
          <Text style={styles.walletCtaChevron}>›</Text>
        </Pressable>
      </Animated.View>

      {/* Latest Purchase Impact — tap to expand to full screen */}
      {latestNotification && (
        <Animated.View entering={FadeInDown.delay(170).duration(320)}>
          <Pressable
            style={[styles.impactCard, atRisk && styles.impactCardAtRisk]}
            onPress={() =>
              latestImpactTxId && navigation.navigate('PurchaseImpact', { transactionId: latestImpactTxId })
            }
          >
            <View style={styles.impactHead}>
              <Text style={styles.kicker}>LATEST PURCHASE IMPACT</Text>
              {latestNotification.swipeClass && (
                <Text style={[styles.swipeTag, { color: tone }]}>{latestNotification.swipeClass} Swipe</Text>
              )}
            </View>
            <Text style={styles.impactTitle}>{latestNotification.title}</Text>
            <Text style={styles.impactBody}>{latestNotification.body}</Text>
            <Text style={styles.impactCta}>See full impact →</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* Rank identity block — prominent */}
      <Animated.View entering={FadeInDown.delay(210).duration(320)}>
        <Pressable style={styles.rankCard} onPress={() => navigation.navigate('RankDetail')}>
          <RankEmblem level={currentRank} progress={rankProgress} size={76} />
          <View style={styles.rankInfo}>
            <Text style={[styles.rankName, { color: rankColor(currentRank) }]}>{currentRank} Rank</Text>
            <Text style={styles.rankMult}>{rewardMultiplier.toFixed(1)}x reward power</Text>
            <Text style={styles.rankMeta}>
              {onTimeStreakMonths}-month on-time streak · {formatCurrency(interestCarried)} interest this cycle
            </Text>
            {next && (
              <Text style={styles.rankNext}>
                {Math.round(rankProgress * 100)}% to {next} →
              </Text>
            )}
          </View>
        </Pressable>
      </Animated.View>

      {/* Lumen — single calm observation + contextual actions */}
      <Animated.View entering={FadeInDown.delay(250).duration(320)} style={styles.lumenCard}>
        <View style={styles.lumenHead}>
          <View style={styles.lumenMark}>
            <Text style={styles.lumenMarkL}>L</Text>
          </View>
          <Text style={styles.lumenKicker}>LUMEN</Text>
        </View>
        <Text style={styles.lumenBody}>{todayInsight.body}</Text>
        <View style={styles.lumenActions}>
          <Pressable style={styles.lumenBtnPrimary} onPress={() => openLumen({ surface: 'home' })}>
            <Text style={styles.lumenBtnPrimaryText}>Ask Lumen</Text>
          </Pressable>
          <Pressable style={styles.lumenBtn} onPress={() => navigation.navigate('PayInParts')}>
            <Text style={styles.lumenBtnText}>Build plan</Text>
          </Pressable>
          <Pressable style={styles.lumenBtn} onPress={() => openLumen({ surface: 'home' })}>
            <Text style={styles.lumenBtnText}>Explain Pulse</Text>
          </Pressable>
        </View>
      </Animated.View>

      {/* Quick actions row */}
      <Animated.View entering={FadeInDown.delay(290).duration(320)} style={styles.quickRow}>
        <QuickAction label="Activity" onPress={() => navigation.navigate('Activity')} />
        <QuickAction label="Insights" onPress={() => navigation.navigate('PulseInsights')} />
        <QuickAction label="Rewards" onPress={() => navigation.navigate('Rewards')} />
        <QuickAction label="Recap" onPress={() => navigation.navigate('WeeklyRecap')} />
      </Animated.View>

      {/* Future Self Mirror */}
      <Modal visible={mirrorOpen} transparent animationType="fade" onRequestClose={() => setMirrorOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setMirrorOpen(false)} />
          <View style={styles.mirrorCard}>
            <Text style={styles.kicker}>FUTURE SELF MIRROR</Text>
            <Text style={styles.mirrorHeadline}>
              If you keep this up, by graduation your available credit could be $2,840 higher than average.
            </Text>
            <Text style={styles.mirrorBody}>
              This is not a prediction. It reflects what your habits are already building.
            </Text>
            <Pressable onPress={() => setMirrorOpen(false)} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

function QuickAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.quickBtn} onPress={onPress}>
      <Text style={styles.quickText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.md },
  top: { gap: 4, marginTop: spacing.sm },
  greeting: { ...typography.body, color: colors.textTertiary },
  pulseStatus: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1.3,
    lineHeight: 44,
  },
  pulseDetail: { ...typography.body, color: colors.textSecondary },
  cardSlot: { alignItems: 'center', gap: 2 },
  issuerLine: { ...typography.micro, color: colors.textMuted, marginTop: 4, textAlign: 'center' },
  learnMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 0,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(0, 115, 230, 0.28)',
    backgroundColor: 'rgba(0, 115, 230, 0.08)',
  },
  learnMoreText: {
    ...typography.caption,
    color: colors.syfBlueElectric,
    fontWeight: '600',
  },
  learnMoreChevron: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.syfBlueGlow,
    marginTop: -1,
  },

  payBlock: {
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    gap: spacing.sm,
  },
  payBlockAtRisk: {
    borderColor: 'rgba(255, 94, 91, 0.45)',
    backgroundColor: 'rgba(255, 94, 91, 0.07)',
  },
  kicker: { ...typography.micro, color: colors.textTertiary },
  balance: {
    fontSize: 44,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -1.5,
    lineHeight: 48,
    fontVariant: ['tabular-nums'],
  },
  availLine: { ...typography.body },
  availEm: { color: colors.textPrimary, fontWeight: '600' },
  availMuted: { color: colors.textTertiary },
  payRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  payBtn: {
    flex: 1,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  payPrimary: {
    backgroundColor: colors.syfYellow,
    borderColor: colors.syfYellow,
  },
  payPrimaryAtRisk: {
    backgroundColor: colors.semantic.urgent,
    borderColor: colors.semantic.urgent,
  },
  payPrimaryText: { ...typography.caption, color: '#1A1206', fontWeight: '700' },
  payText: { ...typography.caption, color: colors.textPrimary, fontWeight: '600' },
  detailGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  detailCol: { gap: 2 },
  detailLabel: { ...typography.micro, color: colors.textTertiary, letterSpacing: 0.6 },
  detailValue: { ...typography.bodyEmphasis, color: colors.textPrimary },
  recommend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  recommendDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.syfYellow },
  recommendText: { ...typography.caption, color: colors.textSecondary, flex: 1 },

  walletCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(94, 200, 255, 0.06)',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  walletCtaDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.semantic.info },
  walletCtaTitle: { ...typography.caption, color: colors.textSecondary, fontWeight: '600', flex: 1 },
  walletCtaChevron: { ...typography.subheading, color: colors.semantic.info },

  impactCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.03)',
    gap: 6,
  },
  impactCardAtRisk: {
    borderColor: 'rgba(255, 94, 91, 0.3)',
  },
  impactHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  swipeTag: { ...typography.caption, fontWeight: '700' },
  impactTitle: { ...typography.bodyEmphasis, color: colors.textPrimary },
  impactBody: { ...typography.body, color: colors.textSecondary },
  impactCta: { ...typography.caption, color: colors.semantic.info, fontWeight: '600', marginTop: 2 },

  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  rankInfo: { flex: 1, gap: 2 },
  rankName: { ...typography.heading },
  rankMult: { ...typography.bodyEmphasis, color: colors.textPrimary },
  rankMeta: { ...typography.caption, color: colors.textTertiary, marginTop: 2 },
  rankNext: { ...typography.caption, color: colors.semantic.info, fontWeight: '600', marginTop: 4 },

  lumenCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
  },
  lumenHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lumenMark: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(94,200,255,0.4)',
    backgroundColor: 'rgba(94,200,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lumenMarkL: { fontSize: 12, fontWeight: '700', color: colors.semantic.info },
  lumenKicker: { ...typography.micro, color: colors.semantic.info },
  lumenBody: { ...typography.body, color: colors.textSecondary, marginTop: 8 },
  lumenActions: { flexDirection: 'row', gap: 8, marginTop: spacing.sm },
  lumenBtnPrimary: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(94,200,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(94,200,255,0.4)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  lumenBtnPrimaryText: { ...typography.caption, color: colors.semantic.info, fontWeight: '700' },
  lumenBtn: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  lumenBtnText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },

  quickRow: { flexDirection: 'row', gap: 8 },
  quickBtn: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  quickText: { ...typography.caption, color: colors.textPrimary, fontWeight: '600' },

  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    padding: spacing.lg,
  },
  mirrorCard: {
    width: '100%',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: '#07152F',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  mirrorHeadline: { ...typography.heading, color: colors.textPrimary, marginTop: spacing.xs },
  mirrorBody: { ...typography.body, color: colors.textSecondary },
  closeBtn: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  closeText: { ...typography.caption, color: colors.textPrimary },
});
