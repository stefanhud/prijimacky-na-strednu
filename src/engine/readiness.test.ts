import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { topicsWithContent } from '../content';
import type { Subject } from '../content/types';
import { applyAnswers, dayKey, emptyProgress, topicKey, type Progress } from '../storage/progress-model';
import { applyBadges, BADGES, findBadge } from './badges';
import { celebrations } from './celebrate';
import { areaWeights, daysUntilExam, readiness, topicsPerWeek } from './readiness';

const NOW = new Date(2026, 9, 5, 12);

/** Every topic of a subject with the given attempts and correct answers. */
function allTopics(subject: Subject, attempts: number, correct: number, base: Progress = emptyProgress()): Progress {
  const topics = { ...base.topics };
  for (const { topic } of topicsWithContent(subject)) topics[topicKey(subject, topic.id)] = { attempts, correct };
  return { ...base, topics };
}

describe('readiness', () => {
  test('the area weights add up to the 30 tasks of a test', () => {
    for (const s of ['math', 'sjl'] as const) {
      const sum = Object.values(areaWeights(s)).reduce((a, b) => a + b, 0);
      assert.ok(Math.abs(sum - 30) < 1e-9, `${s}: ${sum}`);
    }
  });

  test('nothing practised is 0 %, every topic at three stars is 100 %, two stars is 67 %', () => {
    assert.equal(readiness(emptyProgress(), 'math').percent, 0);
    assert.equal(readiness(allTopics('math', 10, 10), 'math').percent, 100);
    assert.equal(readiness(allTopics('math', 10, 7), 'math').percent, 67);
    assert.equal(readiness(allTopics('math', 10, 7), 'math').topicsToGo, 0);
    assert.equal(readiness(emptyProgress(), 'sjl').topicsToGo, topicsWithContent('sjl').length);
  });

  test('areas that are frequent in the test count more', () => {
    const cisla = topicsWithContent('math').filter((t) => t.topic.area === 'cisla');
    const logika = topicsWithContent('math').filter((t) => t.topic.area === 'logika');
    const only = (list: typeof cisla): Progress => ({
      ...emptyProgress(),
      topics: Object.fromEntries(list.map((t) => [topicKey('math', t.topic.id), { attempts: 10, correct: 10 }])),
    });
    assert.ok(readiness(only(cisla), 'math').percent > readiness(only(logika), 'math').percent);
  });

  test('countdown and weekly pace', () => {
    assert.equal(daysUntilExam(new Date(2027, 2, 16, 23)), 1);
    assert.equal(daysUntilExam(new Date(2027, 2, 17, 8)), 0);
    assert.equal(topicsPerWeek(0, NOW), 0);
    assert.equal(topicsPerWeek(24, NOW), Math.ceil(24 / Math.floor(daysUntilExam(NOW) / 7)));
    assert.equal(topicsPerWeek(3, new Date(2027, 2, 15)), 3, 'the last week: everything that is left');
  });
});

describe('badges', () => {
  test('ids are unique and every badge has a title and a detail', () => {
    assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
    for (const b of BADGES) assert.ok(b.title && b.detail.length > 8, b.id);
  });

  test('nothing is earned at the start', () => {
    assert.deepEqual(applyBadges(emptyProgress(), NOW).badges, {});
  });

  test('a badge keeps its day even when the condition no longer holds', () => {
    const daily: Record<string, number> = {};
    for (let n = 0; n < 7; n++) daily[dayKey(new Date(2026, 9, 5 - n))] = 2;
    const earned = applyBadges({ ...emptyProgress(), daily }, NOW);
    assert.equal(earned.badges['seria-7'], '2026-10-05');
    const later = applyBadges(earned, new Date(2026, 10, 20));
    assert.equal(later.badges['seria-7'], '2026-10-05');
    assert.equal(later, earned, 'nothing new → the same object');
  });

  test('mock-test badges need a result with at least one point', () => {
    const mock = (subject: Subject, score: number) => ({ subject, score, total: 30, finishedAt: NOW.toISOString(), durationSec: 600 });
    assert.deepEqual(applyBadges({ ...emptyProgress(), mocks: [mock('math', 0)] }, NOW).badges, {});
    const both = applyBadges({ ...emptyProgress(), mocks: [mock('math', 25), mock('sjl', 12)] }, NOW);
    assert.deepEqual(Object.keys(both.badges).sort(), ['oba-predmety', 'prvy-test', 'test-80']);
  });

  test('stars, areas, all topics and readiness', () => {
    const p = applyBadges(allTopics('math', 10, 9), NOW);
    for (const id of ['tri-hviezdy', 'vsetky-temy', 'oblast', 'polovica', 'v-cieli', 'stovka']) assert.ok(p.badges[id], id);
  });

  test('"Chyby opravené" needs an empty mistake list after at least 10 wrong answers', () => {
    const wrong = { ...emptyProgress(), topics: { 'math/zlomky': { attempts: 12, correct: 2 } } };
    assert.equal(applyBadges({ ...wrong, mistakes: ['x'] }, NOW).badges.chyby, undefined);
    assert.ok(applyBadges(wrong, NOW).badges.chyby);
    assert.equal(applyBadges({ ...emptyProgress(), topics: { 'math/zlomky': { attempts: 5, correct: 0 } } }, NOW).badges.chyby, undefined);
  });

  test('new badges are celebrated', () => {
    const before = allTopics('math', 9, 9);
    const after = applyBadges(applyAnswers(before, [{ subject: 'math', topic: 'zlomky', taskId: 't', correct: true }], NOW), NOW);
    const cel = celebrations(before, after, NOW).find((c) => c.kind === 'badges');
    assert.ok(cel && cel.kind === 'badges' && cel.ids.includes('tri-hviezdy'));
    assert.ok(cel.ids.every((id) => findBadge(id)));
  });
});
