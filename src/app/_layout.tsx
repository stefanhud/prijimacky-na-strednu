import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { roundedFont, useColors } from '@/ui/theme';

/**
 * Root navigator. Expo Router: every file in src/app is a route (like Next.js app/).
 * The (tabs) group is the bottom tab bar; drills, tests and the formula sheet are pushed on top of it.
 */
export default function RootLayout() {
  const c = useColors();
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.background },
          headerTintColor: c.text,
          headerTitleStyle: { fontFamily: roundedFont, fontWeight: '700' },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Domov' }} />
        <Stack.Screen name="subject/[id]" options={{ title: '' }} />
        <Stack.Screen name="drill" options={{ title: 'Precvičovanie' }} />
        <Stack.Screen name="mock" options={{ title: 'Cvičný test', gestureEnabled: false }} />
        <Stack.Screen name="formulas" options={{ title: 'Prehľad vzorcov', presentation: 'modal' }} />
      </Stack>
    </>
  );
}
