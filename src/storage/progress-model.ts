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
  /** Earned badges: badge id → day earned ("2026-10-05"). A badge once earned is kept. */
  badges: Record<string, string>;
  profile: Profile;
}

export interface AnswerRecord {
  subject: Subject;
  topic: string;
  taskId: string;
  correct: boolean;
  /** Left blank in a mock test: counts as wrong for the topic, but not as practice for the daily goal and streak. */
  blank?: boolean;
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
  badges: {},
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
  const practised = answers.filter((a) => !a.blank).length;
  const daily = practised ? { ...progress.daily, [today]: (progress.daily[today] ?? 0) + practised } : { ...progress.daily };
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

/** At most one day without practice in any 7 days keeps the streak alive ("voľný deň"). */
export const FREE_DAY_EVERY = 7;

export interface StreakInfo {
  /** Days with practice in the current streak (a free day keeps the streak but does not add to it). */
  days: number;
  /** The newest free day inside the streak, "2026-10-04", or null. */
  freeDay: string | null;
}

/**
 * The current streak, counted back from today. Today without an answer is not a miss yet.
 * A single day without practice is forgiven when the day before it was practised and no other
 * free day lies within the 7 days after it; two missed days in a row always end the streak.
 * Kids get ill or go on trips – losing a long streak to one day makes them quit, not practise.
 */
export function streakInfo(progress: Progress, now = new Date()): StreakInfo {
  const practised = (d: Date) => (progress.daily[dayKey(d)] ?? 0) > 0;
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!practised(day)) day.setDate(day.getDate() - 1);
  let days = 0;
  let freeDay: string | null = null;
  let lastFree = -Infinity;
  for (let offset = 0; ; offset++, day.setDate(day.getDate() - 1)) {
    if (practised(day)) {
      days++;
      continue;
    }
    const before = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1);
    if (!practised(before) || offset - lastFree < FREE_DAY_EVERY) break;
    freeDay ??= dayKey(day);
    lastFree = offset;
  }
  return { days, freeDay };
}

export function streak(progress: Progress, now = new Date()): number {
  return streakInfo(progress, now).days;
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
      badges: typeof data.badges === 'object' && data.badges ? data.badges : {},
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
