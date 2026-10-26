import * as Application from 'expo-application';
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

/**
 * "1.0.0 · obsah z 24. 10. 2026", with an over-the-air update also " · aktualizácia 1a2b3c4d" –
 * shown in O aplikácii and in error reports. The date is when the running content was made: the
 * build's own or the last update's, so two phones with the same version can still be told apart.
 * The version is the installed build's: builds 1.0.0 and 1.0.1 share updates (runtimeVersion
 * "1.0.0"), and an update carries the app.json `version` it was published with.
 */
export function versionLabel(): string {
  if (!updatesActive()) return Constants.expoConfig?.version ?? '';
  const version = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '';
  const made = Updates.createdAt;
  const date = made ? ` · obsah z ${made.getDate()}. ${made.getMonth() + 1}. ${made.getFullYear()}` : '';
  const update = !Updates.isEmbeddedLaunch && Updates.updateId ? ` · aktualizácia ${Updates.updateId.slice(0, 8)}` : '';
  return `${version}${date}${update}`;
}
