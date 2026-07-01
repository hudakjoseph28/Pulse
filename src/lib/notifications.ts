import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { SwipeClass } from '@/state/types';

/**
 * Real iOS local notifications for the demo. These are genuine system
 * notifications (scheduled via expo-notifications), not a custom in-app
 * banner. In the simulator, a configured handler lets them present even
 * while the app is foregrounded; backgrounding the app after a purchase
 * shows them in the most realistic way.
 */

const supported = Platform.OS === 'ios' || Platform.OS === 'android';

// Present notifications even when the app is in the foreground (best-effort
// in the simulator). Uses the SDK 54 banner/list fields. Guarded so a missing
// native module (e.g. Expo Go without linking) never crashes app startup.
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
} catch {
  // Notifications module unavailable — the demo will still run without them.
}

export type PurchaseNotificationData = {
  openScreen: 'PurchaseImpact';
  transactionId: string;
  merchant: string;
  amount: number;
  swipeType: SwipeClass;
};

/** Request permission (idempotent). Safe to call on app start or demo entry. */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (!supported) return false;
  try {
    const current = await Notifications.getPermissionsAsync();
    if (
      current.granted ||
      current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
    ) {
      return true;
    }
    const request = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
    return request.granted;
  } catch {
    return false;
  }
}

/** Schedule an immediate local notification for a simulated purchase. */
export async function schedulePurchaseNotification(opts: {
  title: string;
  body: string;
  data: PurchaseNotificationData;
}): Promise<void> {
  if (!supported) return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: opts.title,
        body: opts.body,
        data: opts.data,
        sound: true,
      },
      trigger: null, // deliver immediately
    });
  } catch {
    // Notifications are a demo enhancement — never crash the purchase flow.
  }
}
