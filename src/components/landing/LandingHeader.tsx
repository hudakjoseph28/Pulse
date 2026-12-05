import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SyfBarMark } from '@/components/SynchronyMark';
import { GoldButton } from '@/components/landing/LandingShared';
import { useLandingLayout } from '@/components/landing/useLandingLayout';
import {
  landingColors,
  landingShadow,
  landingSpacing,
  landingTypography,
} from '@/theme/landingTheme';

const NAV_LINKS = ['Credit', 'Rewards', 'Learn', 'Marketplace', 'Help'] as const;

type Props = {
  scrolled?: boolean;
  onNavPress?: (link: string) => void;
};

export function LandingHeader({ scrolled, onNavPress }: Props) {
  const insets = useSafeAreaInsets();
  const { isWide } = useLandingLayout();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 8 },
          scrolled && landingShadow.header,
        ]}
      >
        <View style={styles.inner}>
          <View style={styles.logo}>
            <SyfBarMark height={22} variant="yellow" />
            <View>
              <Text style={styles.logoTitle}>Pulse</Text>
              <Text style={styles.logoSub}>by Synchrony</Text>
            </View>
          </View>

          {isWide ? (
            <View style={styles.nav}>
              {NAV_LINKS.map((link) => (
                <Pressable key={link} onPress={() => onNavPress?.(link)} hitSlop={8}>
                  <Text style={styles.navLink}>{link}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.spacer} />
          )}

          <View style={styles.actions}>
            {!isWide ? (
              <Pressable
                onPress={() => setMenuOpen(true)}
                hitSlop={12}
                accessibilityLabel="Open menu"
              >
                <Text style={styles.iconBtn}>≡</Text>
              </Pressable>
            ) : (
              <Pressable hitSlop={12} accessibilityLabel="Search">
                <Text style={styles.iconBtn}>⌕</Text>
              </Pressable>
            )}
            <GoldButton
              label="SIGN IN"
              onPress={() => {}}
              style={styles.signIn}
            />
          </View>
        </View>
      </View>

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.menuBackdrop} onPress={() => setMenuOpen(false)}>
          <View style={[styles.menuSheet, { paddingTop: insets.top + 16 }]}>
            {NAV_LINKS.map((link) => (
              <Pressable
                key={link}
                onPress={() => {
                  setMenuOpen(false);
                  onNavPress?.(link);
                }}
                style={styles.menuItem}
              >
                <Text style={styles.menuItemText}>{link}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: landingColors.background,
    borderBottomWidth: 1,
    borderBottomColor: landingColors.borderGray,
    paddingBottom: 12,
    paddingHorizontal: landingSpacing.contentX,
    zIndex: 10,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  logoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: landingColors.textPrimary,
    letterSpacing: -0.4,
  },
  logoSub: {
    fontSize: 10,
    fontWeight: '600',
    color: landingColors.textSecondary,
    letterSpacing: 0.3,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    flex: 1,
    justifyContent: 'center',
  },
  spacer: {
    flex: 1,
  },
  navLink: {
    ...landingTypography.nav,
    color: landingColors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  signIn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  iconBtn: {
    fontSize: 22,
    fontWeight: '600',
    color: landingColors.textPrimary,
    lineHeight: 24,
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(47, 51, 64, 0.35)',
  },
  menuSheet: {
    backgroundColor: landingColors.background,
    paddingHorizontal: landingSpacing.contentX,
    paddingBottom: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  menuItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: landingColors.borderGray,
  },
  menuItemText: {
    ...landingTypography.nav,
    color: landingColors.textPrimary,
    fontSize: 13,
  },
});
