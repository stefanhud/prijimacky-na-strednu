import type { Subject } from '../content/types';
import { answeredToday, streakInfo, type Progress } from '../storage/progress-model';

import { topicStars } from './recommend';

/** Streak lengths worth a celebration. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 150];

export interface StarGain {
  subject: Subject;
  topic: string;
  from: number;
  to: number;
}

export type Celebration =
  | { kind: 'goal'; goal: number }
  | { kind: 'streak'; days: number }
  | { kind: 'stars'; gains: StarGain[] }
  | { kind: 'badges'; ids: string[] };

/**
 * What a finished drill or mock test achieved: the daily goal reached, a streak milestone,
 * stars gained, new badges. Only gains are celebrated – a star lost is not announced.
 */
export function celebrations(before: Progress, after: Progress, now = new Date()): Celebration[] {
  const out: Celebration[] = [];

  const goal = after.profile.dailyGoal;
  if (answeredToday(before, now) < goal && answeredToday(after, now) >= goal) out.push({ kind: 'goal', goal });

  const from = streakInfo(before, now).days;
  const to = streakInfo(after, now).days;
  const milestone = STREAK_MILESTONES.filter((m) => from < m && m <= to).pop();
  if (milestone) out.push({ kind: 'streak', days: milestone });

  const gains: StarGain[] = [];
  for (const [key, stats] of Object.entries(after.topics)) {
    const [subject, topic] = key.split('/') as [Subject, string];
    const was = topicStars(before.topics[key]);
    const is = topicStars(stats);
    if (is > was) gains.push({ subject, topic, from: was, to: is });
  }
  if (gains.length) out.push({ kind: 'stars', gains: gains.sort((a, b) => b.to - a.to) });

  const badges = Object.keys(after.badges).filter((id) => !before.badges[id]);
  if (badges.length) out.push({ kind: 'badges', ids: badges });

  return out;
}

/** The line under a streak milestone. Milestones count practice days, not calendar days. */
export function streakMilestoneText(days: number): string {
  if (days <= 3) return 'Dobrý začiatok! Jeden vynechaný deň v týždni ti sériu nezruší.';
  if (days <= 7) return 'Týždeň pravidelného učenia. Takto sa na test pripravuje!';
  if (days <= 14) return 'Dva týždne pravidelného učenia. Už je to zvyk!';
  if (days <= 30) return 'Mesiac pravidelného učenia – to je vytrvalosť!';
  return 'Neuveriteľná vytrvalosť. Na test sa pripravuješ naozaj poctivo!';
}
