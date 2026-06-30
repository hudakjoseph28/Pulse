import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TransactionRow } from '@/components/TransactionRow';
import { EmptyState } from '@/components/EmptyState';
import { colors, radius, spacing, typography } from '@/theme';
import { useStore } from '@/state/store';

export function ActivityScreen() {
  const navigation = useNavigation();
  const transactions = useStore((s) => s.transactions);

  return (
    <ScreenContainer>
      <Animated.View entering={FadeIn.duration(300)} style={styles.topRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={styles.topTitle}>Activity</Text>
        <View style={{ width: 32 }} />
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(60).duration(300).springify().damping(20)}
        style={styles.header}
      >
        <Text style={styles.subtitle}>Tap any transaction to see what it means.</Text>
      </Animated.View>

      {transactions.length === 0 ? (
        <Animated.View entering={FadeInDown.delay(100).duration(300)}>
          <EmptyState
            glyph={'·'}
            title="Your story starts soon."
            body="Make your first purchase and watch how it shapes your credit."
          />
        </Animated.View>
      ) : (
        <Animated.View
          entering={FadeInDown.delay(100).duration(320)}
          style={styles.list}
        >
          {transactions.map((t, i) => (
            <View key={t.id}>
              {i > 0 && <View style={styles.divider} />}
              <TransactionRow transaction={t} />
            </View>
          ))}
        </Animated.View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.xs,
  },
  backBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  backText: {
    color: colors.textPrimary,
    fontSize: 18,
    lineHeight: 18,
  },
  topTitle: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  header: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  list: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    overflow: 'hidden',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: spacing.md,
    backgroundColor: colors.line,
  },
});
