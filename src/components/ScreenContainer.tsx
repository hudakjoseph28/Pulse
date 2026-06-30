import React, { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Defs,
  RadialGradient as SvgRadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing } from '@/theme';
import { SyfBarWatermark } from '@/components/SynchronyMark';

type Props = {
  children: React.ReactNode;
  scroll?: boolean;
  /** Override background; if undefined, the app's signature subtle gradient is rendered */
  background?: string;
  contentStyle?: object;
  /** Skip the bottom clearance for the floating tab bar (e.g. onboarding/modal screens) */
  noTabClearance?: boolean;
  /** Hide the gradient entirely (used when host already provides background) */
  flat?: boolean;
  /** Hide the giant Synchrony bar watermark */
  noWatermark?: boolean;
};

const TAB_CLEARANCE = 110;

/**
 * Atmospheric backdrop:
 *
 *   1. Almost-black navy linear base
 *   2. Two soft RADIAL light sources (SVG) — top-right cyan, bottom-left
 *      deep blue. They breathe imperceptibly (opacity only), no translation.
 *   3. Single yellow Synchrony bar watermark anchored bottom-right at ~2%
 *
 * No moving geometric shapes. Reads as ambient lighting, not graphics.
 */
function AtmosphereLayer() {
  const { width, height } = useWindowDimensions();
  const breathA = useSharedValue(0);
  const breathB = useSharedValue(0);

  useEffect(() => {
    breathA.value = withRepeat(
      withTiming(1, { duration: 11000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    breathB.value = withRepeat(
      withTiming(1, { duration: 14000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [breathA, breathB]);

  const glowAStyle = useAnimatedStyle(() => ({
    opacity: 0.6 + breathA.value * 0.25,
  }));

  const glowBStyle = useAnimatedStyle(() => ({
    opacity: 0.45 + breathB.value * 0.30,
  }));

  return (
    <>
      {/* Top-right cyan light source */}
      <Animated.View style={[StyleSheet.absoluteFillObject, glowAStyle]} pointerEvents="none">
        <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
          <Defs>
            <SvgRadialGradient
              id="atmoTopRight"
              cx={width * 0.85}
              cy={height * 0.12}
              rx={width * 0.85}
              ry={height * 0.55}
              fx={width * 0.92}
              fy={height * 0.05}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0" stopColor="#5EC8FF" stopOpacity={0.42} />
              <Stop offset="0.35" stopColor="#3DA9FF" stopOpacity={0.18} />
              <Stop offset="0.75" stopColor="#0073E6" stopOpacity={0.04} />
              <Stop offset="1" stopColor="#06122B" stopOpacity={0} />
            </SvgRadialGradient>
          </Defs>
          <Rect x={0} y={0} width={width} height={height} fill="url(#atmoTopRight)" />
        </Svg>
      </Animated.View>

      {/* Bottom-left deeper blue counter-glow */}
      <Animated.View style={[StyleSheet.absoluteFillObject, glowBStyle]} pointerEvents="none">
        <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
          <Defs>
            <SvgRadialGradient
              id="atmoBotLeft"
              cx={width * 0.12}
              cy={height * 0.88}
              rx={width * 0.9}
              ry={height * 0.55}
              fx={width * 0.05}
              fy={height * 0.95}
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0" stopColor="#0073E6" stopOpacity={0.32} />
              <Stop offset="0.4" stopColor="#0050A8" stopOpacity={0.14} />
              <Stop offset="1" stopColor="#030814" stopOpacity={0} />
            </SvgRadialGradient>
          </Defs>
          <Rect x={0} y={0} width={width} height={height} fill="url(#atmoBotLeft)" />
        </Svg>
      </Animated.View>
    </>
  );
}

function PulseBackdrop({ withWatermark = true }: { withWatermark?: boolean }) {
  const { width, height: screenH } = useWindowDimensions();

  // Make the bar mark a real design element — the FULL mark visible,
  // anchored to the bottom-right with enough padding to fit.
  // Aspect ratio of the SYF bar mark is ~1.35 (taller than wide), so the
  // width of the rendered SVG = watermarkHeight / 1.35.
  const watermarkHeight = Math.min(screenH * 0.55, 520);
  const watermarkWidth = watermarkHeight / 1.35;

  // Slow watermark pulse — fades in and out over ~9 seconds.
  const watermarkPulse = useSharedValue(0);
  useEffect(() => {
    watermarkPulse.value = withRepeat(
      withTiming(1, { duration: 4500, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [watermarkPulse]);

  const watermarkStyle = useAnimatedStyle(() => ({
    // Fade between ~40% and 100% of the base opacity below.
    opacity: 0.4 + watermarkPulse.value * 0.6,
  }));

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      {/* Base linear navy gradient */}
      <LinearGradient
        colors={[colors.bgGradient[0], colors.bgGradient[1], colors.bgGradient[2]]}
        locations={[0, 0.55, 1]}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Ambient radial light sources */}
      <AtmosphereLayer />

      {/* Full Synchrony bar mark — intentional brand element, fully visible.
          Anchored above the tab bar with comfortable padding from the right.
          Breathes gently between ~1.4% and ~3.5% effective opacity. */}
      {withWatermark && (
        <Animated.View
          style={[
            styles.watermarkAnchor,
            watermarkStyle,
            {
              right: Math.max((width - watermarkWidth) * 0.18, 24),
              bottom: 140,
            },
          ]}
        >
          <SyfBarWatermark
            height={watermarkHeight}
            baseColor={colors.syfYellow}
            opacity={0.035}
          />
        </Animated.View>
      )}

      {/* Top vignette to keep status bar legible */}
      <LinearGradient
        colors={['rgba(3,8,20,0.55)', 'rgba(3,8,20,0)']}
        style={styles.topVignette}
        pointerEvents="none"
      />
    </View>
  );
}

export function ScreenContainer({
  children,
  scroll = true,
  background,
  contentStyle,
  noTabClearance = false,
  flat = false,
  noWatermark = false,
}: Props) {
  const insets = useSafeAreaInsets();
  const bottomPad = noTabClearance
    ? insets.bottom + spacing.lg
    : insets.bottom + TAB_CLEARANCE;
  const topPad = insets.top + spacing.sm;

  const showBackdrop = !flat && !background;

  const inner = scroll ? (
    <Animated.ScrollView
      entering={FadeIn.duration(280)}
      style={{ backgroundColor: 'transparent' }}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: topPad, paddingBottom: bottomPad },
        contentStyle,
      ]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </Animated.ScrollView>
  ) : (
    <Animated.View
      entering={FadeIn.duration(280)}
      style={[
        styles.container,
        { paddingTop: topPad, paddingBottom: bottomPad },
        contentStyle,
      ]}
    >
      {children}
    </Animated.View>
  );

  return (
    <View style={[styles.root, { backgroundColor: background ?? colors.bg }]}>
      {showBackdrop && <PulseBackdrop withWatermark={!noWatermark} />}
      {inner}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  watermarkAnchor: {
    position: 'absolute',
  },
  topVignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },
});
