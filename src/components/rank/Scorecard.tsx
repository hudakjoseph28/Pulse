import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';

type Props = {
  icon: string;
  label: string;
  value: string;
  grade: string;
  tone?: 'good' | 'warn' | 'neutral';
};

export function Scorecard({ icon, label, value, grade, tone = 'good' }: Props) {
  const gradeColor =
    tone === 'good' ? colors.semantic.healthy : tone === 'warn' ? colors.syfYellow : colors.textSecondary;

  return (
    <View style={styles.card}>
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.body}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <Text style={[styles.grade, { color: gradeColor }]}>{grade}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
  },
  icon: {
    fontSize: 16,
    width: 22,
    textAlign: 'center',
  },
  body: {
    flex: 1,
    gap: 1,
  },
  label: {
    ...typography.caption,
    color: colors.textTertiary,
    fontSize: 11,
  },
  value: {
    ...typography.bodyEmphasis,
    color: colors.textPrimary,
    fontSize: 14,
  },
  grade: {
    ...typography.caption,
    fontWeight: '700',
    fontSize: 12,
  },
});
