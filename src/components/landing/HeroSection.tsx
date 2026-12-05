import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CardArt } from '@/components/CardArt';
import {
  CashBackBadge,
  GoldButton,
  OutlineButton,
} from '@/components/landing/LandingShared';
import { useLandingLayout } from '@/components/landing/useLandingLayout';
import {
  landingColors,
  landingSpacing,
  landingTypography,
} from '@/theme/landingTheme';
import { shadow } from '@/theme';

export function HeroSection() {
  const { isWide } = useLandingLayout();

  return (
    <LinearGradient
      colors={[landingColors.heroWash, landingColors.background, '#F4F8FC']}
      locations={[0, 0.55, 1]}
      style={styles.wrap}
    >
      <View style={[styles.inner, isWide && styles.innerWide]}>
        <View style={[styles.copy, isWide && styles.copyWide]}>
          <Text style={styles.eyebrow}>Student Mastercard</Text>
          <Text style={[landingTypography.hero, styles.title]}>Pulse Student Mastercard</Text>
          <Text style={styles.subtext}>
            Build credit, earn rewards, and understand every swipe.
          </Text>

          <View style={styles.badgeRow}>
            <CashBackBadge label="2% BACK" size="lg" />
          </View>

          <View style={[styles.ctaRow, isWide && styles.ctaRowWide]}>
            <GoldButton label="Apply now" style={styles.ctaBtn} />
            <OutlineButton label="See if you prequalify" style={styles.ctaBtn} />
          </View>
        </View>

        <View style={[styles.cardWrap, isWide && styles.cardWrapWide, shadow.blueGlow]}>
          <CardArt firstName="Joseph" />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: landingSpacing.sectionY,
    paddingBottom: landingSpacing.sectionY + 8,
    paddingHorizontal: landingSpacing.contentX,
  },
  inner: {
    gap: 32,
    alignItems: 'center',
  },
  innerWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1100,
    alignSelf: 'center',
    width: '100%',
    gap: 48,
  },
  copy: {
    width: '100%',
    gap: 16,
    alignItems: 'flex-start',
  },
  copyWide: {
    flex: 1,
    maxWidth: 520,
  },
  eyebrow: {
    ...landingTypography.label,
    color: landingColors.syfBlue,
  },
  title: {
    color: landingColors.textPrimary,
  },
  subtext: {
    ...landingTypography.body,
    color: landingColors.textSecondary,
  },
  badgeRow: {
    marginTop: 4,
    marginBottom: 4,
  },
  ctaRow: {
    width: '100%',
    gap: 12,
  },
  ctaRowWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  ctaBtn: {
    alignSelf: 'stretch',
  },
  cardWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapWide: {
    flex: 1,
    maxWidth: 420,
  },
});
