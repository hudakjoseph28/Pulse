import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ScreenHeader } from '@/components/ScreenHeader';
import { RankEmblem } from '@/components/RankEmblem';
import { RankJourney } from '@/components/rank/RankJourney';
import { Scorecard } from '@/components/rank/Scorecard';
import { colors, radius, spacing, typography } from '@/theme';
import { useStore } from '@/state/store';
import {
  nextRank,
  nextRankRequirements,
  rankBenefits,
  rankCashbackPct,
  rankColor,
  rankPartnerPerks,
} from '@/state/rank';
import type { AppStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;

function RequirementRow({ label, done }: { label: string; done: boolean }) {
  return (
    <View style={styles.reqRow}>
      <Text style={[styles.reqIcon, done && styles.reqDone]}>{done ? '✓' : '○'}</Text>
      <Text style={[styles.reqLabel, done && styles.reqLabelDone]}>{label}</Text>
    </View>
  );
}

export function RankDetailScreen() {
  const navigation = useNavigation<Nav>();
  const currentRank = useStore((s) => s.currentRank);
  const rankProgress = useStore((s) => s.rankProgress);
  const onTimeStreakMonths = useStore((s) => s.onTimeStreakMonths);
  const avgUtilizationPct = useStore((s) => s.avgUtilizationPct);
  const pulsePoints = useStore((s) => s.pulsePoints);
  const partnerBoosts = useStore((s) => s.partnerBoosts);

  const next = nextRank(currentRank);
  const color = rankColor(currentRank);
  const pctToNext = Math.round(rankProgress * 100);
  const cashback = rankCashbackPct[currentRank];

  const requirements = useMemo(
    () =>
      nextRankRequirements(currentRank, rankProgress, {
        avgUtilizationPct,
        onTimeStreakMonths,
        pulsePoints,
      }),
    [currentRank, rankProgress, avgUtilizationPct, onTimeStreakMonths, pulsePoints],
  );

  const unlockedBoosts = partnerBoosts.filter((b) => b.unlocked).slice(0, 5);
  const perks = rankPartnerPerks[currentRank];

  return (
    <ScreenContainer noTabClearance>
      <ScreenHeader
        title="Rank"
        kicker="PROGRESSION"
        onBack={() => navigation.navigate('Home')}
      />

      {/* Hero */}
      <Animated.View entering={FadeInDown.duration(320)} style={styles.hero}>
        <Text style={[styles.heroKicker, { color }]}>{currentRank.toUpperCase()}</Text>
        <RankEmblem level={currentRank} progress={rankProgress} size={96} />
        <Text style={[styles.heroTitle, { color }]}>{currentRank} Rank</Text>
        <Text style={styles.heroCashback}>{cashback}% Partner Cashback</Text>
        {next && (
          <Text style={styles.heroProgress}>
            {pctToNext}% to {next}
          </Text>
        )}
      </Animated.View>

      {/* Journey */}
      <Animated.View entering={FadeInDown.delay(60).duration(320)}>
        <RankJourney currentRank={currentRank} />
        <Pressable style={styles.ladderBtn} onPress={() => navigation.navigate('RankLadder')}>
          <Text style={styles.ladderBtnText}>View All Ranks →</Text>
        </Pressable>
      </Animated.View>

      {/* Why am I this rank — scorecards */}
      <Animated.View entering={FadeInDown.delay(110).duration(320)} style={styles.section}>
        <Text style={styles.kicker}>WHY YOU&apos;RE {currentRank.toUpperCase()}</Text>
        <View style={styles.scoreGrid}>
          <Scorecard
            icon="🛡️"
            label="Payment Streak"
            value={`${onTimeStreakMonths} months`}
            grade="Excellent"
          />
          <Scorecard
            icon="📈"
            label="Utilization"
            value={`${avgUtilizationPct}%`}
            grade={avgUtilizationPct < 30 ? 'Healthy' : 'Watch'}
            tone={avgUtilizationPct < 30 ? 'good' : 'warn'}
          />
          <Scorecard icon="✓" label="On-Time Payments" value="100%" grade="Perfect" />
          <Scorecard icon="🔍" label="Hard Inquiries" value="0" grade="Great" />
        </View>
      </Animated.View>

      {/* Next rank requirements */}
      {next && (
        <Animated.View entering={FadeInDown.delay(160).duration(320)} style={styles.sectionCard}>
          <Text style={styles.kicker}>NEXT RANK · {next.toUpperCase()}</Text>
          <View style={styles.track}>
            <Animated.View
              entering={FadeInDown.delay(200).duration(600)}
              style={[styles.fill, { width: `${pctToNext}%`, backgroundColor: rankColor(next) }]}
            />
          </View>
          {requirements.map((r) => (
            <RequirementRow key={r.label} label={r.label} done={r.done} />
          ))}
        </Animated.View>
      )}

      {/* Gold unlocks */}
      <Animated.View entering={FadeInDown.delay(210).duration(320)} style={styles.sectionCard}>
        <Text style={styles.kicker}>{currentRank.toUpperCase()} UNLOCKS</Text>
        {perks.map((p) => (
          <View key={p} style={styles.perkRow}>
            <Text style={styles.perkCheck}>✓</Text>
            <Text style={styles.perkText}>{p}</Text>
          </View>
        ))}
      </Animated.View>

      {/* Partner boosts — compact */}
      <Animated.View entering={FadeInDown.delay(260).duration(320)} style={styles.sectionCard}>
        <Text style={styles.kicker}>PARTNER BOOSTS</Text>
        {unlockedBoosts.map((b) => (
          <View key={b.id} style={styles.boostRow}>
            <Text style={styles.perkCheck}>✓</Text>
            <Text style={styles.boostBrand}>{b.brand}</Text>
            <Text style={styles.boostOffer} numberOfLines={1}>
              {b.offer}
            </Text>
          </View>
        ))}
      </Animated.View>

      {/* Coming at next rank */}
      {next && (
        <Animated.View entering={FadeInDown.delay(310).duration(320)} style={styles.previewCard}>
          <Text style={styles.kicker}>COMING AT {next.toUpperCase()}</Text>
          {rankBenefits[next].map((b) => (
            <View key={b} style={styles.perkRow}>
              <Text style={styles.previewStar}>⭐</Text>
              <Text style={styles.perkText}>{b}</Text>
            </View>
          ))}
        </Animated.View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: 0,
    paddingBottom: spacing.xs,
    gap: 4,
  },
  heroKicker: {
    ...typography.micro,
    letterSpacing: 3,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 4,
  },
  heroCashback: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
    marginTop: 2,
  },
  heroProgress: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  ladderBtn: {
    alignSelf: 'center',
    marginTop: spacing.sm,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  ladderBtnText: {
    ...typography.caption,
    color: colors.syfBlueElectric,
    fontWeight: '700',
  },
  section: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  sectionCard: {
    marginTop: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    padding: spacing.md,
    gap: 8,
  },
  kicker: {
    ...typography.micro,
    color: colors.textTertiary,
    marginBottom: 2,
  },
  scoreGrid: {
    gap: spacing.xs,
  },
  track: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    marginBottom: 4,
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 3,
  },
  reqIcon: {
    fontSize: 14,
    color: colors.textMuted,
    width: 18,
  },
  reqDone: {
    color: colors.semantic.healthy,
  },
  reqLabel: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  reqLabelDone: {
    color: colors.textTertiary,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  perkCheck: {
    color: colors.semantic.healthy,
    fontSize: 13,
    fontWeight: '700',
    width: 16,
  },
  perkText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  boostRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
  },
  boostBrand: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
    width: 72,
  },
  boostOffer: {
    ...typography.caption,
    color: colors.textTertiary,
    flex: 1,
  },
  previewCard: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 194, 14, 0.2)',
    backgroundColor: 'rgba(255, 194, 14, 0.06)',
    padding: spacing.md,
    gap: 6,
  },
  previewStar: {
    fontSize: 12,
    width: 16,
  },
});
