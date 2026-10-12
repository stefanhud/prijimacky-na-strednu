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
  /** Days the store's rating dialog was requested ("2026-10-12"), oldest first. */
  reviewPrompts: string[];
}

/** Where a mistake is on its way back: `step` into REVIEW_DAYS, `due` the day it comes back. */
export interface Review {
  step: number;
  due: string;
}

export interface Progress {
  version: 2;
  /** key: "math/percenta" */
  topics: Record<string, TopicStats>;
  mocks: MockResult[];
  /** Answered tasks per local day, key "2026-10-04". Drives the streak and the daily goal. */
  daily: Record<string, number>;
  /** Ids of tasks answered wrong, newest first. They come back on a schedule, see `reviews`. */
  mistakes: string[];
  /** When each mistake comes back. A mistake without an entry (older data) is due at once. */
  reviews: Record<string, Review>;
  /** Mistakes that left "Moje chyby" after their last review (the "Chyby opravené" badge). */
  fixedMistakes: number;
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

/**
 * A wrong answer comes back after 1 day, then – each time it is answered right on or after its
 * day – after 3 and after 7 days; right the third time, it leaves "Moje chyby". A wrong answer
 * starts it over. Answering it right before its day changes nothing (practice, not a review).
 */
export const REVIEW_DAYS = [1, 3, 7];
const MAX_MISTAKES = 100;
const MAX_DAYS = 400;

export const emptyProgress = (): Progress => ({
  version: 2,
  topics: {},
  mocks: [],
  daily: {},
  mistakes: [],
  reviews: {},
  fixedMistakes: 0,
  badges: {},
  profile: { nickname: '', dailyGoal: 10, reminders: { enabled: false, hour: 18 }, reminderPromptDismissed: false, reviewPrompts: [] },
});

export const topicKey = (subject: Subject, topic: string) => `${subject}/${topic}`;

/** Local calendar day, "2026-10-04". */
export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

/** The day `days` after `date`, as a day key. */
export function addDays(date: Date, days: number): string {
  return dayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

/** Whole days from `from` to the day key `to` (negative when `to` is earlier). */
export function daysBetween(from: Date, to: string): number {
  const [y, m, d] = to.split('-').map(Number);
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((new Date(y, m - 1, d).getTime() - start.getTime()) / 86_400_000);
}

/** The mistake's schedule; older data has none, which means "due now, first step". */
export const reviewOf = (p: Progress, id: string): Review => p.reviews[id] ?? { step: 0, due: '' };

/** Mistakes that are due today (or overdue), the longest-waiting first. */
export function dueMistakes(p: Progress, now = new Date()): string[] {
  const today = dayKey(now);
  return p.mistakes
    .map((id, i) => ({ id, i, due: reviewOf(p, id).due }))
    .filter((m) => m.due <= today)
    .sort((a, b) => (a.due === b.due ? a.i - b.i : a.due < b.due ? -1 : 1))
    .map((m) => m.id);
}

/** The next day a mistake comes back (when none is due today), or null. */
export function nextReviewDay(p: Progress, now = new Date()): string | null {
  const today = dayKey(now);
  const later = p.mistakes.map((id) => reviewOf(p, id).due).filter((due) => due > today);
  return later.length ? later.sort()[0] : null;
}

export function applyAnswers(progress: Progress, answers: AnswerRecord[], now = new Date()): Progress {
  const topics = { ...progress.topics };
  let mistakes = [...progress.mistakes];
  const reviews = { ...progress.reviews };
  let fixedMistakes = progress.fixedMistakes;
  const today = dayKey(now);
  for (const a of answers) {
    const key = topicKey(a.subject, a.topic);
    const prev = topics[key] ?? { attempts: 0, correct: 0 };
    topics[key] = { attempts: prev.attempts + 1, correct: prev.correct + (a.correct ? 1 : 0) };
    if (!a.correct) {
      // Wrong (again): to the top of the list, back tomorrow.
      mistakes = [a.taskId, ...mistakes.filter((id) => id !== a.taskId)];
      reviews[a.taskId] = { step: 0, due: addDays(now, REVIEW_DAYS[0]) };
      continue;
    }
    if (!mistakes.includes(a.taskId)) continue;
    const review = reviews[a.taskId] ?? { step: 0, due: '' };
    if (review.due > today) continue; // right before its day: practice only
    const step = review.step + 1;
    if (step >= REVIEW_DAYS.length) {
      mistakes = mistakes.filter((id) => id !== a.taskId);
      delete reviews[a.taskId];
      fixedMistakes++;
    } else {
      reviews[a.taskId] = { step, due: addDays(now, REVIEW_DAYS[step]) };
    }
  }
  mistakes = mistakes.slice(0, MAX_MISTAKES);
  for (const id of Object.keys(reviews)) if (!mistakes.includes(id)) delete reviews[id];
  const practised = answers.filter((a) => !a.blank).length;
  const daily = practised ? { ...progress.daily, [today]: (progress.daily[today] ?? 0) + practised } : { ...progress.daily };
  // Keep the history bounded.
  const days = Object.keys(daily).sort();
  for (const old of days.slice(0, Math.max(0, days.length - MAX_DAYS))) delete daily[old];
  return { ...progress, topics, daily, mistakes, reviews, fixedMistakes };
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
      reviews: typeof data.reviews === 'object' && data.reviews ? data.reviews : {},
      fixedMistakes: typeof data.fixedMistakes === 'number' ? data.fixedMistakes : 0,
      badges: typeof data.badges === 'object' && data.badges ? data.badges : {},
      profile: {
        ...base.profile,
        ...data.profile,
        reminders: { ...base.profile.reminders, ...data.profile?.reminders },
        reviewPrompts: Array.isArray(data.profile?.reviewPrompts) ? data.profile.reviewPrompts : [],
      },
    };
  } catch {
    return emptyProgress();
  }
}
