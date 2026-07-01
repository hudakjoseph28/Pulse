import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors } from '@/theme';

type Props = {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
};

/**
 * Minimal weekly-spend trend line with a soft area fill. No axes or noise —
 * just the shape of the trend and a highlighted latest point.
 */
export function TrendLine({
  data,
  width = 300,
  height = 84,
  color = colors.semantic.info,
}: Props) {
  if (data.length < 2) return <View style={{ width, height }} />;

  const padX = 6;
  const padY = 10;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const stepX = (width - padX * 2) / (data.length - 1);

  const points = data.map((v, i) => {
    const x = padX + i * stepX;
    const y = padY + (1 - (v - min) / range) * (height - padY * 2);
    return { x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    `${linePath} L${points[points.length - 1].x.toFixed(1)},${height - padY} ` +
    `L${points[0].x.toFixed(1)},${height - padY} Z`;

  const last = points[points.length - 1];

  return (
    <View style={styles.wrap}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.28} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill="url(#trendFill)" />
        <Path d={linePath} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <Circle cx={last.x} cy={last.y} r={4} fill={color} />
        <Circle cx={last.x} cy={last.y} r={7.5} fill={color} opacity={0.22} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
});
