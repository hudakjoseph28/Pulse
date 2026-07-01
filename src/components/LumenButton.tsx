import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useStore } from '@/state/store';
import { colors, radius, typography } from '@/theme';
import type { LumenSurface } from '@/state/types';

type Props = {
  surface: LumenSurface;
  transactionId?: string;
  label?: string;
  style?: ViewStyle;
};

/** Consistent "Ask Lumen" entry point used across screens. */
export function LumenButton({ surface, transactionId, label = 'Ask Lumen', style }: Props) {
  const openLumen = useStore((s) => s.openLumen);
  return (
    <Pressable style={[styles.btn, style]} onPress={() => openLumen({ surface, transactionId })}>
      <View style={styles.mark}>
        <Text style={styles.markL}>L</Text>
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(94,200,255,0.4)',
    backgroundColor: 'rgba(94,200,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  mark: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(94,200,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markL: { fontSize: 11, fontWeight: '700', color: colors.semantic.info },
  label: { ...typography.caption, color: colors.semantic.info, fontWeight: '700' },
});
