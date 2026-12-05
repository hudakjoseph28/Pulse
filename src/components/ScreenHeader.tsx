import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography } from '@/theme';

type Props = {
  title: string;
  kicker?: string;
  /** Override default goBack — e.g. always return to Home in demo flows */
  onBack?: () => void;
};

export function ScreenHeader({ title, kicker, onBack }: Props) {
  const navigation = useNavigation();
  return (
    <Animated.View entering={FadeIn.duration(250)} style={styles.row}>
      <Pressable
        onPress={onBack ?? (() => navigation.goBack())}
        style={styles.backBtn}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <Text style={styles.backText}>←</Text>
      </Pressable>
      <View style={styles.titleWrap}>
        {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={{ width: 36 }} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.xs,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  backText: {
    color: colors.textPrimary,
    fontSize: 18,
    lineHeight: 18,
  },
  titleWrap: {
    alignItems: 'center',
  },
  kicker: {
    ...typography.micro,
    color: colors.textTertiary,
  },
  title: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
});
