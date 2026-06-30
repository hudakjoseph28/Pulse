import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';
import { haptics } from '@/lib/haptics';

type Props = {
  visible: boolean;
  merchant: string;
  amount: number;
  insight: {
    budgetContext: string;
    creditImpact: string;
    rankConnection: string;
    recommendation: string;
  };
  onClose: () => void;
};

export function LuminSheet({ visible, merchant, amount, insight, onClose }: Props) {
  const handleClose = () => {
    haptics.light();
    onClose();
  };

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={handleClose}>
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.kicker}>LUMEN INSIGHT</Text>
              <Text style={styles.title}>{merchant}</Text>
              <Text style={styles.amount}>${amount.toFixed(2)}</Text>
            </View>
            <Pressable onPress={handleClose} style={styles.closeBtn}>
              <Text style={styles.close}>✕</Text>
            </Pressable>
          </View>

          {/* Structured content */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Budget Fit</Text>
            <Text style={styles.sectionBody}>{insight.budgetContext}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Credit Impact</Text>
            <Text style={styles.sectionBody}>{insight.creditImpact}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rank Connection</Text>
            <Text style={styles.sectionBody}>{insight.rankConnection}</Text>
          </View>

          <View style={[styles.section, styles.last]}>
            <Text style={styles.sectionTitle}>Recommendation</Text>
            <Text style={styles.sectionBody}>{insight.recommendation}</Text>
          </View>

          <Pressable onPress={handleClose} style={styles.doneBtn}>
            <Text style={styles.doneText}>Got it</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  kicker: {
    ...typography.micro,
    color: colors.syfBlue,
    letterSpacing: 1.6,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    marginTop: 4,
  },
  amount: {
    ...typography.heading,
    color: colors.syfYellow,
    marginTop: 2,
  },
  closeBtn: {
    padding: 8,
  },
  close: {
    fontSize: 18,
    color: colors.textTertiary,
  },
  section: {
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  last: {
    borderBottomWidth: 0,
  },
  sectionTitle: {
    ...typography.micro,
    color: colors.syfYellow,
    letterSpacing: 1,
    marginBottom: 4,
  },
  sectionBody: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  doneBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.syfBlue,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  doneText: {
    ...typography.bodyEmphasis,
    color: colors.contrast,
  },
});
