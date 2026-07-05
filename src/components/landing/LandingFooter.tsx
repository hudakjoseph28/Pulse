import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SyfBarMark } from '@/components/SynchronyMark';
import {
  landingColors,
  landingSpacing,
  landingTypography,
} from '@/theme/landingTheme';

export function LandingFooter() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.lockup}>
        <SyfBarMark height={20} variant="yellow" />
        <View>
          <Text style={styles.logoTitle}>Pulse</Text>
          <Text style={styles.logoSub}>by Synchrony</Text>
        </View>
      </View>

      <View style={styles.links}>
        {(['Privacy', 'Terms', 'Help'] as const).map((link) => (
          <Pressable key={link} hitSlop={8}>
            <Text style={styles.link}>{link}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.disclaimer}>
        Pulse is a demonstration product built for educational and presentation purposes.
        All account data is simulated. Educational guidance only — not financial, legal, tax,
        or investment advice. Issued by Synchrony Bank. Synchrony and Mastercard are
        trademarks of their respective owners.
      </Text>

      <Text style={styles.copy}>© 2026 Pulse by Synchrony</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: landingColors.footerDark,
    paddingTop: landingSpacing.sectionY,
    paddingHorizontal: landingSpacing.contentX,
    gap: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  logoSub: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.65)',
  },
  links: {
    flexDirection: 'row',
    gap: 20,
  },
  link: {
    ...landingTypography.nav,
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
  },
  disclaimer: {
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.55)',
  },
  copy: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
  },
});
