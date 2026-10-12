import { requireOptionalNativeModule } from 'expo';
import { useEffect } from 'react';
import { Linking, Platform } from 'react-native';

import { shouldAskForReview } from '@/engine/review-prompt';
import { dayKey, type Progress } from '@/storage/progress-model';
import { saveProfile } from '@/storage/progress';

/**
 * The store pages are public only from the 1.0 release on (until then the app is in TestFlight and
 * a closed Play test). Set to true with that release; it shows „Ohodnotiť aplikáciu“ in O aplikácii.
 */
export const STORE_LISTED = false;

const APP_STORE_REVIEW_URL = 'https://apps.apple.com/app/id6819262826?action=write-review';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=sk.stefanhudzik.prijimacky';

/** The store's own rating page, opened by the student from O aplikácii. */
export function openStoreRating() {
  Linking.openURL(Platform.OS === 'ios' ? APP_STORE_REVIEW_URL : PLAY_STORE_URL).catch(() => undefined);
}

/**
 * The native module exists only in builds made after it was added (the 1.0 build); older builds
 * receive this code as an over-the-air update and must not crash, so they just skip the dialog.
 */
const available = Platform.OS !== 'web' && !!requireOptionalNativeModule('ExpoStoreReview');

/** Asks the store for its rating dialog. The store decides whether it actually appears. */
async function requestStoreReview(): Promise<boolean> {
  if (!available) return false;
  const StoreReview = require('expo-store-review') as typeof import('expo-store-review');
  if (!(await StoreReview.hasAction())) return false;
  await StoreReview.requestReview();
  return true;
}

/**
 * At the end of a drill or test: a moment after the result (and its celebrations) appears, asks
 * for a rating if `shouldAskForReview` allows it, and remembers the day.
 */
export function useReviewPrompt(after: Progress | null, correct: number, total: number) {
  useEffect(() => {
    if (!after || !shouldAskForReview(after, { correct, total })) return;
    const timer = setTimeout(() => {
      requestStoreReview()
        .then((asked) => (asked ? saveProfile({ reviewPrompts: [...after.profile.reviewPrompts, dayKey(new Date())] }) : undefined))
        .catch(() => undefined);
    }, 2500);
    return () => clearTimeout(timer);
    // Once per result screen: `after` arrives once, when the answers are saved.
  }, [after, correct, total]);
}
