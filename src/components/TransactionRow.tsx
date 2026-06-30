import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { colors, radius, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';
import { formatCurrency, formatRelativeTime } from '@/lib/format';
import type { Transaction, TransactionCategory } from '@/state/types';

type Props = {
  transaction: Transaction & { location?: string; creditImpact?: 'Low' | 'Medium' | 'High' };
  onExpand?: () => void;
  onAskLumin?: (tx: any) => void;
  /** Compact mode: minimal padding, no background, for use inside other cards */
  compact?: boolean;
};

const categoryGlyph: Record<TransactionCategory, string> = {
  coffee: '☕',
  dining: '🍽',
  transport: '🚗',
  shopping: '🛍',
  subscription: '🔄',
  groceries: '🛒',
  payment: '✓',
};

export function TransactionRow({ transaction, onExpand, onAskLumin, compact = false }: Props) {
  const [expanded, setExpanded] = useState(false);
  const isPayment = transaction.amount < 0;

  const toggle = () => {
    haptics.selection();
    const next = !expanded;
    setExpanded(next);
    if (next && onExpand) onExpand();
  };

  const handleAskLumin = () => {
    haptics.light();
    onAskLumin?.(transaction);
  };

  return (
    <Animated.View
      style={[styles.wrap, compact && styles.wrapCompact]}
      layout={LinearTransition.springify().damping(22)}
    >
      <Pressable onPress={toggle} style={styles.row} accessibilityRole="button">
        <View style={[styles.icon, isPayment && styles.iconPositive]}>
          <Text style={[styles.glyph, isPayment && styles.glyphPositive]}>
            {categoryGlyph[transaction.category]}
          </Text>
        </View>

        <View style={styles.meta}>
          <Text style={styles.merchant} numberOfLines={1}>
            {transaction.merchant}
          </Text>
          <Text style={styles.metaLine} numberOfLines={1}>
            {formatRelativeTime(transaction.occurredAt)}
            {transaction.location ? `  ·  ${transaction.location}` : ''}
          </Text>
        </View>

        <View style={styles.right}>
          <Text style={[styles.amount, isPayment && styles.amountPositive]}>
            {isPayment ? '+' : '-'}
            {formatCurrency(Math.abs(transaction.amount)).replace('-', '')}
          </Text>
        </View>
      </Pressable>

      {expanded && !compact && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.expanded}>
          <Text style={styles.lesson}>{transaction.lesson}</Text>
          {onAskLumin && (
            <Pressable onPress={handleAskLumin} style={styles.askChip}>
              <Text style={styles.askText}>Ask Lumen</Text>
            </Pressable>
          )}
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  wrapCompact: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPositive: {
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
  },
  glyph: {
    fontSize: 16,
  },
  glyphPositive: {
    color: colors.semantic.healthy,
    fontWeight: '700',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  merchant: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
  },
  metaLine: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  amountPositive: {
    color: colors.semantic.healthy,
  },
  expanded: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: spacing.sm,
  },
  lesson: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  askChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0, 115, 230, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(94, 200, 255, 0.32)',
  },
  askText: {
    ...typography.micro,
    color: colors.semantic.info,
    letterSpacing: 0.6,
  },
});
