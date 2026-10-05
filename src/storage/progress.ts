import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { applyBadges } from '../engine/badges';
import { dropMissingMistakes } from '../engine/session';
import { syncReminders } from '../notifications/reminders';

import {
  applyAnswers,
  applyMock,
  applyProfile,
  emptyProgress,
  parseProgress,
  type AnswerRecord,
  type MockResult,
  type Profile,
  type Progress,
} from './progress-model';

/**
 * Progress lives only on this device (AsyncStorage ≈ localStorage for React Native).
 * No accounts, no server: the users are minors. The key stays "progress:v1"; the data inside
 * carries its own version and older data is upgraded in parseProgress().
 */
const KEY = 'progress:v1';

/** Applied on every load and save: drop mistakes of removed tasks first, then check the badges. */
const tidy = (p: Progress) => applyBadges(dropMissingMistakes(p));

// Writes are chained so two quick answers can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

function update(change: (p: Progress) => Progress): Promise<Progress> {
  const next = queue.then(async () => {
    // Badges are checked after every change, so they never depend on which screen caused it.
    const updated = tidy(change(parseProgress(await AsyncStorage.getItem(KEY))));
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
    // Practising today cancels today's reminder; settings changes take effect at once.
    syncReminders(updated);
    return updated;
  });
  queue = next.catch(() => undefined);
  return next;
}

/** Badges already earned show up at once (e.g. after an app update), not only after the next answer. */
export async function loadProgress(): Promise<Progress> {
  await queue;
  return tidy(parseProgress(await AsyncStorage.getItem(KEY)));
}

export const recordAnswers = (answers: AnswerRecord[]) => update((p) => applyAnswers(p, answers));

export const recordMock = (result: MockResult, answers: AnswerRecord[]) =>
  update((p) => applyMock(applyAnswers(p, answers), result));

export const saveProfile = (profile: Partial<Profile>) => update((p) => applyProfile(p, profile));

/** Clears practice data but keeps the nickname and daily goal. */
export const resetProgress = () => update((p) => ({ ...emptyProgress(), profile: p.profile }));

/** Progress that reloads whenever the screen comes into focus. */
export function useProgress(): [Progress, () => void] {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const reload = useCallback(() => {
    loadProgress().then(setProgress, () => setProgress(emptyProgress()));
  }, []);
  useFocusEffect(reload);
  return [progress, reload];
}
