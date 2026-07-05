import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Path,
  Circle,
  Rect,
  RadialGradient as SvgRadialGradient,
} from 'react-native-svg';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { colors, radius, spacing } from '@/theme';
import { SyfBarMark, SyfBarWatermark } from '@/components/SynchronyMark';

type Props = {
  firstName?: string;
  last4?: string;
  /** When true, the card has 'settled' after 14 days of responsible habits — warmer light, heavier physics, etched mark. */
  settled?: boolean;
  /** Card width; height scales to preserve aspect ratio. */
  width?: number;
};

type ThumbnailProps = {
  firstName?: string;
  /** Scale relative to full card (360×222). */
  scale?: number;
};

const CARD_W = 360;
const CARD_H = 222;

/**
 * Pulse Card — the emotional centerpiece.
 *
 * Treated like hardware: spring physics, medium haptics, dynamic light,
 * and a living specular highlight that moves with touch. The card is
 * meant to be picked up, flipped, and studied — not just looked at.
 */
export function CardArt({ firstName, last4 = '3392', settled = false, width = CARD_W }: Props) {
  const flip = useSharedValue(0);
  const press = useSharedValue(0);
  const cardW = width;
  const cardH = Math.round(width * (CARD_H / CARD_W));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const springConfig = settled
      ? { damping: 18, stiffness: 78, mass: 1.15 } // heavier, more grounded
      : { damping: 14, stiffness: 92, mass: 0.9 };
    flip.value = withSpring(flip.value === 0 ? 1 : 0, springConfig);
  };
  const handlePressIn = () => {
    press.value = withSpring(1, { damping: 18, stiffness: 280 });
  };
  const handlePressOut = () => {
    press.value = withSpring(0, { damping: 18, stiffness: 220 });
  };

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [0, 180]);
    const tiltX = interpolate(press.value, [0, 1], [0, -4]);
    return {
      transform: [
        { perspective: 1600 },
        { rotateY: `${rotateY}deg` },
        { rotateX: `${tiltX}deg` },
        { scale: 1 - press.value * 0.022 },
      ],
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flip.value, [0, 1], [180, 360]);
    const tiltX = interpolate(press.value, [0, 1], [0, -4]);
    return {
      transform: [
        { perspective: 1600 },
        { rotateY: `${rotateY}deg` },
        { rotateX: `${tiltX}deg` },
        { scale: 1 - press.value * 0.022 },
      ],
    };
  });

  const name = (firstName ?? 'You').toUpperCase();

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.cardArea, { width: cardW, height: cardH }]}
      >
        {/* FRONT */}
        <Animated.View style={[styles.card, { width: cardW, height: cardH }, frontStyle]}>
          <CardFrontFace name={name} last4={last4} settled={settled} press={press} />
        </Animated.View>

        {/* BACK */}
        <Animated.View style={[styles.card, styles.cardBack, { width: cardW, height: cardH }, backStyle]}>
          <CardBackFace last4={last4} settled={settled} />
        </Animated.View>
      </Pressable>
    </View>
  );
}

/** Static Pulse card for thumbnails (link previews, etc.) */
export function CardArtThumbnail({ firstName = 'Noah', scale = 0.46 }: ThumbnailProps) {
  const press = useSharedValue(0);
  const name = (firstName ?? 'You').toUpperCase();
  const scaledW = CARD_W * scale;
  const scaledH = CARD_H * scale;

  return (
    <View style={[styles.thumbnailWrap, { width: scaledW, height: scaledH }]}>
      <View
        style={[
          styles.card,
          styles.thumbnailCard,
          {
            width: CARD_W,
            height: CARD_H,
            transform: [
              { translateX: -CARD_W * (1 - scale) * 0.5 },
              { translateY: -CARD_H * (1 - scale) * 0.5 },
              { scale },
            ],
          },
        ]}
      >
        <CardFrontFace name={name} last4="3392" settled={false} press={press} />
      </View>
    </View>
  );
}

/* ---------- Front face ---------- */

