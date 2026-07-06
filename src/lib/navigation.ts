import { CommonActions, createNavigationContainerRef } from '@react-navigation/native';
import type { AppStackParamList } from '@/navigation/types';

/**
 * App-wide navigation ref so non-React callers (e.g. notification tap
 * handlers) can navigate. Attached to the NavigationContainer in RootNavigator.
 */
export const navigationRef = createNavigationContainerRef<AppStackParamList>();

export function navigate<T extends keyof AppStackParamList>(
  name: T,
  params: AppStackParamList[T],
): void {
  if (navigationRef.isReady()) {
    // @ts-expect-error — params typing is handled by the caller
    navigationRef.navigate(name, params);
  }
}

/** Pop the entire stack back to Home — used after demo purchases so Activity/modals don't linger. */
export function resetToHome(): void {
  if (!navigationRef.isReady()) return;
  navigationRef.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    }),
  );
}
