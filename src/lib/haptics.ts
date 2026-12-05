import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptics = {
  light: () => supported && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  medium: () => supported && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  heavy: () => supported && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
  success: () => supported && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  warning: () => supported && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  selection: () => supported && Haptics.selectionAsync(),
};
