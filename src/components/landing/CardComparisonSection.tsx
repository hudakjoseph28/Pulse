import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CardArtThumbnail } from '@/components/CardArt';
import {
  CARD_TIERS,
  type CardTier,
  type CardTierData,
} from '@/components/landing/cardTiers';
import {
  CashBackBadge,
  CheckBullet,
  GoldButton,
  SectionHeading,
} from '@/components/landing/LandingShared';
import { useLandingLayout } from '@/components/landing/useLandingLayout';
import {
  landingColors,
  landingRadius,
  landingShadow,
  landingSpacing,
  landingTypography,
} from '@/theme/landingTheme';

const CARD_WIDTH = 300;
const CARD_SNAP = CARD_WIDTH + landingSpacing.cardGap;

type Props = {
  selectedTier: CardTier;
  onSelectTier: (tier: CardTier) => void;
};

export function CardComparisonSection({ selectedTier, onSelectTier }: Props) {
  const { isWide } = useLandingLayout();

  return (
    <View style={styles.section}>
      <SectionHeading
        title="Explore Pulse Student Cards"
        subtitle="Our student cards come with a $0 annual fee and tools to help first-time cardholders build confidence."
      />

      {isWide ? (
        <View style={styles.row}>
          {CARD_TIERS.map((tier) => (
            <ComparisonCard
              key={tier.id}
              tier={tier}
              selected={selectedTier === tier.id}
              onPress={() => onSelectTier(tier.id)}
              style={styles.flexCard}
            />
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
          {CARD_TIERS.map((tier) => (
            <ComparisonCard
              key={tier.id}
              tier={tier}
              selected={selectedTier === tier.id}
              onPress={() => onSelectTier(tier.id)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function ComparisonCard({
  tier,
  selected,
  onPress,
  style,
}: {
  tier: CardTierData;
  selected: boolean;
  onPress: () => void;
  style?: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.cardOuter,
        selected && styles.cardOuterSelected,
        style,
      ]}
    >
      <View style={[styles.card, selected && styles.cardSelected, landingShadow.card]}>
        <View style={styles.cardTop}>
          <CardArtThumbnail firstName="Joseph" scale={0.42} />
          <View style={styles.badgeAnchor}>
            <CashBackBadge label={tier.badge} size="sm" />
          </View>
        </View>

        <Text style={[landingTypography.cardTitle, styles.cardTitle]}>{tier.title}</Text>
        <Text style={styles.description}>{tier.description}</Text>

        <View style={styles.bullets}>
          {tier.bullets.map((b) => (
            <CheckBullet key={b} text={b} />
          ))}
        </View>

        <Text style={styles.greatForLabel}>Great for:</Text>
        <Text style={styles.greatForValue}>{tier.greatFor}</Text>

        {tier.invitationOnly ? (
          <Text style={styles.inviteOnly}>{tier.cta}</Text>
        ) : (
          <GoldButton label={tier.cta} style={styles.cardCta} />
        )}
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
    alignItems: 'stretch',
  },
  flexCard: {
    flex: 1,
  },
  scrollContent: {
    gap: landingSpacing.cardGap,
    paddingRight: landingSpacing.contentX,
  },
  cardOuter: {
    width: CARD_WIDTH,
    borderRadius: landingRadius.card + 4,
    padding: 4,
  },
  cardOuterSelected: {
    backgroundColor: landingColors.highlightBlue,
  },
  card: {
    flex: 1,
    backgroundColor: landingColors.background,
    borderRadius: landingRadius.card,
    borderWidth: 1,
    borderColor: landingColors.borderGray,
    padding: 20,
    gap: 12,
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: landingColors.syfBlue,
    transform: [{ scale: 1.01 }],
  },
  cardTop: {
    alignItems: 'center',
    marginBottom: 4,
    position: 'relative',
  },
  badgeAnchor: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  cardTitle: {
    color: landingColors.textPrimary,
  },
  description: {
    ...landingTypography.bodySm,
    color: landingColors.textSecondary,
  },
  bullets: {
    gap: 8,
    marginTop: 4,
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
  cardCta: {
    marginTop: 8,
    alignSelf: 'stretch',
  },
  inviteOnly: {
    ...landingTypography.label,
    color: landingColors.textSecondary,
    marginTop: 12,
    textAlign: 'center',
  },
});
