import { SJL_TASKS, topicsWithContent } from '../content';
import { areasOf, type Topic } from '../content/topics';
import type { Subject } from '../content/types';
import { topicKey, type Progress } from '../storage/progress-model';

import { topicStars } from './recommend';
import { MOCK_AREAS, MOCK_TEXT_TASKS } from './session';

export const EXAM_DATE = new Date(2027, 2, 17); // 17. 3. 2027

/** Whole days from today to the exam (0 on the day itself). */
export function daysUntilExam(now = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((EXAM_DATE.getTime() - today.getTime()) / 86_400_000);
}

/** Tasks of a 30-task SJL mock test that are about its three reading texts (four per text). */
const SJL_TEXT_TASKS = 3 * (MOCK_TEXT_TASKS[0] + MOCK_TEXT_TASKS[1]);

/**
 * How many of the 30 tasks of a real test fall into each area. Math: the mock-test plan.
 * SJL: the 18 generated tasks of the plan plus the 12 text tasks, spread like the tasks of our texts.
 */
export function areaWeights(subject: Subject): Record<string, number> {
  const weights: Record<string, number> = {};
  for (const [area, [open, mc]] of Object.entries(MOCK_AREAS[subject])) weights[area] = open + mc;
  if (subject === 'sjl') {
    const textTasks = SJL_TASKS.filter((t) => t.textId);
    for (const t of textTasks) weights[t.area] = (weights[t.area] ?? 0) + SJL_TEXT_TASKS / textTasks.length;
  }
  return weights;
}

export interface AreaReadiness {
  area: string;
  /** 0–100 */
  percent: number;
  weight: number;
}

export interface Readiness {
  /** 0–100: stars of the topics, areas weighted by their share of the test. */
  percent: number;
  areas: AreaReadiness[];
  /** Topics with content still below two stars. */
  topicsToGo: number;
}

/** A topic counts as "on the way" from two stars (at least 60 % correct). */
export const GOOD_STARS = 2;

export function readiness(progress: Progress, subject: Subject): Readiness {
  const weights = areaWeights(subject);
  const topics = topicsWithContent(subject).map((t) => t.topic);
  const stars = (t: Topic) => topicStars(progress.topics[topicKey(subject, t.id)]);
  const areas = areasOf(subject)
    .map((a) => {
      const inArea = topics.filter((t) => t.area === a.id);
      const score = inArea.length ? inArea.reduce((sum, t) => sum + stars(t), 0) / (inArea.length * 3) : 0;
      return { area: a.id, percent: Math.round(score * 100), weight: inArea.length ? (weights[a.id] ?? 0) : 0 };
    })
    .filter((a) => a.weight > 0);
  const totalWeight = areas.reduce((sum, a) => sum + a.weight, 0);
  const percent = totalWeight ? Math.round(areas.reduce((sum, a) => sum + a.percent * a.weight, 0) / totalWeight) : 0;
  return { percent, areas, topicsToGo: topics.filter((t) => stars(t) < GOOD_STARS).length };
}

/** Topics a week that bring every topic to two stars before the exam (at least 1 while some are left). */
export function topicsPerWeek(topicsToGo: number, now = new Date()): number {
  if (topicsToGo <= 0) return 0;
  const weeks = Math.max(1, Math.floor(daysUntilExam(now) / 7));
  return Math.ceil(topicsToGo / weeks);
}
