import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, typography } from '@/theme';

type Props = {
  /** 0–1 progress fraction */
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  /** Big centered value, e.g. "712" or "11%" */
  value: string;
  /** Small label under the value */
  label?: string;
};

/**
 * Calm circular progress ring used across Pulse Insights and Rank.
 * No animation noise — just a clean arc with a centered value.
 */
export function CircularProgress({
  progress,
  size = 132,
  strokeWidth = 10,
  color = colors.semantic.info,
  trackColor = 'rgba(255,255,255,0.08)',
  value,
  label,
}: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const dashOffset = circumference * (1 - clamped);
  const center = size / 2;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={styles.value}>{value}</Text>
        {label ? <Text style={styles.label}>{label}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    ...typography.numericLarge,
    fontSize: 30,
    lineHeight: 34,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  label: {
    ...typography.micro,
    color: colors.textTertiary,
    marginTop: 2,
  },
});
