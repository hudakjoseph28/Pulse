import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, radius, spacing, typography } from '@/theme';
import { useStore } from '@/state/store';

type Item = {
  id: string;
  label: string;
  detail?: string;
  icon: React.ReactNode;
};

const iconColor = colors.textSecondary;

const profileItems: Item[] = [
  { id: 'profile', label: 'Profile', icon: <PersonIcon /> },
  { id: 'settings', label: 'Settings', icon: <GearIcon /> },
  { id: 'notifications', label: 'Notifications', detail: 'On', icon: <BellIcon /> },
  { id: 'accounts', label: 'Connected Accounts', detail: '1', icon: <LinkIcon /> },
];

const moreItems: Item[] = [
  { id: 'rewards', label: 'Rewards', icon: <StarIcon /> },
  { id: 'statements', label: 'Statements', icon: <DocIcon /> },
  { id: 'privacy', label: 'Privacy', icon: <ShieldIcon /> },
  { id: 'support', label: 'Support', icon: <HelpIcon /> },
];

export function MeScreen() {
  const firstName = useStore((s) => s.firstName);
  const creditScore = useStore((s) => s.creditScore);

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(300)} style={styles.header}>
        <View style={styles.avatarWrap}>
          <LinearGradient
            colors={[colors.accentPurple, colors.accentBlue]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
          </LinearGradient>
        </View>
        <View>
          <Text style={styles.name}>{firstName}</Text>
          <Text style={styles.meta}>Credit score · {creditScore}</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(360)}>
        <SettingsGroup items={profileItems} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(140).duration(360)}>
        <SettingsGroup items={moreItems} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(360)} style={styles.footer}>
        <Text style={styles.footerText}>Pulse · by Synchrony</Text>
        <Text style={styles.footerVersion}>v1.0</Text>
      </Animated.View>
    </ScreenContainer>
  );
}

function SettingsGroup({ items }: { items: Item[] }) {
  return (
    <View style={styles.group}>
      {items.map((item, i) => (
        <View key={item.id}>
          {i > 0 && <View style={styles.divider} />}
          <Pressable style={styles.row}>
            <View style={styles.iconWrap}>{item.icon}</View>
            <Text style={styles.rowLabel}>{item.label}</Text>
            {item.detail && <Text style={styles.rowDetail}>{item.detail}</Text>}
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

function PersonIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="3.8" stroke={iconColor} strokeWidth="1.8" />
      <Path
        d="M4.5 20.5C4.5 16.9 7.9 14 12 14s7.5 2.9 7.5 6.5"
        stroke={iconColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function GearIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={iconColor} strokeWidth="1.8" />
      <Path
        d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2l-.3-2.4h-4l-.3 2.4a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.3 2.4h4l.3-2.4a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"
        stroke={iconColor}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BellIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2H4.5L6 16z"
        stroke={iconColor}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path d="M10 21a2 2 0 0 0 4 0" stroke={iconColor} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

function LinkIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"
        stroke={iconColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"
        stroke={iconColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function StarIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3l2.6 6 6.4.5-4.9 4.2 1.5 6.3L12 16.8 6.4 20l1.5-6.3L3 9.5 9.4 9 12 3z"
        stroke={iconColor}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function DocIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 3h8l4 4v14H6V3z"
        stroke={iconColor}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path d="M14 3v4h4" stroke={iconColor} strokeWidth="1.8" />
      <Path d="M9 13h6M9 17h6" stroke={iconColor} strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  );
}

function ShieldIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3l8 3v6c0 5-3.5 8.4-8 9-4.5-.6-8-4-8-9V6l8-3z"
        stroke={iconColor}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function HelpIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={iconColor} strokeWidth="1.8" />
      <Path
        d="M9.5 9a2.5 2.5 0 0 1 4.8 1c0 1.5-2.3 1.8-2.3 3.2"
        stroke={iconColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Circle cx="12" cy="17" r="1" fill={iconColor} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  name: {
    ...typography.title,
    color: colors.textPrimary,
  },
  meta: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: 2,
  },
  group: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.025)',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },
  iconWrap: {
    width: 28,
    alignItems: 'center',
  },
  rowLabel: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  rowDetail: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  chevron: {
    fontSize: 22,
    color: colors.textMuted,
    marginLeft: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
    marginLeft: spacing.md + 28 + spacing.sm,
  },
  footer: {
    alignItems: 'center',
    paddingTop: spacing.lg,
    gap: 4,
  },
  footerText: {
    ...typography.caption,
    color: colors.textTertiary,
    letterSpacing: 0.8,
  },
  footerVersion: {
    ...typography.micro,
    color: colors.textMuted,
  },
});
