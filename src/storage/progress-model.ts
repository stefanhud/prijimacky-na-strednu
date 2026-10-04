import type { Subject } from '../content/types';

export interface TopicStats {
  attempts: number;
  correct: number;
}

export interface MockResult {
  subject: Subject;
  /** ISO date-time */
  finishedAt: string;
  score: number;
  total: number;
  durationSec: number;
}

export interface ReminderSettings {
  /** Opt-in: off until the user turns it on. */
  enabled: boolean;
  /** Local hour of the daily reminder. */
  hour: number;
}

export interface Profile {
  /** Optional, only for the greeting. Stays on the device. */
  nickname: string;
  /** Tasks per day. */
  dailyGoal: number;
  reminders: ReminderSettings;
  /** The home-screen offer to turn on reminders was declined. */
  reminderPromptDismissed: boolean;
}

export interface Progress {
  version: 2;
  /** key: "math/percenta" */
  topics: Record<string, TopicStats>;
  mocks: MockResult[];
  /** Answered tasks per local day, key "2026-10-04". Drives the streak and the daily goal. */
  daily: Record<string, number>;
  /** Ids of tasks answered wrong, newest first. A correct answer removes the id. */
  mistakes: string[];
  profile: Profile;
}

export interface AnswerRecord {
  subject: Subject;
  topic: string;
  taskId: string;
  correct: boolean;
}

export const DAILY_GOAL_OPTIONS = [5, 10, 20];
const MAX_MISTAKES = 100;
const MAX_DAYS = 400;

export const emptyProgress = (): Progress => ({
  version: 2,
  topics: {},
  mocks: [],
  daily: {},
  mistakes: [],
  profile: { nickname: '', dailyGoal: 10, reminders: { enabled: false, hour: 18 }, reminderPromptDismissed: false },
});

export const topicKey = (subject: Subject, topic: string) => `${subject}/${topic}`;

/** Local calendar day, "2026-10-04". */
export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function applyAnswers(progress: Progress, answers: AnswerRecord[], now = new Date()): Progress {
  const topics = { ...progress.topics };
  let mistakes = [...progress.mistakes];
  for (const a of answers) {
    const key = topicKey(a.subject, a.topic);
    const prev = topics[key] ?? { attempts: 0, correct: 0 };
    topics[key] = { attempts: prev.attempts + 1, correct: prev.correct + (a.correct ? 1 : 0) };
    mistakes = mistakes.filter((id) => id !== a.taskId);
    if (!a.correct) mistakes.unshift(a.taskId);
  }
  const today = dayKey(now);
  const daily = { ...progress.daily, [today]: (progress.daily[today] ?? 0) + answers.length };
  // Keep the history bounded.
  const days = Object.keys(daily).sort();
  for (const old of days.slice(0, Math.max(0, days.length - MAX_DAYS))) delete daily[old];
  return { ...progress, topics, daily, mistakes: mistakes.slice(0, MAX_MISTAKES) };
}

/** Keeps the last 50 mock results. */
export function applyMock(progress: Progress, result: MockResult): Progress {
  return { ...progress, mocks: [result, ...progress.mocks].slice(0, 50) };
}

export function applyProfile(progress: Progress, profile: Partial<Profile>): Progress {
  return { ...progress, profile: { ...progress.profile, ...profile } };
}

/** Success rate 0–100, or null if the topic was never practised. */
export function successRate(stats: TopicStats | undefined): number | null {
  if (!stats || stats.attempts === 0) return null;
  return Math.round((stats.correct / stats.attempts) * 100);
}

export function answeredToday(progress: Progress, now = new Date()): number {
  return progress.daily[dayKey(now)] ?? 0;
}

/**
 * Days in a row with at least one answer. If today has no answer yet, the streak from
 * yesterday still counts (it only breaks after a whole day without practice).
 */
export function streak(progress: Progress, now = new Date()): number {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!progress.daily[dayKey(day)]) day.setDate(day.getDate() - 1);
  let count = 0;
  while (progress.daily[dayKey(day)]) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

export function totalAnswered(progress: Progress): number {
  return Object.values(progress.topics).reduce((sum, t) => sum + t.attempts, 0);
}

/** Reads stored data; upgrades version 1 (no streak, mistakes or profile); anything else starts over. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const data = JSON.parse(raw) as Omit<Partial<Progress>, 'version'> & { version?: number };
    if (typeof data.topics !== 'object' || !Array.isArray(data.mocks)) return emptyProgress();
    if (data.version === 1) return { ...emptyProgress(), topics: data.topics ?? {}, mocks: data.mocks };
    if (data.version !== 2) return emptyProgress();
    const base = emptyProgress();
    return {
      version: 2,
      topics: data.topics ?? {},
      mocks: data.mocks,
      daily: data.daily ?? {},
      mistakes: Array.isArray(data.mistakes) ? data.mistakes : [],
      profile: {
        ...base.profile,
        ...data.profile,
        reminders: { ...base.profile.reminders, ...data.profile?.reminders },
      },
    };
  } catch {
    return emptyProgress();
  }
}
