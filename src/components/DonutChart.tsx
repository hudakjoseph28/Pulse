import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { colors, typography } from '@/theme';

export type DonutSlice = {
  label: string;
  pct: number; // 0-100
  color: string;
};

type Props = {
  slices: DonutSlice[];
  size?: number;
  strokeWidth?: number;
  centerValue?: string;
  centerLabel?: string;
};

/**
 * Clean spending-mix donut. Segments are drawn as stroked arcs around a
 * single circle using dash offsets — premium, no arcade energy.
 */
export function DonutChart({
  slices,
  size = 132,
  strokeWidth = 18,
  centerValue,
  centerLabel,
}: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let offset = 0;
  const gap = 1.5; // degrees of visual gap, expressed as fraction of circumference

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${center}, ${center}`}>
          {/* Track */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {slices.map((s, i) => {
            const frac = Math.max(0, s.pct) / 100;
            const gapLen = (gap / 100) * circumference;
            const segLen = Math.max(0, frac * circumference - gapLen);
            const dash = `${segLen} ${circumference - segLen}`;
            const dashOffset = -offset * circumference;
            offset += frac;
            return (
              <Circle
                key={i}
                cx={center}
                cy={center}
                r={radius}
                stroke={s.color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="butt"
                strokeDasharray={dash}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </G>
      </Svg>
      {(centerValue || centerLabel) && (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          {centerValue ? <Text style={styles.value}>{centerValue}</Text> : null}
          {centerLabel ? <Text style={styles.label}>{centerLabel}</Text> : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  value: { ...typography.numericLarge, fontSize: 24, lineHeight: 28, color: colors.textPrimary },
  label: { ...typography.micro, color: colors.textTertiary, marginTop: 2 },
});
