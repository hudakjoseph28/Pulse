import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/theme';
import { formatCurrency } from '@/lib/format';
import { useStore } from '@/state/store';
import type { AppStackParamList } from '@/navigation/types';
import type { SwipeClass } from '@/state/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;
type Rt = RouteProp<AppStackParamList, 'PurchaseImpact'>;

function swipeColor(s: SwipeClass): string {
  switch (s) {
    case 'Smart':
      return colors.semantic.healthy;
    case 'Neutral':
      return colors.semantic.info;
    case 'Stretch':
      return colors.syfYellow;
    case 'Risk':
      return colors.semantic.urgent;
  }
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

export function PurchaseImpactScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const tx = useStore((s) => s.transactions.find((t) => t.id === route.params.transactionId));
  const openLumen = useStore((s) => s.openLumen);

  if (!tx || !tx.impact) {
    return (
      <ScreenContainer noTabClearance>
        <ScreenHeader title="Purchase Impact" />
        <Text style={styles.empty}>This transaction has no Pulse breakdown yet.</Text>
      </ScreenContainer>
    );
  }

  const im = tx.impact;
  const sc = swipeColor(im.swipeClass);
  // Corrective flow only for Stretch/Risk or a Pulse that worsened.
  const needsCorrection =
    im.swipeClass === 'Stretch' ||
    im.swipeClass === 'Risk' ||
    im.pulseTo === 'Caution' ||
    im.pulseTo === 'At Risk';

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title="Purchase Impact" kicker="PULSE INTERPRETATION" />

      {/* Header */}
      <Animated.View entering={FadeInDown.delay(40).duration(300)} style={styles.head}>
        <Text style={styles.merchant}>{tx.merchant}</Text>
        <Text style={styles.amount}>{formatCurrency(Math.abs(tx.amount))}</Text>
        <Text style={styles.category}>{im.categoryLabel}</Text>
        <View style={[styles.swipePill, { borderColor: sc, backgroundColor: `${sc}1A` }]}>
          <Text style={[styles.swipePillText, { color: sc }]}>{im.swipeClass} Swipe</Text>
        </View>
      </Animated.View>

      {/* Pulse + credit effects */}
      <Animated.View entering={FadeInDown.delay(90).duration(300)} style={styles.card}>
        <Row label="Pulse impact" value={`${im.pulseFrom} → ${im.pulseTo}`} />
        <View style={styles.divider} />
        <Row label="Utilization" value={`${im.utilBeforePct}% → ${im.utilAfterPct}%`} />
        <View style={styles.divider} />
        <Row label="Category pace" value="" />
        <Text style={styles.paceText}>{im.categoryPace}</Text>
      </Animated.View>

      {/* Reward impact */}
      <Animated.View entering={FadeInDown.delay(140).duration(300)} style={styles.card}>
        <Text style={styles.cardKicker}>REWARD IMPACT</Text>
        <Text style={styles.rewardLine}>
          <Text style={styles.rewardEm}>+{im.rewardPoints} points</Text>
          <Text style={styles.rewardMuted}>  ·  {im.rewardIfEarly} base × Gold 1.8x reward power</Text>
        </Text>
      </Animated.View>

      {/* Suggested action — corrective for Stretch/Risk, calm for Smart/Neutral */}
      {needsCorrection ? (
        <Animated.View entering={FadeInDown.delay(190).duration(300)} style={styles.actionCard}>
          <Text style={styles.actionKicker}>SUGGESTED ACTION</Text>
          <Text style={styles.actionText}>{im.suggestedAction}</Text>
          <View style={styles.actionButtons}>
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => navigation.navigate('PayInParts')}>
              <Text style={styles.btnPrimaryText}>Pay in Parts</Text>
            </Pressable>
            <Pressable style={styles.btn} onPress={() => navigation.navigate('RankDetail')}>
              <Text style={styles.btnText}>View Rank</Text>
            </Pressable>
          </View>
        </Animated.View>
      ) : (
        <Animated.View entering={FadeInDown.delay(190).duration(300)} style={styles.calmCard}>
          <Text style={styles.calmKicker}>NO ACTION NEEDED</Text>
          <Text style={styles.calmText}>{im.suggestedAction}</Text>
          <Pressable style={[styles.btn, styles.calmBtn]} onPress={() => navigation.navigate('RankDetail')}>
            <Text style={styles.btnText}>View Rank</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* Lumen explanation */}
      <Animated.View entering={FadeInDown.delay(240).duration(300)} style={styles.lumenCard}>
        <Text style={styles.lumenKicker}>LUMEN</Text>
        <Text style={styles.lumenText}>{im.lumen}</Text>
        <Pressable
          style={styles.lumenAsk}
          onPress={() => openLumen({ surface: 'purchaseImpact', transactionId: tx.id })}
        >
          <Text style={styles.lumenAskText}>Ask Lumen about this →</Text>
        </Pressable>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  empty: { ...typography.body, color: colors.textSecondary, marginTop: spacing.md },
  head: { alignItems: 'flex-start', gap: 4, marginBottom: spacing.xs },
  merchant: { ...typography.heading, color: colors.textPrimary },
  amount: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -1.4,
    lineHeight: 44,
    fontVariant: ['tabular-nums'],
  },
  category: { ...typography.caption, color: colors.textTertiary },
  swipePill: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  swipePillText: { ...typography.caption, fontWeight: '700' },

  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
  },
  cardKicker: { ...typography.micro, color: colors.textTertiary, marginBottom: spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  rowLabel: { ...typography.body, color: colors.textTertiary },
  rowValue: { ...typography.bodyEmphasis, color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  paceText: { ...typography.body, color: colors.textSecondary, marginTop: 2 },

  rewardLine: { marginTop: 2 },
  rewardEm: { ...typography.subheading, color: colors.semantic.healthy },
  rewardMuted: { ...typography.body, color: colors.textTertiary },

  actionCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 14, 0.3)',
    backgroundColor: 'rgba(255, 194, 14, 0.06)',
    padding: spacing.md,
    gap: spacing.sm,
  },
  actionKicker: { ...typography.micro, color: colors.syfYellow },
  actionText: { ...typography.body, color: colors.textPrimary },
  actionButtons: { flexDirection: 'row', gap: 8, marginTop: 4 },
  btn: {
    flex: 1,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 11,
    alignItems: 'center',
  },
  btnPrimary: { backgroundColor: colors.syfYellow, borderColor: colors.syfYellow },
  btnPrimaryText: { ...typography.caption, color: '#1A1206', fontWeight: '700' },
  btnText: { ...typography.caption, color: colors.textPrimary, fontWeight: '600' },

  calmCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
    gap: spacing.sm,
  },
  calmKicker: { ...typography.micro, color: colors.semantic.healthy },
  calmText: { ...typography.body, color: colors.textSecondary },
  calmBtn: { alignSelf: 'flex-start', paddingHorizontal: spacing.md },

  lumenCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(0, 115, 230, 0.10)',
    padding: spacing.md,
  },
  lumenKicker: { ...typography.micro, color: colors.semantic.info },
  lumenText: { ...typography.body, color: colors.textSecondary, marginTop: 6, lineHeight: 22 },
  lumenAsk: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(94,200,255,0.4)',
    backgroundColor: 'rgba(94,200,255,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  lumenAskText: { ...typography.caption, color: colors.semantic.info, fontWeight: '700' },
});
