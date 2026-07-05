import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SyfBarMark } from '@/components/SynchronyMark';
import { colors, radius, spacing, typography, shadow } from '@/theme';
import { formatCurrency } from '@/lib/format';
import { useStore } from '@/state/store';
import type { PurchaseKind } from '@/state/types';

type Scenario = { kind: PurchaseKind; merchant: string; amount: number; category: string };

// Main demo path first (UConn Gameday, Bookstore, Night Out, Food Delivery); the
// Unplanned Purchase stays available only as an optional edge case, last.
const SCENARIOS: Scenario[] = [
  { kind: 'uconn', merchant: 'UConn Gameday', amount: 31.5, category: 'Entertainment' },
  { kind: 'bookstore', merchant: 'Campus Bookstore', amount: 86, category: 'Education' },
  { kind: 'nightout', merchant: 'Night Out', amount: 76.4, category: 'Going Out' },
  { kind: 'delivery', merchant: 'Food Delivery', amount: 28.9, category: 'Food Delivery' },
  { kind: 'target', merchant: 'Target Run', amount: 48, category: 'Essentials' },
  { kind: 'spotify', merchant: 'Spotify', amount: 10.99, category: 'Subscriptions' },
  { kind: 'risk', merchant: 'Unplanned Purchase', amount: 120, category: 'Unplanned' },
];

