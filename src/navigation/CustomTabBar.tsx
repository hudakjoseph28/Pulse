import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View, Platform } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { colors, radius } from '@/theme';
import { TabSvgIcon } from './TabSvgIcon';
import type { MainTabParamList } from './types';

const TAB_LABELS: Record<string, string> = {
  Home: 'Home',
  Grow: 'Grow',
  CreditAI: 'Credit AI',
  Me: 'Me',
};

/**
 * TabPill — single tab item. Icon + label, presses spring-bounce.
 * The active indicator is owned by the parent tab bar (yellow glow slider).
 */
function TabPill({
  name,
  focused,
  onPress,
  onLayout,
}: {
  name: string;
  focused: boolean;
  onPress: () => void;
  onLayout: (e: LayoutChangeEvent) => void;
}) {
  const scale = useSharedValue(1);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 15, stiffness: 320 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 320 });
  };

  const iconColor = focused ? colors.syfYellow : colors.textTertiary;
  const labelColor = focused ? colors.textPrimary : colors.textTertiary;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLayout={onLayout}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      style={styles.tabTouch}
    >
      <Animated.View style={[styles.tabItem, containerStyle]}>
        <TabSvgIcon
          name={name as keyof MainTabParamList}
          color={iconColor}
          size={22}
        />
        <Text
          style={[
            styles.label,
            { color: labelColor, fontWeight: focused ? '700' : '500' },
          ]}
          numberOfLines={1}
        >
          {TAB_LABELS[name]}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [tabLayouts, setTabLayouts] = useState<{ x: number; width: number }[]>([]);

  // Slider position + width animate as you switch tabs
  const sliderX = useSharedValue(0);
  const sliderW = useSharedValue(0);

  useEffect(() => {
    const layout = tabLayouts[state.index];
    if (!layout) return;
    sliderX.value = withSpring(layout.x, { damping: 20, stiffness: 180 });
    sliderW.value = withTiming(layout.width, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
  }, [state.index, tabLayouts, sliderX, sliderW]);

  const sliderStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sliderX.value }],
    width: sliderW.value,
    opacity: interpolate(sliderW.value, [0, 1], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <View
      style={[
        styles.outer,
        { paddingBottom: Math.max(insets.bottom + 4, 14) },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.bar}>
        {/* Layered fake-blur: dark base + cool gradient overlay + top highlight */}
        <View style={styles.glassBase} />
        <LinearGradient
          colors={['rgba(94, 200, 255, 0.05)', 'rgba(0, 115, 230, 0.03)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <LinearGradient
          colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.glassHighlight}
          pointerEvents="none"
        />

        {/* Yellow active-tab slider — glows from underneath */}
        <Animated.View style={[styles.slider, sliderStyle]} pointerEvents="none">
          <LinearGradient
            colors={['rgba(255, 194, 14, 0.22)', 'rgba(255, 194, 14, 0.04)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.sliderBar} />
        </Animated.View>

        {state.routes.map((route, index) => {
          const focused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabPill
              key={route.key}
              name={route.name}
              focused={focused}
              onPress={onPress}
              onLayout={(e) => {
                const { x, width } = e.nativeEvent.layout;
                setTabLayouts((prev) => {
                  const next = [...prev];
                  next[index] = { x, width };
                  return next;
                });
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 4,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    borderRadius: radius.xxl,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.55,
        shadowRadius: 30,
      },
      android: { elevation: 18 },
    }),
  },
  glassBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 18, 43, 0.88)',
  },
  glassHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 16,
  },
  tabTouch: {
    flex: 1,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 4,
    position: 'relative',
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.3,
  },
  slider: {
    position: 'absolute',
    left: 8,
    top: 6,
    bottom: 6,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  sliderBar: {
    position: 'absolute',
    bottom: 4,
    left: '30%',
    right: '30%',
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.syfYellow,
    shadowColor: colors.syfYellow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
});
