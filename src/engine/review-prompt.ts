import { daysBetween, type Progress } from '../storage/progress-model';

/**
 * When the app may ask the store for its rating dialog – rarely, and only after a good session:
 * - the student knows the app: at least 30 answered tasks on at least 3 different days,
 * - this drill or test went well: at least 5 tasks and at least 70 % right,
 * - at least 30 days since the last request, and at most 3 requests in all (iOS shows its dialog
 *   at most 3 times a year anyway, and both stores decide themselves whether it appears).
 * There is deliberately no „Páči sa ti aplikácia?“ question before it: Google forbids asking
 * anything before its dialog, and Apple forbids custom rating prompts.
 */
export const REVIEW_ASK = { minAnswered: 30, minDays: 3, minSession: 5, minScore: 0.7, gapDays: 30, max: 3 } as const;

export function shouldAskForReview(progress: Progress, session: { correct: number; total: number }, now = new Date()): boolean {
  const asked = progress.profile.reviewPrompts;
  if (asked.length >= REVIEW_ASK.max) return false;
  const last = asked[asked.length - 1];
  if (last && -daysBetween(now, last) < REVIEW_ASK.gapDays) return false;
  if (session.total < REVIEW_ASK.minSession || session.correct / session.total < REVIEW_ASK.minScore) return false;
  const answered = Object.values(progress.topics).reduce((sum, t) => sum + t.attempts, 0);
  const days = Object.values(progress.daily).filter((n) => n > 0).length;
  return answered >= REVIEW_ASK.minAnswered && days >= REVIEW_ASK.minDays;
}