export function WalletDemoScreen() {
  const navigation = useNavigation();
  const addDemoPurchase = useStore((s) => s.addDemoPurchase);
  const [selectedKind, setSelectedKind] = useState<PurchaseKind>('uconn');
  const [confirmed, setConfirmed] = useState(false);

  const scenario = SCENARIOS.find((s) => s.kind === selectedKind)!;

  const confirm = () => {
    if (confirmed) return;
    // Wallet Demo fires a REAL iOS local notification (proof-of-concept).
    addDemoPurchase(scenario.kind, 'wallet');
    setConfirmed(true);
    // Return to where the user came from — background the app to see the
    // system notification drop in most realistically.
    setTimeout(() => navigation.goBack(), 1100);
  };

  return (
    <ScreenContainer noTabClearance scroll>
      <ScreenHeader title="Tap to Pay Demo" kicker="PULSE BY SYNCHRONY" />
      <Text style={styles.subtitle}>Choose a purchase and confirm with Pulse.</Text>

      {/* 1 · Card stack — Pulse selected on top */}
      <Animated.View entering={FadeIn.duration(320)} style={styles.stack}>
        <View style={[styles.miniCard, styles.cardBack, styles.studentCard]}>
          <Text style={styles.miniLabelMuted}>STUDENT ID</Text>
        </View>
        <View style={[styles.miniCard, styles.cardMid, styles.debitCard]}>
          <Text style={styles.miniLabelMuted}>DEBIT · placeholder</Text>
        </View>
        <View style={[styles.miniCard, styles.cardFront, shadow.blueGlow]}>
          <LinearGradient
            colors={['#0A1F47', '#06122B', '#030814']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.pulseCardTop}>
            <Text style={styles.pulseCardName}>Pulse by Synchrony</Text>
            <View style={styles.selectedPill}>
              <Text style={styles.selectedPillText}>SELECTED</Text>
            </View>
          </View>
          <View style={styles.pulseCardBottom}>
            <Text style={styles.pulseCardNumber}>•••• •••• •••• 3392</Text>
            <SyfBarMark height={26} />
          </View>
        </View>
      </Animated.View>

      {/* 2 · Purchase selector — readable two-column grid, nothing clipped */}
      <Animated.View entering={FadeInDown.delay(60).duration(300)}>
        <Text style={styles.pickerKicker}>CHOOSE A PURCHASE</Text>
        <View style={styles.grid}>
          {SCENARIOS.map((s) => {
            const active = s.kind === selectedKind;
            return (
              <Pressable
                key={s.kind}
                style={[styles.gridItem, active && styles.gridItemActive]}
                onPress={() => setSelectedKind(s.kind)}
              >
                <Text style={[styles.gridMerchant, active && styles.gridMerchantActive]} numberOfLines={1}>
                  {s.merchant}
                </Text>
                <Text style={styles.gridAmount}>{formatCurrency(s.amount)}</Text>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>

      {/* 3 · Selected purchase preview — clean, no impact shown pre-purchase */}
      <Animated.View entering={FadeInDown.delay(100).duration(300)} style={styles.previewCard}>
        <Text style={styles.kicker}>PURCHASE</Text>
        <View style={styles.previewRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.previewName}>{scenario.merchant}</Text>
            <Text style={styles.previewCategory}>{scenario.category}</Text>
          </View>
          <Text style={styles.previewAmount}>{formatCurrency(scenario.amount)}</Text>
        </View>
      </Animated.View>

      {/* 4 · Confirm */}
      <Animated.View entering={FadeInDown.delay(140).duration(300)}>
        <Pressable
          style={[styles.confirm, confirmed && styles.confirmDone]}
          onPress={confirm}
          disabled={confirmed}
        >
          <Text style={styles.confirmText}>
            {confirmed
              ? 'Purchase confirmed ✓'
              : `Confirm Purchase · ${formatCurrency(scenario.amount)}`}
          </Text>
        </Pressable>
        <Text style={styles.disclaimer}>Demo purchase only. Pulse will notify you after confirmation.</Text>
      </Animated.View>
    </ScreenContainer>
  );
}

const CARD_H = 150;

const styles = StyleSheet.create({
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: -spacing.xs },

  stack: { height: CARD_H + 44 },
  miniCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: CARD_H,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
    padding: spacing.md,
  },
  cardBack: { top: 44, transform: [{ scale: 0.9 }] },
  cardMid: { top: 22, transform: [{ scale: 0.95 }] },
  cardFront: { top: 0, borderColor: colors.glassBorder, justifyContent: 'space-between' },
  studentCard: { backgroundColor: '#132238' },
  debitCard: { backgroundColor: '#0E1B30' },
  miniLabelMuted: { ...typography.micro, color: colors.textMuted },

  pulseCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  pulseCardName: { ...typography.subheading, color: colors.textPrimary },
  selectedPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(94,200,255,0.45)',
    backgroundColor: 'rgba(94,200,255,0.14)',
  },
  selectedPillText: { ...typography.micro, color: colors.semantic.info, fontWeight: '700' },
  pulseCardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  pulseCardNumber: { ...typography.body, color: colors.textSecondary, letterSpacing: 1.5, fontVariant: ['tabular-nums'] },

  pickerKicker: { ...typography.micro, color: colors.textTertiary, marginBottom: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridItem: {
    width: '48%',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 3,
  },
  gridItemActive: { borderColor: colors.glassHighlight, backgroundColor: 'rgba(94,200,255,0.10)' },
  gridMerchant: { ...typography.bodyEmphasis, color: colors.textSecondary },
  gridMerchantActive: { color: colors.textPrimary },
  gridAmount: { ...typography.caption, color: colors.textTertiary, fontVariant: ['tabular-nums'] },

  previewCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
    gap: spacing.sm,
  },
  kicker: { ...typography.micro, color: colors.textTertiary },
  previewRow: { flexDirection: 'row', alignItems: 'center' },
  previewName: { ...typography.heading, color: colors.textPrimary },
  previewCategory: { ...typography.caption, color: colors.textTertiary, marginTop: 2 },
  previewAmount: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },

  confirm: {
    marginTop: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.syfYellow,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  confirmDone: { backgroundColor: colors.semantic.healthy },
  confirmText: { ...typography.bodyEmphasis, color: '#1A1206' },
  disclaimer: { ...typography.caption, color: colors.textTertiary, textAlign: 'center', marginTop: spacing.sm },
});
