import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/theme';
import { useStore } from '@/state/store';
import { formatCurrency, formatRelativeTime } from '@/lib/format';
import type { AppStackParamList } from '@/navigation/types';
import type { PurchaseKind, SwipeClass } from '@/state/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;

type DemoItem = { kind: PurchaseKind; label: string; sub: string; tone: SwipeClass };

const DEMO_ITEMS: DemoItem[] = [
  { kind: 'coffee', label: 'Coffee', sub: 'Neutral · $6.40', tone: 'Neutral' },
  { kind: 'uconn', label: 'UConn Gameday', sub: 'Ticket + pretzel & soda · $31.50', tone: 'Neutral' },
  { kind: 'bookstore', label: 'Campus Bookstore', sub: 'Smart · $86.00', tone: 'Smart' },
  { kind: 'target', label: 'Target Run', sub: 'Neutral · $48.00', tone: 'Neutral' },
  { kind: 'spotify', label: 'Spotify', sub: 'Neutral · $10.99', tone: 'Neutral' },
  { kind: 'nightout', label: 'Night Out', sub: 'Stretch · $76.40', tone: 'Stretch' },
  { kind: 'delivery', label: 'Food Delivery', sub: 'x3 → pace warning', tone: 'Stretch' },
  { kind: 'risk', label: 'Unplanned Purchase', sub: 'Optional · $120.00', tone: 'Risk' },
];

function swipeColor(s?: SwipeClass): string {
  switch (s) {
    case 'Smart':
      return colors.semantic.healthy;
    case 'Neutral':
      return colors.semantic.info;
    case 'Stretch':
      return colors.syfYellow;
    case 'Risk':
      return colors.semantic.urgent;
    default:
      return colors.textTertiary;
  }
}

export function ActivityScreen() {
  const navigation = useNavigation<Nav>();
  const transactions = useStore((s) => s.transactions);
  const addDemoPurchase = useStore((s) => s.addDemoPurchase);
  const resetDemo = useStore((s) => s.resetDemo);
  const deliveryCount = useStore((s) => s.deliveryCount);

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title="Activity" kicker="TRANSACTIONS" />

      {/* Premium wallet entry point */}
      <Animated.View entering={FadeInDown.delay(20).duration(300)}>
        <Pressable style={styles.walletCta} onPress={() => navigation.navigate('WalletDemo')}>
          <View style={{ flex: 1 }}>
            <Text style={styles.walletCtaTitle}>Tap to Pay Demo</Text>
            <Text style={styles.walletCtaSub}>Pay with your Pulse card and watch it react in real time.</Text>
          </View>
          <Text style={styles.walletCtaChevron}>›</Text>
        </Pressable>
      </Animated.View>

      {/* Purchase Simulator — each tap changes real state and fires a notification */}
      <Animated.View entering={FadeInDown.delay(40).duration(300)} style={styles.demoCard}>
        <Text style={styles.demoKicker}>PURCHASE SIMULATOR</Text>
        <Text style={styles.demoIntro}>Choose a demo purchase to see how Pulse reacts in real time.</Text>
        <View style={styles.demoGrid}>
          {DEMO_ITEMS.map((item) => (
            <Pressable
              key={item.kind}
              style={styles.demoBtn}
              onPress={() => addDemoPurchase(item.kind)}
            >
              <View style={styles.demoLabelRow}>
                <View style={[styles.toneDot, { backgroundColor: swipeColor(item.tone) }]} />
                <Text style={styles.demoLabel}>{item.label}</Text>
              </View>
              <Text style={styles.demoSub}>
                {item.kind === 'delivery' && deliveryCount > 0
                  ? `${deliveryCount} this week · pace building`
                  : item.sub}
              </Text>
            </Pressable>
          ))}
          <Pressable style={[styles.demoBtn, styles.resetBtn]} onPress={() => resetDemo()}>
            <View style={styles.demoLabelRow}>
              <View style={[styles.toneDot, { backgroundColor: colors.textTertiary }]} />
              <Text style={styles.demoLabel}>Reset</Text>
            </View>
            <Text style={styles.demoSub}>Restart the demo</Text>
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(300)} style={styles.subtitleWrap}>
        <Text style={styles.subtitle}>Tap any transaction to open its full Purchase Impact.</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(320)} style={styles.list}>
        {transactions.map((t, i) => {
          const isPayment = t.amount < 0;
          return (
            <View key={t.id}>
              {i > 0 && <View style={styles.divider} />}
              <Pressable
                style={styles.row}
                onPress={() =>
                  t.impact ? navigation.navigate('PurchaseImpact', { transactionId: t.id }) : undefined
                }
              >
                <View style={styles.rowTop}>
                  <Text style={styles.merchant}>{t.merchant}</Text>
                  <Text style={[styles.amount, isPayment && { color: colors.semantic.healthy }]}>
                    {isPayment ? '+' : '-'}
                    {formatCurrency(Math.abs(t.amount)).replace('-', '')}
                  </Text>
                </View>
                <View style={styles.rowMeta}>
                  <Text style={styles.when}>{formatRelativeTime(t.occurredAt)}</Text>
                  {t.swipeClass ? (
                    <Text style={[styles.swipe, { color: swipeColor(t.swipeClass) }]}>
                      {t.swipeClass} Swipe →
                    </Text>
                  ) : (
                    <Text style={styles.swipeMuted}>{isPayment ? 'Payment' : 'Purchase'}</Text>
                  )}
                </View>
              </Pressable>
            </View>
          );
        })}
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  demoCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
    gap: spacing.sm,
  },
  walletCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(94, 200, 255, 0.08)',
    padding: spacing.md,
  },
  walletCtaTitle: { ...typography.heading, color: colors.textPrimary },
  walletCtaSub: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  walletCtaChevron: { ...typography.title, color: colors.semantic.info },

  demoKicker: { ...typography.micro, color: colors.semantic.info },
  demoIntro: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  demoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.xs },
  demoBtn: {
    width: '48.5%',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  resetBtn: { backgroundColor: 'rgba(255,255,255,0.02)' },
  demoLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  toneDot: { width: 7, height: 7, borderRadius: 4 },
  demoLabel: { ...typography.bodyEmphasis, color: colors.textPrimary },
  demoSub: { ...typography.caption, color: colors.textTertiary, marginTop: 3 },

  subtitleWrap: { marginTop: spacing.sm, marginBottom: spacing.xs },
  subtitle: { ...typography.caption, color: colors.textSecondary },

  list: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    overflow: 'hidden',
    paddingVertical: spacing.xs,
  },
  row: { paddingHorizontal: spacing.md, paddingVertical: 12 },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  merchant: { ...typography.bodyEmphasis, color: colors.textPrimary },
  amount: { ...typography.bodyEmphasis, color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  rowMeta: { marginTop: 3, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  when: { ...typography.caption, color: colors.textTertiary },
  swipe: { ...typography.caption, fontWeight: '600' },
  swipeMuted: { ...typography.caption, color: colors.textTertiary },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: spacing.md, backgroundColor: colors.line },
});
