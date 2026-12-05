import React, { useEffect } from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, {
  Rect,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '@/theme';

/*
 * Synchrony brand mark
 * ────────────────────
 * Three vertical yellow bars:
 *   ▌     ▌
 *   ▌ ▌   ▌
 *   ▌ ▌ ▌
 *
 *  Left   y=220 → 390   (170 tall)
 *  Center y=125 → 390   (265 tall)
 *  Right  y=125 → 250   (125 tall, top-aligned with center)
 *
 * All bars are 50 wide, spaced 23 apart, fill `#FFC20E`.
 *
 * Source geometry (Synchrony's official 512×512 mark):
 *   <rect x=158 y=220 w=50 h=170 />
 *   <rect x=231 y=125 w=50 h=265 />
 *   <rect x=304 y=125 w=50 h=125 />
 *
 * We render with a tight viewBox so the bars fill the SVG box cleanly.
 */

const VB_MIN_X = 158;
const VB_MIN_Y = 125;
const VB_W = 196; // 354 - 158
const VB_H = 265; // 390 - 125
const ASPECT = VB_H / VB_W; // ~1.35

export type SyfColorVariant =
  | 'yellow'
  | 'white'
  | 'navy'
  | 'blue'
  | 'glass'
  | 'custom';

type BarMarkProps = {
  /** Height in pixels (the width is derived from the aspect ratio) */
  height?: number;
  /** Width in pixels (the height is derived from the aspect ratio) */
  width?: number;
  variant?: SyfColorVariant;
  /** Used when variant === 'custom' */
  color?: string;
  /** Multiplies the fill alpha (defaults to 1) */
  opacity?: number;
  /** Corner rounding for each bar (0 = sharp) */
  cornerRadius?: number;
};

function resolveFill(variant: SyfColorVariant, custom?: string) {
  switch (variant) {
    case 'yellow':
      return colors.syfYellow;
    case 'white':
      return '#FFFFFF';
    case 'navy':
      return colors.syfNavyDeep;
    case 'blue':
      return colors.syfBlue;
    case 'glass':
      return 'rgba(255,255,255,0.65)';
    case 'custom':
      return custom ?? colors.syfYellow;
  }
}

function computeBox({ width, height }: { width?: number; height?: number }) {
  if (height && !width) return { w: height / ASPECT, h: height };
  if (width && !height) return { w: width, h: width * ASPECT };
  if (width && height) return { w: width, h: height };
  return { w: 28 / ASPECT, h: 28 };
}

/** Core mark — three vertical bars, all solid color. */
export function SyfBarMark({
  width,
  height,
  variant = 'yellow',
  color,
  opacity = 1,
  cornerRadius = 0,
}: BarMarkProps) {
  const { w, h } = computeBox({ width, height });
  const fill = resolveFill(variant, color);

  return (
    <Svg
      width={w}
      height={h}
      viewBox={`${VB_MIN_X} ${VB_MIN_Y} ${VB_W} ${VB_H}`}
      opacity={opacity}
    >
      <Rect x={158} y={220} width={50} height={170} rx={cornerRadius} fill={fill} />
      <Rect x={231} y={125} width={50} height={265} rx={cornerRadius} fill={fill} />
      <Rect x={304} y={125} width={50} height={125} rx={cornerRadius} fill={fill} />
    </Svg>
  );
}

/** 5%-opacity watermark — for use as a giant background element. */
export function SyfBarWatermark({
  width,
  height,
  baseColor = colors.syfYellow,
  opacity = 0.05,
}: {
  width?: number;
  height?: number;
  baseColor?: string;
  opacity?: number;
}) {
  const { w, h } = computeBox({ width, height });
  return (
    <Svg
      width={w}
      height={h}
      viewBox={`${VB_MIN_X} ${VB_MIN_Y} ${VB_W} ${VB_H}`}
    >
      <Defs>
        <SvgLinearGradient id="syfWmGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={baseColor} stopOpacity={opacity * 1.6} />
          <Stop offset="1" stopColor={baseColor} stopOpacity={opacity * 0.45} />
        </SvgLinearGradient>
      </Defs>
      <Rect x={158} y={220} width={50} height={170} fill="url(#syfWmGrad)" />
      <Rect x={231} y={125} width={50} height={265} fill="url(#syfWmGrad)" />
      <Rect x={304} y={125} width={50} height={125} fill="url(#syfWmGrad)" />
    </Svg>
  );
}

/**
 * Glass / blurred-style mark.
 * Each bar has a subtle white→transparent gradient + a faint outline,
 * so it reads as if etched into frosted glass.
 */
export function SyfBarGlass({
  width,
  height,
  tint = '#FFFFFF',
  opacity = 0.6,
}: {
  width?: number;
  height?: number;
  tint?: string;
  opacity?: number;
}) {
  const { w, h } = computeBox({ width, height });
  return (
    <Svg
      width={w}
      height={h}
      viewBox={`${VB_MIN_X} ${VB_MIN_Y} ${VB_W} ${VB_H}`}
    >
      <Defs>
        <SvgLinearGradient id="syfGlassGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={tint} stopOpacity={opacity * 0.95} />
          <Stop offset="0.55" stopColor={tint} stopOpacity={opacity * 0.45} />
          <Stop offset="1" stopColor={tint} stopOpacity={opacity * 0.25} />
        </SvgLinearGradient>
      </Defs>
      <Rect
        x={158}
        y={220}
        width={50}
        height={170}
        fill="url(#syfGlassGrad)"
        stroke={tint}
        strokeOpacity={opacity * 0.5}
        strokeWidth={1.5}
      />
      <Rect
        x={231}
        y={125}
        width={50}
        height={265}
        fill="url(#syfGlassGrad)"
        stroke={tint}
        strokeOpacity={opacity * 0.5}
        strokeWidth={1.5}
      />
      <Rect
        x={304}
        y={125}
        width={50}
        height={125}
        fill="url(#syfGlassGrad)"
        stroke={tint}
        strokeOpacity={opacity * 0.5}
        strokeWidth={1.5}
      />
    </Svg>
  );
}

/**
 * Breathing mark — slowly pulses scale + opacity.
 * Use behind hero areas to keep the brand alive without being noisy.
 */
export function SyfBarBreathing({
  width,
  height,
  variant = 'yellow',
  color,
  baseOpacity = 0.12,
  peakOpacity = 0.22,
  durationMs = 3800,
  style,
}: BarMarkProps & {
  baseOpacity?: number;
  peakOpacity?: number;
  durationMs?: number;
  style?: ViewStyle | ViewStyle[];
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration: durationMs, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [t, durationMs]);

  const animated = useAnimatedStyle(() => ({
    opacity: baseOpacity + (peakOpacity - baseOpacity) * t.value,
    transform: [{ scale: 1 + t.value * 0.045 }],
  }));

  return (
    <Animated.View style={[animated, style]}>
      <SyfBarMark
        width={width}
        height={height}
        variant={variant}
        color={color}
      />
    </Animated.View>
  );
}

const PULSE_CYCLE_MS = 3600;

/**
 * Hero identity mark — Synchrony yellow bars inside a soft glow,
 * with calm expanding radiance rings (expand + fade, repeat).
 */
export function SyfPulseHero({ size = 64, markHeight = 28 }: { size?: number; markHeight?: number }) {
  const waveA = useSharedValue(0);
  const waveB = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    waveA.value = withRepeat(
      withTiming(1, { duration: PULSE_CYCLE_MS, easing: Easing.out(Easing.quad) }),
      -1,
      false,
    );
    const t = setTimeout(() => {
      waveB.value = withRepeat(
        withTiming(1, { duration: PULSE_CYCLE_MS, easing: Easing.out(Easing.quad) }),
        -1,
        false,
      );
    }, PULSE_CYCLE_MS / 2);
    glow.value = withRepeat(
      withTiming(1, { duration: PULSE_CYCLE_MS * 1.1, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    return () => clearTimeout(t);
  }, [waveA, waveB, glow]);

  const waveAStyle = useAnimatedStyle(() => ({
    opacity: (1 - waveA.value) * 0.32,
    transform: [{ scale: 0.55 + waveA.value * 0.95 }],
  }));

  const waveBStyle = useAnimatedStyle(() => ({
    opacity: (1 - waveB.value) * 0.32,
    transform: [{ scale: 0.55 + waveB.value * 0.95 }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.14 + glow.value * 0.1,
    transform: [{ scale: 0.92 + glow.value * 0.08 }],
  }));

  const glowRing = size * 0.72;

  return (
    <View style={[pulseHeroStyles.wrap, { width: size, height: size }]}>
      <Animated.View
        style={[
          pulseHeroStyles.ring,
          { width: size, height: size, borderRadius: size / 2 },
          waveAStyle,
        ]}
      />
      <Animated.View
        style={[
          pulseHeroStyles.ring,
          { width: size, height: size, borderRadius: size / 2 },
          waveBStyle,
        ]}
      />
      <Animated.View
        style={[
          pulseHeroStyles.glow,
          {
            width: glowRing,
            height: glowRing,
            borderRadius: glowRing / 2,
          },
          glowStyle,
        ]}
      />
      <View style={pulseHeroStyles.mark}>
        <SyfBarMark height={markHeight} variant="yellow" />
      </View>
    </View>
  );
}

const pulseHeroStyles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.syfYellow,
  },
  glow: {
    position: 'absolute',
    backgroundColor: colors.syfYellow,
    shadowColor: colors.syfYellow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 18,
    elevation: 6,
  },
  mark: {
    zIndex: 2,
  },
});

