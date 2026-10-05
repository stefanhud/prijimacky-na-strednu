import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { topicsWithContent } from '../content';
import { emptyProgress, topicKey, type Progress } from '../storage/progress-model';
import { reasonText, recommendTopics, summarize, topicStars } from './recommend';

const withTopics = (topics: Record<string, [attempts: number, correct: number]>): Progress => ({
  ...emptyProgress(),
  topics: Object.fromEntries(Object.entries(topics).map(([k, [attempts, correct]]) => [k, { attempts, correct }])),
});

const ids = (p: Progress, limit?: number) => recommendTopics(p, limit).map((r) => `${r.subject}/${r.topic.id}:${r.reason}`);

describe('recommendTopics', () => {
  test('a new student gets the first topics of the plan, alternating subjects', () => {
    const [m1, m2] = topicsWithContent('math').map((t) => t.topic.id);
    const [s1] = topicsWithContent('sjl').map((t) => t.topic.id);
    assert.deepEqual(ids(emptyProgress()), [`math/${m1}:new`, `sjl/${s1}:new`, `math/${m2}:new`]);
  });

  test('weak topics come first, the weakest first; then a started one; then new ones from the less practised subject', () => {
    const p = withTopics({
      'math/zlomky': [10, 3], // 30 %
      'math/percenta': [8, 5], // 63 %
      'math/uhly': [10, 9], // strong
      'sjl/koncovky': [2, 1], // started
    });
    const recs = recommendTopics(p, 5);
    assert.deepEqual(recs.slice(0, 3).map((r) => `${r.topic.id}:${r.reason}`), ['zlomky:weak', 'percenta:weak', 'koncovky:started']);
    assert.equal(recs[3].reason, 'new');
    assert.equal(recs[3].subject, 'sjl', 'sjl has fewer practised topics');
  });

  test('at most two weak topics, never a topic twice', () => {
    const p = withTopics({ 'math/zlomky': [10, 1], 'math/percenta': [10, 2], 'math/uhly': [10, 3], 'sjl/koncovky': [10, 4] });
    const recs = recommendTopics(p, 6);
    assert.equal(recs.filter((r) => r.reason === 'weak').length, 2);
    assert.equal(new Set(recs.map((r) => `${r.subject}/${r.topic.id}`)).size, recs.length);
  });

  test('when everything is practised and strong, topics without three stars are suggested', () => {
    const topics: Record<string, [number, number]> = {};
    for (const s of ['math', 'sjl'] as const) for (const { topic } of topicsWithContent(s)) topics[topicKey(s, topic.id)] = [20, 19];
    topics['sjl/metrika'] = [20, 15]; // 75 %: two stars
    assert.deepEqual(ids(withTopics(topics)), ['sjl/metrika:polish']);
  });
});

describe('reasonText', () => {
  test('one Slovak sentence with the numbers, no placeholders', () => {
    const p = withTopics({ 'math/zlomky': [10, 3], 'sjl/koncovky': [2, 1] });
    for (const r of recommendTopics(p, 4)) {
      const text = reasonText(r);
      assert.match(text, /^[A-ZÁČĎÉÍĽŇÓŔŠŤÚÝŽ].*\.$/, text);
      assert.doesNotMatch(text, /undefined|null|NaN|\{/, text);
    }
    assert.equal(reasonText(recommendTopics(p)[0]), 'Úspešnosť 30 % – oplatí sa zopakovať.');
    assert.equal(reasonText(recommendTopics(p)[1]), 'Rozbehnutá téma – správne 1 z 2.');
  });
});

describe('summaries and stars', () => {
  test('summarize adds up the answers of the practised topics', () => {
    const p = withTopics({ 'math/zlomky': [10, 3], 'math/percenta': [10, 7] });
    const topics = topicsWithContent('math').map((t) => t.topic).filter((t) => t.area === 'cisla');
    assert.deepEqual(summarize(p, 'math', topics), { practised: 2, total: topics.length, rate: 50 });
    assert.deepEqual(summarize(emptyProgress(), 'math', topics), { practised: 0, total: topics.length, rate: null });
  });

  test('stars: 30, 60 and 85 % (two stars only after 5 answers, three only after 10)', () => {
    assert.equal(topicStars(undefined), 0);
    assert.equal(topicStars({ attempts: 10, correct: 2 }), 0);
    assert.equal(topicStars({ attempts: 10, correct: 3 }), 1);
    assert.equal(topicStars({ attempts: 10, correct: 6 }), 2);
    assert.equal(topicStars({ attempts: 5, correct: 5 }), 2);
    assert.equal(topicStars({ attempts: 1, correct: 1 }), 1, 'one lucky answer is not two stars');
    assert.equal(topicStars({ attempts: 4, correct: 4 }), 1);
    assert.equal(topicStars({ attempts: 2, correct: 0 }), 0);
    assert.equal(topicStars({ attempts: 10, correct: 9 }), 3);
  });
});
