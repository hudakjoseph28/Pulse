import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, typography } from '@/theme';
import { rankColor } from '@/state/rank';
import type { RankLevel } from '@/state/types';

type Props = {
  level: RankLevel;
  progress: number;
  size?: number;
};

/**
 * Rank identity emblem: a progress ring around a faceted gem/badge glyph.
 * Color shifts with rank (cool → gold → platinum). Never a cartoon badge.
 */
export function RankEmblem({ level, progress, size = 72 }: Props) {
  const color = rankColor(level);
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, progress)));
  const center = size / 2;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={center} cy={center} r={radius} stroke="rgba(255,255,255,0.10)" strokeWidth={strokeWidth} fill="none" />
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
        <View style={[styles.gem, { backgroundColor: `${color}22`, borderColor: color }]}>
          <Text style={[styles.gemText, { color }]}>{level.charAt(0)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gem: {
    width: '52%',
    height: '52%',
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gemText: {
    ...typography.subheading,
    fontWeight: '800',
  },
});
