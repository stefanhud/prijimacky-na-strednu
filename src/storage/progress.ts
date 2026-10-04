import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  applyAnswers,
  applyMock,
  emptyProgress,
  parseProgress,
  type AnswerRecord,
  type MockResult,
  type Progress,
} from './progress-model';

/**
 * Progress lives only on this device (AsyncStorage ≈ localStorage for React Native).
 * No accounts, no server: the users are minors.
 */
const KEY = 'progress:v1';

// Writes are chained so two quick answers can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

function update(change: (p: Progress) => Progress): Promise<Progress> {
  const next = queue.then(async () => {
    const updated = change(parseProgress(await AsyncStorage.getItem(KEY)));
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
    return updated;
  });
  queue = next.catch(() => undefined);
  return next;
}

export async function loadProgress(): Promise<Progress> {
  await queue;
  return parseProgress(await AsyncStorage.getItem(KEY));
}

export const recordAnswers = (answers: AnswerRecord[]) => update((p) => applyAnswers(p, answers));

export const recordMock = (result: MockResult, answers: AnswerRecord[]) =>
  update((p) => applyMock(applyAnswers(p, answers), result));

export const resetProgress = () => update(() => emptyProgress());

/** Progress that reloads whenever the screen comes into focus. */
export function useProgress(): [Progress, () => void] {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const reload = useCallback(() => {
    loadProgress().then(setProgress, () => setProgress(emptyProgress()));
  }, []);
  useFocusEffect(reload);
  return [progress, reload];
}
