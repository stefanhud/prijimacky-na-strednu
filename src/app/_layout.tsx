import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useColors } from '@/ui/theme';

/**
 * Root navigator. Expo Router: every file in src/app is a route (like Next.js app/),
 * and this Stack gives the native iOS push/back navigation with a header.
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
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.background },
        }}>
        <Stack.Screen name="index" options={{ title: 'Prijímačky na strednú', headerShown: false }} />
        <Stack.Screen name="subject/[id]" options={{ title: '' }} />
        <Stack.Screen name="drill" options={{ title: 'Precvičovanie' }} />
        <Stack.Screen name="mock" options={{ title: 'Cvičný test', gestureEnabled: false }} />
        <Stack.Screen name="progress" options={{ title: 'Môj pokrok' }} />
        <Stack.Screen name="about" options={{ title: 'O aplikácii' }} />
        <Stack.Screen name="formulas" options={{ title: 'Prehľad vzorcov', presentation: 'modal' }} />
      </Stack>
    </>
  );
}
