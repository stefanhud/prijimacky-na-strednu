import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Progress } from '../storage/progress-model';
import { planReminders, reminderMessage, REMINDER_TITLE } from './plan';

/**
 * Local reminders on the phone (no server, no push tokens). Works in Expo Go on iPhone.
 * Not available on web.
 */
export const remindersSupported = Platform.OS !== 'web';

const CHANNEL = 'reminders';

export function configureNotifications() {
  if (!remindersSupported) return;
  // While the app is open the student is already practising – don't show the reminder.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Pripomienky učenia',
      importance: Notifications.AndroidImportance.DEFAULT,
    }).catch(() => undefined);
  }
}

export type PermissionState = 'granted' | 'denied' | 'undetermined';

export async function reminderPermission(): Promise<PermissionState> {
  if (!remindersSupported) return 'denied';
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (granted) return 'granted';
  return canAskAgain ? 'undetermined' : 'denied';
}

/** Shows the system permission dialog (only the first time; later iOS answers by itself). */
export async function requestReminderPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const result = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return result.granted;
}

/** Development only: one reminder in 10 seconds, to check how it looks on the lock screen. */
export async function sendTestReminder(progress: Progress): Promise<void> {
  if (!remindersSupported) return;
  await Notifications.scheduleNotificationAsync({
    content: { title: REMINDER_TITLE, body: reminderMessage(new Date(), progress) },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, channelId: CHANNEL },
  });
}

let queue: Promise<void> = Promise.resolve();

/** Replaces all scheduled reminders with the current plan. Safe to call often. */
export function syncReminders(progress: Progress): Promise<void> {
  if (!remindersSupported) return Promise.resolve();
  queue = queue
    .then(async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      const plan = planReminders(progress);
      if (!plan.length) return;
      const { granted } = await Notifications.getPermissionsAsync();
      if (!granted) return;
      for (const reminder of plan) {
        await Notifications.scheduleNotificationAsync({
          content: { title: reminder.title, body: reminder.body },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.date, channelId: CHANNEL },
        });
      }
    })
    .catch(() => undefined);
  return queue;
}
