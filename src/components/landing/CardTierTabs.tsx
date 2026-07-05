import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { CardArtThumbnail } from '@/components/CardArt';
import { getTier, type CardTier } from '@/components/landing/cardTiers';
import { GoldButton } from '@/components/landing/LandingShared';
import { useLandingLayout } from '@/components/landing/useLandingLayout';
import {
  landingColors,
  landingRadius,
  landingShadow,
  landingSpacing,
  landingTypography,
} from '@/theme/landingTheme';

type Props = {
  selectedTier: CardTier;
  onSelectTier: (tier: CardTier) => void;
};

const TABS: CardTier[] = ['premier', 'plus', 'starter'];

export function CardTierTabs({ selectedTier, onSelectTier }: Props) {
  const tier = getTier(selectedTier);
  const { isWide } = useLandingLayout();

  return (
    <View style={styles.section}>
      <View style={styles.tabRow}>
        {TABS.map((id) => {
          const t = getTier(id);
          const active = id === selectedTier;
          return (
            <Pressable
              key={id}
              onPress={() => onSelectTier(id)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabTitle, active && styles.tabTitleActive]} numberOfLines={2}>
                {t.tabTitle}
              </Text>
              <Text style={[styles.tabSub, active && styles.tabSubActive]}>{t.tabSubtitle}</Text>
            </Pressable>
          );
        })}
      </View>

      <Animated.View
        key={selectedTier}
        entering={FadeIn.duration(260)}
        exiting={FadeOut.duration(180)}
        style={[styles.panel, landingShadow.card, isWide && styles.panelWide]}
      >
        <View style={[styles.panelVisual, isWide && styles.panelVisualWide]}>
          <CardArtThumbnail firstName="Joseph" scale={isWide ? 0.62 : 0.52} />
        </View>

        <View style={[styles.panelCopy, isWide && styles.panelCopyWide]}>
          <Text style={[landingTypography.cardTitle, styles.panelTitle]}>{tier.shortTitle}</Text>
          <Text style={styles.panelDesc}>{tier.description}</Text>
          <Text style={styles.greatForLabel}>Great for:</Text>
          <Text style={styles.greatForValue}>{tier.greatFor}</Text>
          {!tier.invitationOnly ? (
            <GoldButton label={tier.cta} style={styles.panelCta} />
          ) : (
            <Text style={styles.inviteOnly}>{tier.cta}</Text>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: landingColors.sectionMuted,
    paddingVertical: landingSpacing.sectionY,
    paddingHorizontal: landingSpacing.contentX,
    gap: 20,
  },
  tabRow: {
    gap: 10,
  },
  tab: {
    borderRadius: landingRadius.card,
    borderWidth: 1,
    borderColor: landingColors.borderGray,
    backgroundColor: landingColors.background,
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 4,
  },
  tabActive: {
    borderColor: landingColors.syfBlue,
    backgroundColor: landingColors.highlightBlue,
  },
  tabTitle: {
    ...landingTypography.nav,
    color: landingColors.textSecondary,
    fontSize: 12,
  },
  tabTitleActive: {
    color: landingColors.textPrimary,
  },
  tabSub: {
    ...landingTypography.bodySm,
    color: landingColors.textSecondary,
  },
  tabSubActive: {
    color: landingColors.textPrimary,
    fontWeight: '600',
  },
  panel: {
    backgroundColor: landingColors.background,
    borderRadius: landingRadius.card,
    borderWidth: 1,
    borderColor: landingColors.borderGray,
    padding: 24,
    gap: 24,
  },
  panelWide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  panelVisual: {
    alignItems: 'center',
  },
  panelVisualWide: {
    flex: 1,
  },
  panelCopy: {
    gap: 10,
  },
  panelCopyWide: {
    flex: 1,
  },
  panelTitle: {
    color: landingColors.textPrimary,
  },
  panelDesc: {
    ...landingTypography.body,
    color: landingColors.textSecondary,
  },
  greatForLabel: {
    ...landingTypography.label,
    color: landingColors.textSecondary,
    marginTop: 4,
  },
  greatForValue: {
    ...landingTypography.bodySm,
    fontWeight: '600',
    color: landingColors.textPrimary,
  },
  panelCta: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  inviteOnly: {
    ...landingTypography.label,
    color: landingColors.textSecondary,
    marginTop: 8,
  },
});
