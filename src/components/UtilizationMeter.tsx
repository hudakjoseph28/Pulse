import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, spacing, typography } from '@/theme';

type Props = {
  utilization: number; // 0–1
  size?: number;
};

const STROKE = 8;

export function UtilizationMeter({ utilization, size = 92 }: Props) {
  const r = (size - STROKE) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(1, Math.max(0, utilization)));

  const zone =
    utilization < 0.1 ? 'Excellent' :
    utilization < 0.3 ? 'Healthy' :
    utilization < 0.5 ? 'Caution' : 'High';

  const zoneColor =
    utilization < 0.1 ? colors.health.excellent :
    utilization < 0.3 ? colors.syfYellow :
    utilization < 0.5 ? colors.health.fair : colors.health.poor;

  return (
    <View style={styles.wrap}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.line}
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={zoneColor}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.percent}>{Math.round(utilization * 100)}%</Text>
        <Text style={[styles.zone, { color: zoneColor }]}>{zone}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 92,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
  },
  percent: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  zone: {
    ...typography.micro,
    letterSpacing: 0.8,
    marginTop: 1,
  },
});
