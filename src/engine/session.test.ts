import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { topicsWithContent } from '../content';
import { createRng } from '../content/math/rng';
import { DRILL_LENGTH, mathMockTest, textDrill, topicDrill } from './session';
import { applyAnswers, applyMock, emptyProgress, parseProgress, successRate } from '../storage/progress-model';

const seeded = (seed: number) => createRng(seed).next;

describe('math mock test', () => {
  for (const seed of [1, 2, 3, 42, 1234]) {
    test(`official format (seed ${seed})`, () => {
      const items = mathMockTest(seeded(seed));
      assert.equal(items.length, 30);
      assert.deepEqual(
        items.map((i) => i.task.type),
        [...Array(15).fill('open'), ...Array(15).fill('mc')],
      );
      assert.equal(new Set(items.map((i) => i.task.id)).size, 30, 'no duplicate tasks');
      assert.equal(new Set(items.map((i) => i.task.area)).size, 5, 'all five areas');
      for (const item of items) {
        if (item.task.type === 'mc') {
          assert.deepEqual([...item.options!].sort(), [...item.task.options].sort(), 'options are a permutation');
        }
      }
    });
  }

  test('MC options really get shuffled', () => {
    const firsts = new Set<boolean>();
    for (let seed = 1; seed <= 20; seed++) {
      for (const item of mathMockTest(seeded(seed))) {
        if (item.options) firsts.add(item.options[0] === item.task.correct);
      }
    }
    assert.deepEqual([...firsts].sort(), [false, true]);
  });
});

describe('drills', () => {
  test('every math topic with a template gives 10 tasks of that topic', () => {
    for (const { topic, generated } of topicsWithContent('math')) {
      const items = topicDrill('math', topic.id, seeded(7));
      if (generated) assert.equal(items.length, DRILL_LENGTH, topic.id);
      assert.ok(items.length > 0, topic.id);
      assert.ok(items.every((i) => i.task.topic === topic.id), topic.id);
    }
  });
  test('SJL topic drills contain only hand-written tasks', () => {
    for (const { topic, staticCount } of topicsWithContent('sjl')) {
      assert.equal(topicDrill('sjl', topic.id, seeded(7)).length, staticCount, topic.id);
    }
  });
  test('text drill keeps the order of the tasks', () => {
    const items = textDrill('rano-pod-tatrami', seeded(1));
    assert.deepEqual(
      items.map((i) => i.task.id),
      ['sjl-rano-1', 'sjl-rano-2', 'sjl-rano-3', 'sjl-rano-4', 'sjl-rano-5', 'sjl-rano-6', 'sjl-rano-7'],
    );
  });
});

describe('progress', () => {
  test('counts attempts and correct answers per topic', () => {
    let p = emptyProgress();
    p = applyAnswers(p, [
      { subject: 'math', topic: 'percenta', correct: true },
      { subject: 'math', topic: 'percenta', correct: false },
      { subject: 'sjl', topic: 'explicitne', correct: true },
    ]);
    assert.deepEqual(p.topics['math/percenta'], { attempts: 2, correct: 1 });
    assert.equal(successRate(p.topics['math/percenta']), 50);
    assert.equal(successRate(p.topics['math/rovnice']), null);
  });
  test('keeps the newest 50 mock results', () => {
    let p = emptyProgress();
    for (let i = 0; i < 60; i++) {
      p = applyMock(p, { subject: 'math', finishedAt: String(i), score: i % 30, total: 30, durationSec: 60 });
    }
    assert.equal(p.mocks.length, 50);
    assert.equal(p.mocks[0].finishedAt, '59');
  });
  test('corrupt or old data starts over', () => {
    assert.deepEqual(parseProgress('{"oops"'), emptyProgress());
    assert.deepEqual(parseProgress('{"version":0}'), emptyProgress());
    assert.deepEqual(parseProgress(null), emptyProgress());
  });
});
