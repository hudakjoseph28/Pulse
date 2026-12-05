import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RESOURCES } from '@/components/landing/cardTiers';
import { SectionHeading } from '@/components/landing/LandingShared';
import { useLandingLayout } from '@/components/landing/useLandingLayout';
import {
  landingColors,
  landingRadius,
  landingShadow,
  landingSpacing,
  landingTypography,
} from '@/theme/landingTheme';

const CARD_WIDTH = 280;
const CARD_SNAP = CARD_WIDTH + landingSpacing.cardGap;

export function ResourceCardsSection() {
  const { isWide } = useLandingLayout();

  return (
    <View style={styles.section}>
      <SectionHeading
        title="Learn with Pulse"
        subtitle="Guides for first-time cardholders — clear, calm, and practical."
      />

      {isWide ? (
        <View style={styles.row}>
          {RESOURCES.map((item) => (
            <ResourceCard key={item.id} title={item.title} meta={item.meta} style={styles.flexCard} />
          ))}
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={CARD_SNAP}
          contentContainerStyle={styles.scrollContent}
        >
          {RESOURCES.map((item) => (
            <ResourceCard key={item.id} title={item.title} meta={item.meta} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function ResourceCard({
  title,
  meta,
  style,
}: {
  title: string;
  meta: string;
  style?: object;
}) {
  return (
    <Pressable style={[styles.card, landingShadow.card, style]} onPress={() => {}}>
      <LinearGradient
        colors={[landingColors.highlightBlue, '#EEF4FA']}
        style={styles.image}
      />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>
        <Text style={styles.meta}>{meta}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: landingColors.background,
    paddingVertical: landingSpacing.sectionY,
    paddingHorizontal: landingSpacing.contentX,
  },
  row: {
    flexDirection: 'row',
    gap: landingSpacing.cardGap,
  },
  flexCard: {
    flex: 1,
  },
  scrollContent: {
    gap: landingSpacing.cardGap,
    paddingRight: landingSpacing.contentX,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: landingColors.background,
    borderRadius: landingRadius.card,
    borderWidth: 1,
    borderColor: landingColors.borderGray,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  body: {
    padding: 16,
    gap: 8,
  },
  title: {
    ...landingTypography.cardTitle,
    fontSize: 17,
    color: landingColors.textPrimary,
  },
  meta: {
    ...landingTypography.bodySm,
    fontSize: 13,
    color: landingColors.textSecondary,
  },
});
