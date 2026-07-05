import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getTier, type CardTier } from '@/components/landing/cardTiers';
import { SectionHeading } from '@/components/landing/LandingShared';
import {
  landingColors,
  landingRadius,
  landingShadow,
  landingSpacing,
  landingTypography,
} from '@/theme/landingTheme';

const MIN = 0;
const MAX = 5000;
const STEP = 50;
const DEFAULT_SPENDING = 2000;

type Props = {
  selectedTier: CardTier;
};

export function RewardsCalculator({ selectedTier }: Props) {
  const [monthlySpending, setMonthlySpending] = useState(DEFAULT_SPENDING);
  const rate = getTier(selectedTier).cashBackRate;

  const { annual, monthly } = useMemo(() => {
    const annualRewards = monthlySpending * 12 * rate;
    return {
      annual: Math.round(annualRewards),
      monthly: Math.round(annualRewards / 12),
    };
  }, [monthlySpending, rate]);

  const pct = (monthlySpending - MIN) / (MAX - MIN);

  const setFromSlider = (locationX: number, trackWidth: number) => {
    const clamped = Math.max(0, Math.min(1, locationX / trackWidth));
    const raw = MIN + clamped * (MAX - MIN);
    const snapped = Math.round(raw / STEP) * STEP;
    setMonthlySpending(Math.min(MAX, Math.max(MIN, snapped)));
  };

  return (
    <View style={styles.section}>
      <SectionHeading title="Estimate your rewards" centered />

      <View style={[styles.panel, landingShadow.card]}>
        <Text style={styles.inputLabel}>Estimated monthly spending</Text>
        <View style={styles.inputRow}>
          <Text style={styles.inputPrefix}>$</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            value={String(monthlySpending)}
            onChangeText={(text) => {
              const n = parseInt(text.replace(/\D/g, ''), 10);
              if (Number.isNaN(n)) {
                setMonthlySpending(MIN);
                return;
              }
              setMonthlySpending(Math.min(MAX, Math.max(MIN, n)));
            }}
          />
        </View>

        <SliderTrack
          pct={pct}
          onValue={(x, w) => setFromSlider(x, w)}
        />

        <View style={styles.rangeLabels}>
          <Text style={styles.rangeText}>$0</Text>
          <Text style={styles.rangeText}>$5,000</Text>
        </View>

        <View style={styles.resultRow}>
          <View style={styles.dollarBadge}>
            <Text style={styles.dollarSign}>$</Text>
          </View>
          <View style={styles.resultCopy}>
            <Text style={styles.resultLabel}>Annual rewards</Text>
            <Text style={styles.resultValue}>${annual.toLocaleString()}</Text>
            <Text style={styles.resultSub}>
              That could equal a monthly reward of{' '}
              <Text style={styles.resultSubStrong}>${monthly.toLocaleString()}</Text>.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function SliderTrack({
  pct,
  onValue,
}: {
  pct: number;
  onValue: (x: number, width: number) => void;
}) {
  const trackWidth = React.useRef(0);

  return (
    <Pressable
      onLayout={(e) => {
        trackWidth.current = e.nativeEvent.layout.width;
      }}
      onPress={(e) => onValue(e.nativeEvent.locationX, trackWidth.current)}
      style={styles.sliderTrack}
    >
      <View style={[styles.sliderFill, { width: `${pct * 100}%` }]} />
      <View style={[styles.sliderThumb, { left: `${pct * 100}%` }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: landingColors.background,
    paddingVertical: landingSpacing.sectionY,
    paddingHorizontal: landingSpacing.contentX,
  },
  panel: {
    backgroundColor: landingColors.sectionMuted,
    borderRadius: landingRadius.card,
    borderWidth: 1,
    borderColor: landingColors.borderGray,
    padding: 24,
    gap: 16,
  },
  inputLabel: {
    ...landingTypography.label,
    color: landingColors.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: landingColors.background,
    borderRadius: landingRadius.card,
    borderWidth: 1,
    borderColor: landingColors.borderGray,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputPrefix: {
    fontSize: 20,
    fontWeight: '600',
    color: landingColors.textPrimary,
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: landingColors.textPrimary,
    padding: 0,
  },
  sliderTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: landingColors.borderGray,
    marginTop: 4,
    overflow: 'visible',
    justifyContent: 'center',
  },
  sliderFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: landingColors.accentGold,
    borderRadius: 999,
  },
  sliderThumb: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: landingColors.accentGold,
    borderWidth: 2,
    borderColor: landingColors.background,
    marginLeft: -11,
    top: -7,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rangeText: {
    ...landingTypography.bodySm,
    color: landingColors.textSecondary,
    fontSize: 13,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    marginTop: 8,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: landingColors.borderGray,
  },
  dollarBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: landingColors.accentGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dollarSign: {
    fontSize: 24,
    fontWeight: '700',
    color: landingColors.textPrimary,
  },
  resultCopy: {
    flex: 1,
    gap: 4,
  },
  resultLabel: {
    ...landingTypography.label,
    color: landingColors.textSecondary,
  },
  resultValue: {
    ...landingTypography.result,
    color: landingColors.textPrimary,
  },
  resultSub: {
    ...landingTypography.bodySm,
    color: landingColors.textSecondary,
    marginTop: 4,
  },
  resultSubStrong: {
    fontWeight: '700',
    color: landingColors.textPrimary,
  },
});
