import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { applyAnswers, dayKey, emptyProgress, streakInfo, type Progress } from '../storage/progress-model';
import { celebrations, STREAK_MILESTONES, streakMilestoneText } from './celebrate';

const NOW = new Date(2026, 9, 5, 12); // Monday 5 October 2026, noon

/** Progress with practice on the given days, counted back from NOW (0 = today, 1 = yesterday). */
function practisedOn(daysAgo: number[]): Progress {
  const daily: Record<string, number> = {};
  for (const n of daysAgo) daily[dayKey(new Date(2026, 9, 5 - n))] = 3;
  return { ...emptyProgress(), daily };
}
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

describe('streakInfo – one free day a week', () => {
  test('no practice, no streak', () => {
    assert.deepEqual(streakInfo(emptyProgress(), NOW), { days: 0, freeDay: null });
  });

  test('days in a row; today without an answer is not a miss yet', () => {
    assert.equal(streakInfo(practisedOn([0, 1, 2]), NOW).days, 3);
    assert.equal(streakInfo(practisedOn([1, 2]), NOW).days, 2);
  });

  test('a single missed day is forgiven and does not add to the count', () => {
    assert.deepEqual(streakInfo(practisedOn([0, 1, 3, 4]), NOW), { days: 4, freeDay: dayKey(new Date(2026, 9, 3)) });
  });

  test('yesterday missed, today not yet practised: the streak is still alive', () => {
    assert.deepEqual(streakInfo(practisedOn([2, 3, 4]), NOW), { days: 3, freeDay: dayKey(new Date(2026, 9, 4)) });
  });

  test('two missed days in a row end the streak', () => {
    assert.equal(streakInfo(practisedOn([0, 3, 4, 5]), NOW).days, 1);
    assert.equal(streakInfo(practisedOn([3, 4, 5]), NOW).days, 0);
  });

  test('only one free day in any 7 days', () => {
    // missed 2 days ago and 5 days ago → the older miss ends the streak
    assert.equal(streakInfo(practisedOn([0, 1, 3, 4, 6, 7]), NOW).days, 4);
    // missed 2 days ago and 9 days ago → both forgiven
    const p = practisedOn([0, 1, ...range(3, 8), 10, 11]);
    assert.deepEqual(streakInfo(p, NOW), { days: 10, freeDay: dayKey(new Date(2026, 9, 3)) });
  });
});

describe('celebrations', () => {
  const answer = (topic: string, correct: boolean) => ({ subject: 'math' as const, topic, taskId: `${topic}:${Math.random()}`, correct });

  test('reaching the daily goal is celebrated once, not again after it', () => {
    const before = { ...emptyProgress(), daily: { [dayKey(NOW)]: 8 } };
    const after = applyAnswers(before, [answer('zlomky', false), answer('zlomky', false)], NOW);
    assert.deepEqual(celebrations(before, after, NOW).find((c) => c.kind === 'goal'), { kind: 'goal', goal: 10 });
    const later = applyAnswers(after, [answer('zlomky', false)], NOW);
    assert.equal(celebrations(after, later, NOW).find((c) => c.kind === 'goal'), undefined);
  });

  test('blank answers of a mock test do not count towards the goal or the streak', () => {
    const after = applyAnswers(emptyProgress(), [{ ...answer('zlomky', false), blank: true }], NOW);
    assert.equal(after.daily[dayKey(NOW)], undefined);
    assert.deepEqual(after.topics['math/zlomky'], { attempts: 1, correct: 0 });
  });

  test('a streak milestone is celebrated on the first answer of the day that reaches it', () => {
    const before = practisedOn(range(1, 6)); // 6 days, nothing today yet
    const after = applyAnswers(before, [answer('zlomky', false)], NOW);
    assert.deepEqual(celebrations(before, after, NOW).find((c) => c.kind === 'streak'), { kind: 'streak', days: 7 });
    assert.equal(celebrations(after, applyAnswers(after, [answer('zlomky', false)], NOW), NOW).find((c) => c.kind === 'streak'), undefined);
  });

  test('stars gained are listed, stars lost are not', () => {
    const before: Progress = { ...emptyProgress(), topics: { 'math/zlomky': { attempts: 9, correct: 9 }, 'math/uhly': { attempts: 2, correct: 2 } } };
    const after = applyAnswers(before, [answer('zlomky', true), answer('uhly', false), answer('uhly', false), answer('percenta', true)], NOW);
    const stars = celebrations(before, after, NOW).find((c) => c.kind === 'stars');
    assert.deepEqual(stars, {
      kind: 'stars',
      gains: [
        { subject: 'math', topic: 'zlomky', from: 2, to: 3 },
        { subject: 'math', topic: 'percenta', from: 0, to: 1 }, // one answer: at most one star
      ],
    });
  });

  test('every milestone has a line', () => {
    for (const m of STREAK_MILESTONES) assert.ok(streakMilestoneText(m).length > 10);
  });
});
