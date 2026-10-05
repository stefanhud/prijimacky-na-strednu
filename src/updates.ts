import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { Platform } from 'react-native';

/**
 * Content and code fixes arrive as EAS updates (`npm run update`). expo-updates checks on every
 * cold start; phones rarely cold-start an app, so we also look for an update when the app comes
 * back to the foreground. A downloaded update is applied at the next launch – never in the middle
 * of a drill or a mock test.
 */
const MIN_INTERVAL_MS = 30 * 60 * 1000;
// expo-updates has just checked on launch, so the first foreground check waits for the interval.
let lastCheck = Date.now();

const updatesActive = () => Platform.OS !== 'web' && Updates.isEnabled && !__DEV__;

export async function fetchUpdateInBackground(now = Date.now()): Promise<void> {
  if (!updatesActive() || now - lastCheck < MIN_INTERVAL_MS) return;
  lastCheck = now;
  try {
    const { isAvailable } = await Updates.checkForUpdateAsync();
    if (isAvailable) await Updates.fetchUpdateAsync();
  } catch {
    // Offline or the update server is unreachable – try again next time.
  }
}

/** "0.1.0" or "0.1.0 · aktualizácia 1a2b3c4d" – shown in O aplikácii and in error reports. */
export function versionLabel(): string {
  const version = Constants.expoConfig?.version ?? '';
  if (!updatesActive() || Updates.isEmbeddedLaunch || !Updates.updateId) return version;
  return `${version} · aktualizácia ${Updates.updateId.slice(0, 8)}`;
}
