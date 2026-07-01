import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardArt } from '@/components/CardArt';
import { colors, radius, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Ritual'>;

export function RitualScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [glowing, setGlowing] = useState(false);

  const activate = () => {
    if (!name.trim()) return;
    haptics.medium();
    setGlowing(true);
    setTimeout(() => navigation.navigate('Reveal', { firstName: name.trim() }), 850);
  };

  return (
    <LinearGradient colors={[colors.bgGradient[0], colors.bgGradient[1], colors.bgGradient[2]]} style={styles.bg}>
      <View style={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}>
        <Animated.View entering={FadeInDown.duration(500)}>
          <Text style={styles.kicker}>STEP 1 OF 3</Text>
          <Text style={styles.headline}>Activate your Synchrony Pulse card.</Text>
          <Text style={styles.sub}>
            This establishes your official credit relationship with Synchrony Bank.
            Your name will appear on the card exactly as entered.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeIn.delay(220).duration(600)} style={styles.cardSlot}>
          <CardArt firstName={name} settled={glowing} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(380).duration(500)} style={styles.bottomGroup}>
          <View style={styles.inputWrap}>
            <Text style={styles.inputLabel}>Cardholder name (legal first name)</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              autoFocus
              placeholder="Alex"
              placeholderTextColor="rgba(251,248,243,0.4)"
              style={styles.input}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={activate}
            />
          </View>

          <View style={styles.consent}>
            <Text style={styles.consentText}>
              By tapping Activate &amp; Agree, you confirm you are 18+ and agree to Synchrony Bank’s
              Credit Card Agreement and the Pulse Terms of Service.
            </Text>
          </View>

          <Pressable
            onPress={activate}
            disabled={!name.trim()}
            style={[styles.cta, !name.trim() && styles.ctaDisabled]}
            accessibilityRole="button"
          >
            <Text style={styles.ctaLabel}>Activate &amp; Agree</Text>
          </Pressable>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
  },
  kicker: {
    ...typography.micro,
    color: colors.semantic.info,
    letterSpacing: 2,
  },
  headline: {
    ...typography.title,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  sub: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  cardSlot: {
    alignItems: 'center',
  },
  bottomGroup: {
    gap: spacing.md,
  },
  inputWrap: {
    gap: spacing.xs,
  },
  inputLabel: {
    ...typography.micro,
    color: colors.textTertiary,
    letterSpacing: 1.4,
  },
  input: {
    ...typography.heading,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineStrong,
  },
  cta: {
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.textPrimary,
    alignItems: 'center',
  },
  ctaDisabled: {
    opacity: 0.35,
  },
  ctaLabel: {
    ...typography.bodyEmphasis,
    color: colors.bg,
  },
  consent: {
    backgroundColor: colors.glass,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  consentText: {
    ...typography.caption,
    color: colors.textTertiary,
    lineHeight: 16,
  },
});
