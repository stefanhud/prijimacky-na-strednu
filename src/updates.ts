import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { useNavigationContainerRef } from 'expo-router';
import * as Updates from 'expo-updates';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { routeNames, shouldApplyUpdate } from '@/update-policy';
import { useColors } from '@/ui/theme';

/**
 * Content and code fixes arrive as EAS updates (`npm run update`). expo-updates checks on every
 * cold start; phones rarely cold-start an app, so we also look for an update when the app comes
 * back to the foreground. A downloaded update is applied at the next launch or – since 1.0.2 –
 * when the app comes back after a while outside a drill or a mock test (`useUpdatesOnReturn`),
 * never in the middle of one.
 */
const MIN_INTERVAL_MS = 30 * 60 * 1000;
// expo-updates has just checked on launch, so the first foreground check waits for the interval.
let lastCheck = Date.now();
/** An update downloaded by our own check – besides `isUpdatePending`, which also covers the check at launch. */
let downloaded = false;

const updatesActive = () => Platform.OS !== 'web' && Updates.isEnabled && !__DEV__;

export async function fetchUpdateInBackground(now = Date.now()): Promise<void> {
  if (!updatesActive() || now - lastCheck < MIN_INTERVAL_MS) return;
  lastCheck = now;
  try {
    const { isAvailable } = await Updates.checkForUpdateAsync();
    if (isAvailable && (await Updates.fetchUpdateAsync()).isNew) downloaded = true;
  } catch {
    // Offline or the update server is unreachable – try again next time.
  }
}

/**
 * Looks for an update whenever the app comes back to the foreground, and restarts into one already
 * downloaded when that is safe (`shouldApplyUpdate`: away for a while, no drill or mock test open).
 * The reload screen has the paper colour and an ink spinner, like the rest of the app.
 */
export function useUpdatesOnReturn(): void {
  const { isUpdatePending } = Updates.useUpdates();
  // The open screens are read from the navigation container when the app comes back – a hook on
  // the navigation state did not re-render this component on navigation (checked on the web).
  const navigation = useNavigationContainerRef();
  const c = useColors();
  const pending = useRef(isUpdatePending);
  const colors = useRef(c);
  useEffect(() => {
    pending.current = isUpdatePending;
    colors.current = c;
  });
  useEffect(() => {
    let leftAt: number | null = null;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') leftAt = Date.now();
      if (state !== 'active') return;
      const away = leftAt === null ? 0 : Date.now() - leftAt;
      leftAt = null;
      const routes = routeNames(navigation.isReady() ? navigation.getRootState() : undefined);
      if (updatesActive() && shouldApplyUpdate(pending.current || downloaded, away, routes)) {
        const { background, text } = colors.current;
        Updates.reloadAsync({ reloadScreenOptions: { backgroundColor: background, spinner: { enabled: true, color: text }, fade: true } }).catch(() =>
          fetchUpdateInBackground(),
        );
      } else {
        fetchUpdateInBackground();
      }
    });
    return () => sub.remove();
  }, [navigation]);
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
