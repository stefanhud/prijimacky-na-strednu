import { topicsWithContent } from '../content';
import type { Topic } from '../content/topics';
import type { Subject } from '../content/types';
import { successRate, topicKey, type Progress, type TopicStats } from '../storage/progress-model';

/** Below this many answers a success rate says little. */
export const MIN_ATTEMPTS = 5;
/** Topics under this success rate are worth repeating. */
export const WEAK_BELOW = 70;

/**
 * 0–3 stars: 30 %; 60 % over at least 5 answers; 85 % over at least 10 answers. Without the
 * minimum, one lucky answer gave two stars – and readiness and the weekly plan count from stars.
 */
export function topicStars(stats: TopicStats | undefined): number {
  const rate = successRate(stats);
  if (rate === null || !stats) return 0;
  if (rate >= 85 && stats.attempts >= 10) return 3;
  if (rate >= 60 && stats.attempts >= MIN_ATTEMPTS) return 2;
  return rate >= 30 ? 1 : 0;
}

export type RecommendReason = 'weak' | 'started' | 'new' | 'polish';

export interface Recommendation {
  subject: Subject;
  topic: Topic;
  reason: RecommendReason;
  stats?: TopicStats;
}

const SUBJECTS: Subject[] = ['math', 'sjl'];

/** Why we suggest the topic – one short sentence, without word forms that depend on a number. */
export function reasonText(r: Recommendation): string {
  const rate = successRate(r.stats);
  switch (r.reason) {
    case 'weak':
      return `Úspešnosť ${rate} % – oplatí sa zopakovať.`;
    case 'started':
      return `Rozbehnutá téma – správne ${r.stats!.correct} z ${r.stats!.attempts}.`;
    case 'polish':
      return `Úspešnosť ${rate} % – k trom hviezdičkám chýba už len kúsok.`;
    default:
      return 'Nová téma – zatiaľ bez vyriešenej úlohy.';
  }
}

/**
 * "Precvič si ďalej": what to practise next, best first. Deterministic, so the suggestion does not
 * jump around between screens.
 *  1. weak topics (at least 5 answers, under 70 %), the weakest first – at most 2,
 *  2. a started topic (fewer than 5 answers),
 *  3. new topics in the order of the content plan, from the subject with fewer practised topics,
 *  4. if everything is practised and strong: topics without three stars, the weakest first.
 */
export function recommendTopics(progress: Progress, limit = 3): Recommendation[] {
  const all = SUBJECTS.flatMap((subject) =>
    topicsWithContent(subject).map(({ topic }) => ({ subject, topic, stats: progress.topics[topicKey(subject, topic.id)] })),
  );
  const rate = (s?: TopicStats) => successRate(s) ?? 0;
  const out: Recommendation[] = [];
  const add = (r: Recommendation) => {
    if (out.length < limit && !out.some((o) => o.subject === r.subject && o.topic.id === r.topic.id)) out.push(r);
  };

  all
    .filter((t) => t.stats && t.stats.attempts >= MIN_ATTEMPTS && rate(t.stats) < WEAK_BELOW)
    .sort((a, b) => rate(a.stats) - rate(b.stats) || b.stats!.attempts - a.stats!.attempts)
    .slice(0, 2)
    .forEach((t) => add({ ...t, reason: 'weak' }));

  const started = all.find((t) => t.stats && t.stats.attempts < MIN_ATTEMPTS);
  if (started) add({ ...started, reason: 'started' });

  const practisedIn = (s: Subject) => all.filter((t) => t.subject === s && t.stats).length;
  const order = [...SUBJECTS].sort((a, b) => practisedIn(a) - practisedIn(b));
  const fresh = order.map((s) => all.filter((t) => t.subject === s && !t.stats));
  // Alternate subjects, starting with the less practised one.
  for (let i = 0; out.length < limit && i < Math.max(...fresh.map((f) => f.length)); i++) {
    for (const list of fresh) if (list[i]) add({ ...list[i], reason: 'new' });
  }

  all
    .filter((t) => t.stats && topicStars(t.stats) < 3)
    .sort((a, b) => rate(a.stats) - rate(b.stats))
    .forEach((t) => add({ ...t, reason: rate(t.stats) < WEAK_BELOW ? 'weak' : 'polish' }));

  return out;
}

export interface AreaSummary {
  practised: number;
  total: number;
  /** Success rate over all answers in the area, or null without answers. */
  rate: number | null;
}

/** Practised topics and the overall success rate of a group of topics. */
export function summarize(progress: Progress, subject: Subject, topics: Topic[]): AreaSummary {
  const stats = topics.map((t) => progress.topics[topicKey(subject, t.id)]).filter((s): s is TopicStats => !!s);
  const attempts = stats.reduce((a, s) => a + s.attempts, 0);
  const correct = stats.reduce((a, s) => a + s.correct, 0);
  return { practised: stats.length, total: topics.length, rate: attempts ? successRate({ attempts, correct }) : null };
}
