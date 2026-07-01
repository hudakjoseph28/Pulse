import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, radius, spacing, typography } from '@/theme';
import { useStore } from '@/state/store';
import { rankColor } from '@/state/rank';
import type { AppStackParamList } from '@/navigation/types';

type Rt = RouteProp<AppStackParamList, 'PartnerDetail'>;

function DetailRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

export function PartnerDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<Rt>();
  const partner = useStore((s) => s.partnerBoosts.find((b) => b.id === route.params.partnerId));
  const pulsePoints = useStore((s) => s.pulsePoints);
  const currentRank = useStore((s) => s.currentRank);

  if (!partner) {
    return (
      <ScreenContainer noTabClearance>
        <ScreenHeader title="Partner" />
        <Text style={styles.empty}>This partner is no longer available.</Text>
      </ScreenContainer>
    );
  }

  const canRedeem = partner.requiredPoints > 0 && pulsePoints >= partner.requiredPoints && partner.unlocked;
  const pointsShort = Math.max(0, partner.requiredPoints - pulsePoints);
  const isPointsOffer = partner.requiredPoints > 0;

  const openPartner = () => {
    if (partner.url) Linking.openURL(partner.url).catch(() => {});
  };

  const buttonLabel = partner.isDemoMerchant
    ? 'Example merchant only'
    : canRedeem
      ? 'Use Boost'
      : `View ${partner.brand}`;

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader title={partner.brand} kicker="PARTNER" />

      <Animated.View entering={FadeInDown.delay(40).duration(300)} style={styles.hero}>
        <View style={[styles.badge, partner.isDemoMerchant && styles.badgeDemo]}>
          <Text style={styles.badgeText}>{partner.category}</Text>
        </View>
        <Text style={styles.offer}>{partner.offer}</Text>
        {partner.limited ? (
          <Text style={styles.limited}>Limited / sponsored offer</Text>
        ) : null}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(90).duration(300)} style={styles.card}>
        <DetailRow label="Partner" value={partner.brand} />
        <View style={styles.divider} />
        <DetailRow label="Category" value={partner.category} />
        <View style={styles.divider} />
        <DetailRow
          label="Required points"
          value={isPointsOffer ? partner.requiredPoints.toLocaleString() : 'No points needed'}
        />
        <View style={styles.divider} />
        <DetailRow
          label="Rank requirement"
          value={`${partner.rankRequirement} Rank`}
          valueColor={rankColor(partner.rankRequirement)}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(140).duration(300)} style={styles.whyCard}>
        <Text style={styles.kicker}>WHY RECOMMENDED</Text>
        <Text style={styles.whyText}>{partner.whyRecommended}</Text>
      </Animated.View>

      {isPointsOffer && !partner.isDemoMerchant ? (
        <Animated.View entering={FadeInDown.delay(190).duration(300)} style={styles.progressCard}>
          <View style={styles.progressHead}>
            <Text style={styles.kicker}>YOUR PROGRESS</Text>
            <Text style={styles.progressPts}>
              {pulsePoints.toLocaleString()} / {partner.requiredPoints.toLocaleString()}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${Math.min(100, Math.round((pulsePoints / partner.requiredPoints) * 100))}%` },
              ]}
            />
          </View>
          <Text style={styles.progressNote}>
            {canRedeem
              ? 'You have enough points — redeem any time.'
              : `${pointsShort.toLocaleString()} points until you unlock this.`}
          </Text>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(240).duration(300)}>
        <Pressable
          style={[styles.actionBtn, partner.isDemoMerchant && styles.actionDisabled]}
          onPress={partner.isDemoMerchant ? undefined : openPartner}
          disabled={partner.isDemoMerchant}
        >
          <Text style={[styles.actionText, partner.isDemoMerchant && styles.actionTextDisabled]}>
            {buttonLabel}
          </Text>
        </Pressable>
        {partner.isDemoMerchant ? (
          <Text style={styles.demoNote}>
            DoorDash is shown only as a labeled example so you can see how food-delivery pace affects
            your Pulse. It is not a Synchrony rewards partner.
          </Text>
        ) : (
          <Pressable onPress={() => navigation.goBack()} style={styles.secondary}>
            <Text style={styles.secondaryText}>Back to Rewards</Text>
          </Pressable>
        )}
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  empty: { ...typography.body, color: colors.textSecondary, marginTop: spacing.md },
  hero: { gap: spacing.xs, marginBottom: spacing.xs },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(94, 200, 255, 0.08)',
  },
  badgeDemo: { borderColor: colors.cardBorder, backgroundColor: 'rgba(255,255,255,0.04)' },
  badgeText: { ...typography.micro, color: colors.textSecondary },
  offer: { ...typography.title, color: colors.textPrimary, marginTop: spacing.xs },
  limited: { ...typography.caption, color: colors.syfYellow, fontWeight: '600' },

  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9 },
  rowLabel: { ...typography.body, color: colors.textTertiary },
  rowValue: { ...typography.bodyEmphasis, color: colors.textPrimary },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.line },

  whyCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: 6,
  },
  kicker: { ...typography.micro, color: colors.textTertiary },
  whyText: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },

  progressCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 14, 0.3)',
    backgroundColor: 'rgba(255, 194, 14, 0.06)',
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: 8,
  },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressPts: { ...typography.bodyEmphasis, color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  track: { height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3, backgroundColor: colors.syfYellow },
  progressNote: { ...typography.caption, color: colors.textSecondary },

  actionBtn: {
    marginTop: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.syfYellow,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  actionDisabled: { backgroundColor: 'rgba(255,255,255,0.06)' },
  actionText: { ...typography.bodyEmphasis, color: '#1A1206' },
  actionTextDisabled: { color: colors.textTertiary },
  demoNote: { ...typography.caption, color: colors.textTertiary, marginTop: spacing.sm, lineHeight: 18 },
  secondary: { alignItems: 'center', paddingVertical: spacing.md },
  secondaryText: { ...typography.caption, color: colors.textSecondary },
});
