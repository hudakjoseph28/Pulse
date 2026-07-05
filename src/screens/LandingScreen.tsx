import React, { useCallback, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { HeroSection } from '@/components/landing/HeroSection';
import { CardComparisonSection } from '@/components/landing/CardComparisonSection';
import { CardTierTabs } from '@/components/landing/CardTierTabs';
import { RewardsCalculator } from '@/components/landing/RewardsCalculator';
import { AppPreviewSection } from '@/components/landing/AppPreviewSection';
import { ResourceCardsSection } from '@/components/landing/ResourceCardsSection';
import { LandingFooter } from '@/components/landing/LandingFooter';
import type { CardTier } from '@/components/landing/cardTiers';
import { landingColors } from '@/theme/landingTheme';

type Props = {
  onEnterApp?: () => void;
};

export function LandingScreen({ onEnterApp }: Props) {
  const [selectedTier, setSelectedTier] = useState<CardTier>('premier');
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
        setHeaderScrolled(e.nativeEvent.contentOffset.y > 8);
      },
    },
  );

  const onNavPress = useCallback((_link: string) => {
    // Placeholder — section anchors can be wired later
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <LandingHeader scrolled={headerScrolled} onNavPress={onNavPress} />

        <HeroSection />

        <CardComparisonSection
          selectedTier={selectedTier}
          onSelectTier={setSelectedTier}
        />

        <CardTierTabs
          selectedTier={selectedTier}
          onSelectTier={setSelectedTier}
        />

        <RewardsCalculator selectedTier={selectedTier} />

        <AppPreviewSection onSeeApp={onEnterApp} />

        <ResourceCardsSection />

        <LandingFooter />
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: landingColors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
