import React from 'react';
import { View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { useStore } from '@/state/store';
// import { OnboardingStack } from './OnboardingStack';
import { HomeScreen } from '@/screens/HomeScreen';
import { ActivityScreen } from '@/screens/ActivityScreen';
import { PurchaseImpactScreen } from '@/screens/PurchaseImpactScreen';
import { PayInPartsScreen } from '@/screens/PayInPartsScreen';
import { RankDetailScreen } from '@/screens/RankDetailScreen';
import { PulseInsightsScreen } from '@/screens/PulseInsightsScreen';
import { RewardsScreen } from '@/screens/RewardsScreen';
import { PartnerDetailScreen } from '@/screens/PartnerDetailScreen';
import { WalletDemoScreen } from '@/screens/WalletDemoScreen';
import { WeeklyRecapScreen } from '@/screens/WeeklyRecapScreen';
import { WhatIfScreen } from '@/screens/WhatIfScreen';
import { PulseNotificationToast } from '@/components/PulseNotificationToast';
import { LumenSheet } from '@/components/LumenSheet';
import { navigationRef } from '@/lib/navigation';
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
    <View style={{ flex: 1 }}>
      <AppStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <AppStack.Screen name="Home" component={HomeScreen} />
      <AppStack.Screen name="Activity" component={ActivityScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen
        name="PurchaseImpact"
        component={PurchaseImpactScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <AppStack.Screen
        name="PayInParts"
        component={PayInPartsScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <AppStack.Screen
        name="WalletDemo"
        component={WalletDemoScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <AppStack.Screen name="RankDetail" component={RankDetailScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen name="PulseInsights" component={PulseInsightsScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen name="Rewards" component={RewardsScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen name="PartnerDetail" component={PartnerDetailScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen name="WeeklyRecap" component={WeeklyRecapScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen
        name="WhatIf"
        component={WhatIfScreen}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      </AppStack.Navigator>
      {/* Branded, primary in-app Pulse notification (Activity purchases) */}
      <PulseNotificationToast />
      {/* Contextual financial interpreter */}
      <LumenSheet />
    </View>
  );
}

export function RootNavigator() {
  /* Onboarding/auth gate disabled — demo boots directly into the app with mock
     profile (Joseph Hudak in store). Re-enable by restoring onboarded check:
       const onboarded = useStore((s) => s.onboarded);
       {onboarded ? <AppNavigator /> : <OnboardingStack />}
  */

  return (
    <NavigationContainer theme={navTheme} ref={navigationRef}>
      <AppNavigator />
    </NavigationContainer>
  );
}