function CardFrontFace({
  name,
  last4,
  settled,
  press,
}: {
  name: string;
  last4: string;
  settled: boolean;
  press: SharedValue<number>;
}) {
  return (
    <>
      {/* Base gradient: deep navy → SYF blue → electric */}
      <LinearGradient
        colors={[colors.syfNavyDeep, colors.syfNavy, colors.syfBlueDeep, colors.syfBlue]}
        locations={[0, 0.35, 0.78, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Etched bar-mark watermark — etched into the surface */}
      <View style={styles.cardWatermarkAnchor} pointerEvents="none">
        <SyfBarWatermark
          height={CARD_H * 0.7}
          baseColor="#FFFFFF"
          opacity={settled ? 0.055 : 0.04}
        />
      </View>

      {/* Ambient blooms for depth — large soft, no animation */}
      <View style={styles.bloomTop} />
      <View style={styles.bloomBottom} />

      {/* Dynamic specular highlight — moves with press to feel like real light on metal.
          When settled, the light is warmer (soft gold) to signal maturity. */}
      <Animated.View
        style={[
          styles.specular,
          {
            backgroundColor: settled ? 'rgba(255, 230, 180, 0.92)' : 'rgba(255,255,255,0.85)',
          },
          useAnimatedStyle(() => ({
            opacity: 0.18 + press.value * 0.35,
            transform: [{ translateX: press.value * -28 }, { translateY: press.value * -18 }],
          })),
        ]}
        pointerEvents="none"
      />

      {/* Inner glass edge */}
      <View style={styles.innerEdge} pointerEvents="none" />

      {/* Top row: Pulse hero, Synchrony lockup */}
      <View style={styles.top}>
        <View>
          <Text style={styles.wordmark}>pulse</Text>
          <Text style={styles.tagline}>Build your Future · Synchrony</Text>
        </View>
        <View style={styles.syfCorner}>
          <SyfBarMark height={22} variant="yellow" />
          <Text style={styles.syfText}>synchrony</Text>
        </View>
      </View>

      {/* Middle: chip + contactless */}
      <View style={styles.middle}>
        <ChipGlyph />
        <ContactlessGlyph />
      </View>

      {/* Bottom row */}
      <View style={styles.bottom}>
        <View style={{ gap: 6 }}>
          <Text style={styles.label}>CARDHOLDER</Text>
          <Text style={styles.name}>{name}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <MastercardMark />
        </View>
      </View>
    </>
  );
}

/* ---------- Back face ---------- */

function CardBackFace({ last4, settled }: { last4: string; settled: boolean }) {
  return (
    <>
      <LinearGradient
        colors={[colors.syfNavyDeep, colors.syfNavy, '#091E40']}
        locations={[0, 0.6, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      <View
        style={[styles.cardWatermarkAnchor, { transform: [{ scaleX: -1 }] }]}
        pointerEvents="none"
      >
        <SyfBarWatermark
          height={CARD_H * 0.7}
          baseColor="#FFFFFF"
          opacity={settled ? 0.048 : 0.035}
        />
      </View>

      <View style={styles.innerEdge} pointerEvents="none" />

      <View style={styles.magstripe} />

      {settled && (
        <Text style={styles.etchedMark}>14</Text>
      )}

      <View style={styles.sigRow}>
        <View style={styles.signature}>
          <View style={styles.signatureScribble} />
        </View>
        <View style={styles.cvvBlock}>
          <Text style={styles.cvvValue}>•••</Text>
        </View>
      </View>

      <View style={styles.backFoot}>
        <Text style={styles.backFineprint}>
          Issued by Synchrony Bank. Lost or stolen: 1-866-396-8254.{'\n'}
          Customer service: synchrony.com/pulse
        </Text>
        <View style={styles.backFootRow}>
          <View style={styles.syfCorner}>
            <SyfBarMark height={16} variant="yellow" />
            <Text style={styles.syfTextSmall}>synchrony</Text>
          </View>
          <Text style={styles.last4}>·· {last4}</Text>
          <MastercardMark />
        </View>
      </View>
    </>
  );
}

/* ---------- Glyphs ---------- */

function ChipGlyph() {
  return (
    <View style={styles.chip}>
      <Svg width={38} height={28} viewBox="0 0 38 28">
        <Defs>
          <SvgLinearGradient id="chipGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFE89A" />
            <Stop offset="1" stopColor="#C9952D" />
          </SvgLinearGradient>
        </Defs>
        <Rect x={0} y={0} width={38} height={28} rx={5} fill="url(#chipGrad)" />
        <Rect x={5} y={6} width={28} height={1} fill="rgba(10,14,26,0.35)" />
        <Rect x={5} y={11} width={28} height={1} fill="rgba(10,14,26,0.35)" />
        <Rect x={5} y={16} width={28} height={1} fill="rgba(10,14,26,0.35)" />
        <Rect x={5} y={21} width={28} height={1} fill="rgba(10,14,26,0.35)" />
        <Rect x={13} y={4} width={1} height={20} fill="rgba(10,14,26,0.35)" />
        <Rect x={24} y={4} width={1} height={20} fill="rgba(10,14,26,0.35)" />
      </Svg>
    </View>
  );
}

function ContactlessGlyph() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M7 8a7 7 0 0 1 0 8" stroke="rgba(255,255,255,0.65)" strokeWidth={1.7} strokeLinecap="round" />
      <Path d="M11 5a11 11 0 0 1 0 14" stroke="rgba(255,255,255,0.48)" strokeWidth={1.7} strokeLinecap="round" />
      <Path d="M15 2a15 15 0 0 1 0 20" stroke="rgba(255,255,255,0.30)" strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

function MastercardMark() {
  return (
    <View style={styles.mcRow}>
      <Svg width={40} height={24} viewBox="0 0 44 28">
        <Defs>
          <SvgRadialGradient id="mcRed" cx="0.45" cy="0.45" r="0.6">
            <Stop offset="0" stopColor="#FF6B5B" />
            <Stop offset="1" stopColor="#E53935" />
          </SvgRadialGradient>
          <SvgRadialGradient id="mcYellow" cx="0.55" cy="0.45" r="0.6">
            <Stop offset="0" stopColor="#FFD24D" />
            <Stop offset="1" stopColor="#F5A623" />
          </SvgRadialGradient>
        </Defs>
        <Circle cx={16} cy={14} r={11} fill="url(#mcRed)" />
        <Circle cx={28} cy={14} r={11} fill="url(#mcYellow)" opacity={0.92} />
        <Path
          d="M22 5.5 a11 11 0 0 1 0 17 a11 11 0 0 1 0 -17z"
          fill="#FF8E3C"
          opacity={0.65}
        />
      </Svg>
      <Text style={styles.mcText}>mastercard</Text>
    </View>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 0,
    paddingBottom: 0,
  },
  cardArea: {
    // width/height set inline from props
  },
  card: {
    position: 'absolute',
    borderRadius: radius.xl + 2,
    overflow: 'hidden',
    padding: spacing.lg,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backfaceVisibility: 'hidden',
    backgroundColor: colors.syfNavyDeep,
    // Colored shadow does the "lit from beneath" work — no extra rectangle.
    shadowColor: colors.syfBlue,
    shadowOffset: { width: 0, height: 22 },
    shadowOpacity: 0.55,
    shadowRadius: 38,
    elevation: 18,
  },
  cardBack: {
    paddingTop: spacing.sm,
  },
  thumbnailWrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailCard: {
    position: 'relative',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 10,
  },
  cardWatermarkAnchor: {
    position: 'absolute',
    right: 20,
    top: '50%',
    transform: [{ translateY: -(CARD_H * 0.7) / 2 }],
  },
  specular: {
    position: 'absolute',
    top: -20,
    left: -40,
    width: 180,
    height: 120,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 90,
    transform: [{ rotate: '-25deg' }],
    pointerEvents: 'none',
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 36,
  },
  innerEdge: {
    position: 'absolute',
    top: 1,
    left: 1,
    right: 1,
    bottom: 1,
    borderRadius: radius.xl + 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  bloomTop: {
    position: 'absolute',
    top: -180,
    right: -140,
    width: 320,
    height: 320,
    borderRadius: 320,
    backgroundColor: 'rgba(94, 200, 255, 0.10)',
  },
  bloomBottom: {
    position: 'absolute',
    bottom: -200,
    left: -120,
    width: 300,
    height: 300,
    borderRadius: 300,
    backgroundColor: 'rgba(0, 115, 230, 0.10)',
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  wordmark: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -1.1,
    lineHeight: 34,
  },
  tagline: {
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 1.4,
    marginTop: 3,
    textTransform: 'uppercase',
  },
  syfCorner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  syfText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
    letterSpacing: 0.4,
  },
  syfTextSmall: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.3,
  },
  middle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  chip: {
    width: 38,
    height: 28,
    borderRadius: 6,
    overflow: 'hidden',
  },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  label: {
    fontSize: 9,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: 1.4,
  },
  last4: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.78)',
    letterSpacing: 1.6,
  },
  mcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  mcText: {
    fontSize: 8,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.6,
    textTransform: 'lowercase',
    marginLeft: 2,
  },

  /* Back face */
  magstripe: {
    height: 38,
    backgroundColor: '#0A0F1E',
    marginHorizontal: -spacing.lg,
    marginTop: spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0,0,0,0.5)',
  },
  etchedMark: {
    position: 'absolute',
    top: 72,
    right: 32,
    fontSize: 9,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.18)',
    letterSpacing: 2,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  sigRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  signature: {
    flex: 1,
    height: 28,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  signatureScribble: {
    height: 1.5,
    width: '55%',
    backgroundColor: '#0A0F1E',
    opacity: 0.45,
    borderRadius: 1,
  },
  cvvBlock: {
    width: 60,
    height: 28,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cvvValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0A0F1E',
    letterSpacing: 2,
  },
  backFoot: {
    gap: 8,
  },
  backFineprint: {
    fontSize: 8,
    lineHeight: 11,
    color: 'rgba(255,255,255,0.52)',
    letterSpacing: 0.1,
  },
  backFootRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
