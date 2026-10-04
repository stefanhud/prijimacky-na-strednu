import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Light vibration feedback on the phone; silent on web. Errors (e.g. haptics off) are ignored. */
const enabled = Platform.OS !== 'web';

export function tap() {
  if (enabled) Haptics.selectionAsync().catch(() => undefined);
}

export function answerFeedback(correct: boolean) {
  if (!enabled) return;
  Haptics.notificationAsync(correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(
    () => undefined,
  );
}
