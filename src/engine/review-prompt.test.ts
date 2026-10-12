import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { applyAnswers, applyProfile, emptyProgress, type Progress } from '../storage/progress-model';
import { REVIEW_ASK, shouldAskForReview } from './review-prompt';

const at = (d: number) => new Date(2026, 9, d, 15);
const good = { correct: 9, total: 10 };

/** `perDay` answered tasks on each of the first `days` days of October. */
function practised(days: number, perDay = 12): Progress {
  let p = emptyProgress();
  for (let d = 1; d <= days; d++) {
    p = applyAnswers(
      p,
      Array.from({ length: perDay }, (_, i) => ({ subject: 'math' as const, topic: 'pomer', taskId: `t${d}-${i}`, correct: true })),
      at(d),
    );
  }
  return p;
}

describe('store rating prompt', () => {
  test('never for a new student', () => {
    assert.equal(shouldAskForReview(emptyProgress(), good, at(1)), false);
    assert.equal(shouldAskForReview(practised(1, 40), good, at(1)), false, 'many tasks, but only one day');
    assert.equal(shouldAskForReview(practised(3, 5), good, at(3)), false, 'three days, but only 15 tasks');
  });

  test('after enough practice and a good session', () => {
    assert.equal(shouldAskForReview(practised(3), good, at(3)), true);
  });

  test('never after a bad or a very short session', () => {
    assert.equal(shouldAskForReview(practised(3), { correct: 6, total: 10 }, at(3)), false);
    assert.equal(shouldAskForReview(practised(3), { correct: 3, total: 3 }, at(3)), false);
  });

  test('then not again for 30 days, and at most 3 times', () => {
    const asked = (days: number[]) => applyProfile(practised(3), { reviewPrompts: days.map((d) => `2026-10-${String(d).padStart(2, '0')}`) });
    assert.equal(shouldAskForReview(asked([3]), good, at(20)), false);
    assert.equal(shouldAskForReview(asked([3]), good, new Date(2026, 10, 2, 15)), true, '30 days later');
    assert.equal(shouldAskForReview(asked([1, 2, 3]), good, new Date(2027, 2, 1)), false, `at most ${REVIEW_ASK.max} times`);
  });
});
