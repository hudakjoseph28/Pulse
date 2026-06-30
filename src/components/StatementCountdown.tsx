import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';

type Props = {
  statementClosesInDays: number;
  paymentDueInDays: number;
  currentBalance: number;
  recommendedPayment: number;
};

export function StatementCountdown({
  statementClosesInDays,
  paymentDueInDays,
  currentBalance,
  recommendedPayment,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.cell}>
          <Text style={styles.label}>Statement closes</Text>
          <Text style={styles.value}>{statementClosesInDays}d</Text>
        </View>
        <View style={styles.cell}>
          <Text style={styles.label}>Payment due</Text>
          <Text style={styles.value}>{paymentDueInDays}d</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <View style={styles.cell}>
          <Text style={styles.label}>Current balance</Text>
          <Text style={styles.balance}>${currentBalance.toFixed(2)}</Text>
        </View>
        <View style={styles.cell}>
          <Text style={styles.label}>Pay this</Text>
          <Text style={[styles.balance, { color: colors.syfYellow }]}>${recommendedPayment.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  cell: {
    flex: 1,
  },
  label: {
    ...typography.micro,
    color: colors.textTertiary,
    letterSpacing: 0.8,
  },
  value: {
    ...typography.heading,
    color: colors.textPrimary,
    marginTop: 2,
  },
  balance: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: spacing.xs,
  },
});
