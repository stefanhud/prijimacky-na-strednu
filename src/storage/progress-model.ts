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

export interface Progress {
  version: 1;
  /** key: "math/percenta" */
  topics: Record<string, TopicStats>;
  mocks: MockResult[];
}

export interface AnswerRecord {
  subject: Subject;
  topic: string;
  correct: boolean;
}

export const emptyProgress = (): Progress => ({ version: 1, topics: {}, mocks: [] });

export const topicKey = (subject: Subject, topic: string) => `${subject}/${topic}`;

export function applyAnswers(progress: Progress, answers: AnswerRecord[]): Progress {
  const topics = { ...progress.topics };
  for (const a of answers) {
    const key = topicKey(a.subject, a.topic);
    const prev = topics[key] ?? { attempts: 0, correct: 0 };
    topics[key] = { attempts: prev.attempts + 1, correct: prev.correct + (a.correct ? 1 : 0) };
  }
  return { ...progress, topics };
}

/** Keeps the last 50 mock results. */
export function applyMock(progress: Progress, result: MockResult): Progress {
  return { ...progress, mocks: [result, ...progress.mocks].slice(0, 50) };
}

/** Success rate 0–100, or null if the topic was never practised. */
export function successRate(stats: TopicStats | undefined): number | null {
  if (!stats || stats.attempts === 0) return null;
  return Math.round((stats.correct / stats.attempts) * 100);
}

/** Accepts only data in the current format; anything else starts over. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const data = JSON.parse(raw) as Partial<Progress>;
    if (data.version !== 1 || typeof data.topics !== 'object' || !Array.isArray(data.mocks)) return emptyProgress();
    return { version: 1, topics: data.topics ?? {}, mocks: data.mocks };
  } catch {
    return emptyProgress();
  }
}
