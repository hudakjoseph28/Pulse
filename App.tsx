import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { navigate } from '@/lib/navigation';
import { requestNotificationPermissions } from '@/lib/notifications';
import { colors } from '@/theme';
import { MessageDemoScreen } from './messageDemo';

/** Set EXPO_PUBLIC_PREVIEW_MESSAGE_DEMO=1 to launch the iMessage demo screen */
const PREVIEW_MESSAGE_DEMO = process.env.EXPO_PUBLIC_PREVIEW_MESSAGE_DEMO === '1';

function routeFromNotificationData(data: unknown) {
  if (!data || typeof data !== 'object') return;
  const d = data as Record<string, unknown>;
  if (d.openScreen === 'PurchaseImpact' && typeof d.transactionId === 'string') {
    navigate('PurchaseImpact', { transactionId: d.transactionId });
  }
}

export default function App() {
  useEffect(() => {
    // Ask for notification permission up front so the demo just works.
    requestNotificationPermissions();

    let sub: { remove: () => void } | undefined;
    try {
      // Tapping a notification (while running) → open its Purchase Impact.
      sub = Notifications.addNotificationResponseReceivedListener((response) => {
        routeFromNotificationData(response.notification.request.content.data);
      });

      // Cold start: app opened by tapping a notification.
      Notifications.getLastNotificationResponseAsync().then((response) => {
        if (!response) return;
        setTimeout(() => routeFromNotificationData(response.notification.request.content.data), 500);
      });
    } catch {
      // Notifications native module unavailable — demo still runs.
    }

    return () => sub?.remove();
  }, []);

  if (PREVIEW_MESSAGE_DEMO) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <StatusBar style="dark" />
          <MessageDemoScreen />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
