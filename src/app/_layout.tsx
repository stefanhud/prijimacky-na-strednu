import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { configureNotifications, syncReminders } from '@/notifications/reminders';
import { useUpdatesOnReturn } from '@/updates';
import { loadProgress } from '@/storage/progress';

import { serifFont, useColors } from '@/ui/theme';

/** Content updates (`useUpdatesOnReturn`) in a component of their own, so that their state never re-renders the navigator. */
function UpdatesOnReturn() {
  useUpdatesOnReturn();
  return null;
}

/**
 * Root navigator. Expo Router: every file in src/app is a route (like Next.js app/).
 * The (tabs) group is the bottom tab bar; drills, tests and the formula sheet are pushed on top of it.
 */
export default function RootLayout() {
  const c = useColors();

  // Renew the 7-day reminder plan whenever the app comes to the foreground.
  useEffect(() => {
    configureNotifications();
    const sync = () => loadProgress().then(syncReminders, () => undefined);
    sync();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    return () => sub.remove();
  }, []);
  return (
    <>
      <StatusBar style="auto" />
      <UpdatesOnReturn />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.background },
          headerTintColor: c.text,
          headerTitleStyle: { fontFamily: serifFont, fontWeight: '600' },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Domov' }} />
        <Stack.Screen name="subject/[id]" options={{ title: '' }} />
        <Stack.Screen name="drill" options={{ title: 'Precvičovanie' }} />
        <Stack.Screen name="mock" options={{ title: 'Cvičný test', gestureEnabled: false }} />
        <Stack.Screen name="prehlad/[subject]" options={{ title: '', presentation: 'modal' }} />
      </Stack>
    </>
  );
}
