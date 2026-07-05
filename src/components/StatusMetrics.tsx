import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Path, Polyline, Rect } from 'react-native-svg';
import { colors, radius, spacing } from '@/theme';
import type { PulseMetric } from '@/lib/pulse';

type Props = {
  metrics: PulseMetric[];
};

const ICON_SIZE = 11;
const HEALTH_GREEN = '#22C55E';

function StarIcon({ color }: { color: string }) {
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3l2.4 5.8 6.3.5-4.8 4.1 1.5 6.2L12 16.6 6.6 19.6l1.5-6.2-4.8-4.1 6.3-.5L12 3z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TrendingUpIcon({ color }: { color: string }) {
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none">
      <Polyline
        points="4,16 10,10 14,14 20,6"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M16 6h4v4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CalendarIcon({ color }: { color: string }) {
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none">
      <Rect x="4" y="5" width="16" height="15" rx="2" stroke={color} strokeWidth="2" />
      <Path d="M8 3v4M16 3v4M4 10h16" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function MetricIcon({ id, accent }: { id: PulseMetric['id']; accent: string }) {
  switch (id) {
    case 'reward':
      return <StarIcon color={accent} />;
    case 'utilization':
      return <TrendingUpIcon color={accent} />;
    case 'payment':
      return <CalendarIcon color={accent} />;
  }
}

function accentFor(id: PulseMetric['id']): string {
  if (id === 'reward') return colors.syfYellow;
  if (id === 'utilization') return HEALTH_GREEN;
  return colors.syfBlueElectric;
}

function progressColorFor(metric: PulseMetric): string {
  if (metric.id === 'reward') return colors.syfYellow;
  if (metric.id === 'utilization') {
    return metric.detail === 'Healthy' ? HEALTH_GREEN : colors.syfBlueElectric;
  }
  return colors.syfBlueElectric;
}

function ProgressLine({ progress, color }: { progress: number; color: string }) {
  const fill = Math.max(0.08, Math.min(1, progress));
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${fill * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

function MetricChip({ metric, index }: { metric: PulseMetric; index: number }) {
  const accent = accentFor(metric.id);
  const barColor = progressColorFor(metric);
  const detailStyle =
    metric.id === 'utilization' && metric.detail === 'Healthy'
      ? styles.detailHealthy
      : styles.detail;

  return (
    <Animated.View entering={FadeIn.delay(160 + index * 40).duration(300)} style={styles.chip}>
      <View style={styles.labelRow}>
        <MetricIcon id={metric.id} accent={accent} />
        <Text style={styles.label} numberOfLines={1}>
          {metric.label}
        </Text>
      </View>
      <Text style={styles.value} numberOfLines={1}>
        {metric.value}
      </Text>
      {metric.detail ? (
        <Text style={detailStyle} numberOfLines={1}>
          {metric.detail}
        </Text>
      ) : null}
      <ProgressLine progress={metric.progress} color={barColor} />
    </Animated.View>
  );
}

export function StatusMetrics({ metrics }: Props) {
  return (
    <View style={styles.row}>
      {metrics.map((metric, i) => (
        <MetricChip key={metric.id} metric={metric} index={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  chip: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
    gap: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  label: {
    flex: 1,
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.45)',
    letterSpacing: 0.05,
    lineHeight: 12,
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.12,
    lineHeight: 16,
  },
  detail: {
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.38)',
    lineHeight: 12,
  },
  detailHealthy: {
    fontSize: 10,
    fontWeight: '600',
    color: HEALTH_GREEN,
    lineHeight: 12,
  },
  progressTrack: {
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    marginTop: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 1,
  },
});
