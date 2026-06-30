import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useStore } from '@/state/store';
import { OnboardingStack } from './OnboardingStack';
import { MainTabs } from './MainTabs';
import { ActivityScreen } from '@/screens/ActivityScreen';
import { WhatIfScreen } from '@/screens/WhatIfScreen';
import { colors } from '@/theme';
import type { AppStackParamList } from './types';

const AppStack = createNativeStackNavigator<AppStackParamList>();

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.textPrimary,
    border: 'transparent',
    primary: colors.semantic.info,
  },
};

function AppNavigator() {
  return (
    <AppStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <AppStack.Screen name="Tabs" component={MainTabs} />
      <AppStack.Screen
        name="Activity"
        component={ActivityScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <AppStack.Screen
        name="WhatIf"
        component={WhatIfScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </AppStack.Navigator>
  );
}

export function RootNavigator() {
  const onboarded = useStore((s) => s.onboarded);

  return (
    <NavigationContainer theme={navTheme}>
      {onboarded ? <AppNavigator /> : <OnboardingStack />}
    </NavigationContainer>
  );
}
