import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/state/store';
import { colors, radius, spacing, typography, shadow } from '@/theme';
import {
  answer,
  labelFor,
  matchQuestion,
  suggestedQuestions,
  LUMEN_DISCLAIMER,
  type LumenChip,
  type LumenResponse,
  type LumenSnapshot,
  type LumenTone,
} from '@/lib/lumen/engine';
import type { AppStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;

function accentFor(tone: LumenTone): string {
  if (tone === 'gold') return colors.syfYellow;
  if (tone === 'warning') return colors.semantic.urgent;
  return colors.semantic.info;
}

/**
 * Lumen — a calm, constrained contextual assistant. Opens as a bottom sheet,
 * leads with suggested questions (never an empty chat box), and answers from
 * the current app state via the local lumenEngine.
 */
export function LumenSheet() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const ctx = useStore((s) => s.lumenContext);
  const closeLumen = useStore((s) => s.closeLumen);

  // Freshness signals — rebuild the snapshot when these change.
  const balance = useStore((s) => s.currentBalance);
  const pulseStatus = useStore((s) => s.pulseStatus);
  const points = useStore((s) => s.pulsePoints);

  const [response, setResponse] = useState<LumenResponse | null>(null);
  const [text, setText] = useState('');

  const translateY = useSharedValue(600);
  const opacity = useSharedValue(0);

  const snapshot: LumenSnapshot | null = useMemo(() => {
    if (!ctx) return null;
    const st = useStore.getState();
    const tx = ctx.transactionId
      ? st.transactions.find((t) => t.id === ctx.transactionId)
      : st.transactions.find((t) => t.impact);
    const limit = st.creditLimit;
    return {
      balance: st.currentBalance,
      limit,
      available: Number((limit - st.currentBalance).toFixed(2)),
      utilPct: limit > 0 ? Math.round((st.currentBalance / limit) * 100) : 0,
      pulseStatus: st.pulseStatus,
      dueDateLabel: st.dueDateLabel,
      statementCloseLabel: st.statementCloseLabel,
      rank: st.currentRank,
      rewardMultiplier: st.rewardMultiplier,
      points: st.pulsePoints,
      onTimeStreakMonths: st.onTimeStreakMonths,
      noInterestStreakMonths: st.noInterestStreakMonths,
      safeUtilizationStreakMonths: st.safeUtilizationStreakMonths,
      apartmentReadyProgress: st.apartmentReadyProgress,
      redemptionLabel: st.redemptionTarget.label,
      redemptionRequired: st.redemptionTarget.requiredPoints,
      transaction: tx,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx?.surface, ctx?.transactionId, balance, pulseStatus, points]);

  const suggestions: LumenChip[] = useMemo(
    () => (ctx && snapshot ? suggestedQuestions(ctx.surface, snapshot) : []),
    [ctx, snapshot],
  );

  const close = () => {
    translateY.value = withTiming(600, { duration: 240, easing: Easing.in(Easing.cubic) });
    opacity.value = withTiming(0, { duration: 220 }, (finished) => {
      if (finished) runOnJS(closeLumen)();
    });
  };

  useEffect(() => {
    if (!ctx) return;
    setResponse(null);
    setText('');
    translateY.value = withTiming(0, { duration: 380, easing: Easing.out(Easing.cubic) });
    opacity.value = withTiming(1, { duration: 260 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx?.surface, ctx?.transactionId]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (!ctx || !snapshot) return null;

  const handleChip = (id: string) => {
    if (id === 'done') {
      close();
      return;
    }
    if (id === 'go:payplan') {
      close();
      setTimeout(() => navigation.navigate('PayInParts'), 220);
      return;
    }
    setResponse(answer(id, snapshot));
  };

  const submitText = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const id = matchQuestion(trimmed);
    setResponse(answer(id ?? '__fallback__', snapshot));
    setText('');
  };

  const accent = accentFor(response?.tone ?? 'neutral');

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.kav}
        pointerEvents="box-none"
      >
        <Animated.View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }, sheetStyle]}>
          <View style={styles.grabber} />

          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.mark, { borderColor: `${accent}55` }]}>
              <LinearGradient
                colors={[`${accent}44`, 'transparent']}
                start={{ x: 0.2, y: 0 }}
                end={{ x: 0.8, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Text style={[styles.markL, { color: accent }]}>L</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Lumen</Text>
              <Text style={styles.subtitle}>Context from your Pulse</Text>
            </View>
            <Pressable hitSlop={10} onPress={close}>
              <Text style={styles.close}>Close</Text>
            </Pressable>
          </View>

          <Text style={styles.disclaimer}>{LUMEN_DISCLAIMER}</Text>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Response card */}
            {response && (
              <View style={[styles.responseCard, { borderColor: `${accent}44` }]}>
                <View style={[styles.responseRail, { backgroundColor: accent }]} />
                <Text style={styles.responseTitle}>{response.title}</Text>
                <Text style={styles.responseBody}>{response.explanation}</Text>
                {response.suggestedAction ? (
                  <View style={styles.actionRow}>
                    <View style={[styles.actionDot, { backgroundColor: accent }]} />
                    <Text style={styles.actionText}>{response.suggestedAction}</Text>
                  </View>
                ) : null}
              </View>
            )}

            {/* Chips: follow-ups after a response, else suggested questions */}
            <Text style={styles.chipsKicker}>
              {response ? 'FOLLOW UP' : 'SUGGESTED QUESTIONS'}
            </Text>
            <View style={styles.chips}>
              {(response ? response.followUps : suggestions).map((chip) => (
                <Pressable
                  key={chip.id}
                  style={[styles.chip, chip.id === 'go:payplan' && styles.chipPrimary]}
                  onPress={() => handleChip(chip.id)}
                >
                  <Text
                    style={[styles.chipText, chip.id === 'go:payplan' && styles.chipTextPrimary]}
                  >
                    {chip.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          {/* Optional free-text input — secondary to the chips */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Ask about your Pulse, payment, rank…"
              placeholderTextColor={colors.textMuted}
              value={text}
              onChangeText={setText}
              onSubmitEditing={submitText}
              returnKeyType="send"
            />
            <Pressable style={styles.send} onPress={submitText} disabled={!text.trim()}>
              <Text style={[styles.sendText, !text.trim() && { opacity: 0.4 }]}>Ask</Text>
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(3, 8, 20, 0.62)', zIndex: 1500 },
  kav: { flex: 1, justifyContent: 'flex-end', zIndex: 1600 },
  sheet: {
    backgroundColor: '#0A1526',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    maxHeight: '82%',
    ...shadow.blueGlow,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.line,
    marginBottom: spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  markL: { fontSize: 20, fontWeight: '700' },
  title: { ...typography.heading, color: colors.textPrimary },
  subtitle: { ...typography.caption, color: colors.textTertiary },
  close: { ...typography.caption, color: colors.semantic.info, fontWeight: '600' },
  disclaimer: { ...typography.micro, color: colors.textMuted, marginTop: spacing.sm },

  scroll: { marginTop: spacing.sm },
  scrollContent: { paddingBottom: spacing.sm, gap: spacing.sm },

  responseCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.glass,
    padding: spacing.md,
    paddingLeft: spacing.md + 4,
    overflow: 'hidden',
    gap: 8,
  },
  responseRail: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  responseTitle: { ...typography.subheading, color: colors.textPrimary },
  responseBody: { ...typography.body, color: colors.textSecondary, lineHeight: 21 },
  actionRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 2 },
  actionDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  actionText: { ...typography.caption, color: colors.textPrimary, flex: 1, lineHeight: 19 },

  chipsKicker: { ...typography.micro, color: colors.textTertiary, marginTop: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipPrimary: { borderColor: 'rgba(94,200,255,0.5)', backgroundColor: 'rgba(94,200,255,0.12)' },
  chipText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  chipTextPrimary: { color: colors.semantic.info },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
  },
  input: {
    flex: 1,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    color: colors.textPrimary,
    ...typography.caption,
  },
  send: { paddingHorizontal: spacing.sm, paddingVertical: 8 },
  sendText: { ...typography.bodyEmphasis, color: colors.semantic.info },
});
