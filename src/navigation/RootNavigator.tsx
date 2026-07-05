import React from 'react';
import { View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LandingScreen } from '@/screens/LandingScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { ActivityScreen } from '@/screens/ActivityScreen';
import { PurchaseImpactScreen } from '@/screens/PurchaseImpactScreen';
import { PayInPartsScreen } from '@/screens/PayInPartsScreen';
import { RankDetailScreen } from '@/screens/RankDetailScreen';
import { RankLadderScreen } from '@/screens/RankLadderScreen';
import { PulseInsightsScreen } from '@/screens/PulseInsightsScreen';
import { RewardsScreen } from '@/screens/RewardsScreen';
import { PartnerDetailScreen } from '@/screens/PartnerDetailScreen';
import { WalletDemoScreen } from '@/screens/WalletDemoScreen';
import { WeeklyRecapScreen } from '@/screens/WeeklyRecapScreen';
import { PulseNotificationToast } from '@/components/PulseNotificationToast';
import { LumenSheet } from '@/components/LumenSheet';
import { navigationRef } from '@/lib/navigation';
import { colors } from '@/theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from './types';

function LandingRoute({ navigation }: NativeStackScreenProps<AppStackParamList, 'Landing'>) {
  return <LandingScreen onEnterApp={() => navigation.navigate('Home')} />;
}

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
      <AppStack.Navigator
        initialRouteName="Home"
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}
      >
      <AppStack.Screen name="Home" component={HomeScreen} />
      <AppStack.Screen name="Landing" component={LandingRoute} />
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
      <AppStack.Screen name="RankLadder" component={RankLadderScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen name="PulseInsights" component={PulseInsightsScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen name="Rewards" component={RewardsScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen name="PartnerDetail" component={PartnerDetailScreen} options={{ animation: 'slide_from_right' }} />
      <AppStack.Screen name="WeeklyRecap" component={WeeklyRecapScreen} options={{ animation: 'slide_from_right' }} />
      </AppStack.Navigator>
      {/* Branded, primary in-app Pulse notification (Activity purchases) */}
      <PulseNotificationToast />
      {/* Contextual financial interpreter */}
      <LumenSheet />
    </View>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme} ref={navigationRef}>
      <AppNavigator />
    </NavigationContainer>
  );
}