/* ---------- Lockups ---------- */

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type LockupProps = {
  size?: Size;
  variant?: 'full' | 'mark-only' | 'pulse-lockup' | 'mark-and-word' | 'brand-stack';
  color?: SyfColorVariant;
  wordColor?: string;
};

const sizeMap = {
  xs: { markH: 14, wordSize: 10, lockupSize: 8, gap: 5 },
  sm: { markH: 18, wordSize: 12, lockupSize: 9, gap: 6 },
  md: { markH: 24, wordSize: 15, lockupSize: 10, gap: 8 },
  lg: { markH: 34, wordSize: 20, lockupSize: 12, gap: 10 },
  xl: { markH: 54, wordSize: 28, lockupSize: 14, gap: 14 },
};

/** Standard lockup component used everywhere in the app. */
export function SynchronyMark({
  size = 'md',
  variant = 'mark-and-word',
  color = 'yellow',
  wordColor,
}: LockupProps) {
  const s = sizeMap[size];
  const fallbackWord =
    color === 'navy'
      ? colors.syfNavyDeep
      : color === 'white' || color === 'yellow' || color === 'blue'
      ? '#FFFFFF'
      : colors.textPrimary;
  const finalWordColor = wordColor ?? fallbackWord;

  if (variant === 'mark-only') {
    return <SyfBarMark height={s.markH} variant={color} />;
  }

  if (variant === 'brand-stack') {
    // Clear hierarchy: parent brand (Synchrony) above the product name (Pulse).
    //   ▌▌▌  SYNCHRONY
    //   ━━━━━━━━━━━━━━
    //   Pulse
    //   Credit Companion
    return (
      <View style={styles.brandStack}>
        <View style={styles.brandStackParent}>
          <SyfBarMark height={s.markH * 0.62} variant={color} />
          <Text style={[styles.brandParentWord, { color: finalWordColor }]}>
            SYNCHRONY
          </Text>
        </View>
        <View style={styles.brandStackRule} />
        <Text style={styles.brandProductWord}>Pulse</Text>
        <Text style={styles.brandProductTag}>Credit Companion</Text>
      </View>
    );
  }

  if (variant === 'pulse-lockup') {
    return (
      <View style={styles.lockup}>
        <SyfBarMark height={s.markH} variant={color} />
        <View style={{ gap: 1 }}>
          <Text style={[styles.pulseWord, { fontSize: s.wordSize }]}>pulse</Text>
          <Text style={[styles.bySyf, { fontSize: s.lockupSize }]}>BY SYNCHRONY</Text>
        </View>
      </View>
    );
  }

  // mark-and-word (default) or 'full'
  return (
    <View style={[styles.lockup, { gap: s.gap }]}>
      <SyfBarMark height={s.markH} variant={color} />
      <Text
        style={[
          styles.wordmark,
          { fontSize: s.wordSize, color: finalWordColor },
        ]}
      >
        synchrony
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  wordmark: {
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  pulseWord: {
    color: colors.textPrimary,
    fontWeight: '700',
    letterSpacing: -0.5,
    lineHeight: undefined,
  },
  bySyf: {
    color: colors.textTertiary,
    fontWeight: '500',
    letterSpacing: 0.8,
  },
  brandStack: {
    gap: 6,
  },
  brandStackParent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  brandParentWord: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.4,
  },
  brandStackRule: {
    width: 22,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.22)',
    marginTop: 2,
    marginBottom: 2,
  },
  brandProductWord: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.6,
    lineHeight: 24,
  },
  brandProductTag: {
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
});
