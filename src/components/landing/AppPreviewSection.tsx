import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CardArtThumbnail } from '@/components/CardArt';
import { CheckBullet, GoldButton } from '@/components/landing/LandingShared';
import { useLandingLayout } from '@/components/landing/useLandingLayout';
import {
  landingColors,
  landingRadius,
  landingSpacing,
  landingTypography,
} from '@/theme/landingTheme';

const BULLETS = [
  'See how each purchase affects your credit habits',
  'Track payment streaks and rank progress',
  'Split big purchases into safer payoff plans',
  'Earn partner rewards at brands students actually use',
];

type Props = {
  onSeeApp?: () => void;
};

export function AppPreviewSection({ onSeeApp }: Props) {
  const { isWide } = useLandingLayout();

  return (
    <View style={styles.section}>
      <View style={[styles.inner, isWide && styles.innerWide]}>
        <View style={[styles.copy, isWide && styles.copyWide]}>
          <Text style={[landingTypography.sectionTitle, styles.title]}>
            Manage your credit on the go
          </Text>

          <View style={styles.bullets}>
            {BULLETS.map((b) => (
              <CheckBullet key={b} text={b} dark />
            ))}
          </View>

          <GoldButton label="See Pulse in action" onPress={onSeeApp} style={styles.cta} />
        </View>

        <View style={[styles.phoneWrap, isWide && styles.phoneWrapWide]}>
          <View style={styles.phone}>
            <View style={styles.notch} />
            <LinearGradient
              colors={[landingColors.syfNavy, '#0A1F47']}
              style={styles.phoneScreen}
            >
              <Text style={styles.phoneEyebrow}>PULSE STATUS</Text>
              <Text style={styles.phoneStatus}>Steady</Text>
              <View style={styles.phoneCard}>
                <CardArtThumbnail firstName="Joseph" scale={0.38} />
              </View>
              <View style={styles.phonePills}>
                <View style={styles.pill} />
                <View style={[styles.pill, styles.pillWide]} />
              </View>
            </LinearGradient>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: landingColors.footerDark,
    paddingVertical: landingSpacing.sectionY + 8,
    paddingHorizontal: landingSpacing.contentX,
  },
  inner: {
    gap: 32,
    alignItems: 'center',
    maxWidth: 1100,
    alignSelf: 'center',
    width: '100%',
  },
  innerWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  copy: {
    gap: 20,
    width: '100%',
  },
  copyWide: {
    flex: 1,
    maxWidth: 480,
  },
  title: {
    color: '#FFFFFF',
  },
  bullets: {
    gap: 12,
  },
  cta: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  phoneWrap: {
    alignItems: 'center',
  },
  phoneWrapWide: {
    flex: 1,
    maxWidth: 320,
  },
  phone: {
    width: 260,
    height: 520,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.35,
    shadowRadius: 32,
    elevation: 12,
  },
  notch: {
    alignSelf: 'center',
    width: 90,
    height: 24,
    borderRadius: 14,
    backgroundColor: landingColors.footerDark,
    marginBottom: 8,
  },
  phoneScreen: {
    flex: 1,
    borderRadius: 28,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  phoneEyebrow: {
    ...landingTypography.label,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 8,
  },
  phoneStatus: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  phoneCard: {
    marginVertical: 12,
  },
  phonePills: {
    width: '100%',
    gap: 8,
    marginTop: 8,
  },
  pill: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
    width: '60%',
    alignSelf: 'center',
  },
  pillWide: {
    width: '85%',
  },
});
