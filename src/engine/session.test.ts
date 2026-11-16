import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { MATH_SETS, READING_TEXTS, topicsWithContent } from '../content';
import { topicArea } from '../content/topics';
import { createRng } from '../content/math/rng';
import { findTask, staticTasks } from '../content';
import type { Task } from '../content/types';
import {
  DRILL_LENGTH,
  dropMissingMistakes,
  hasSimilar,
  MAX_FIXED_IN_DRILL,
  MOCK_AREAS,
  MOCK_FORMAT,
  MOCK_MIX,
  MOCK_SET_TASKS,
  MOCK_TEXT_TASKS,
  LONG_TEXT_WORDS,
  MOCK_LONG_TEXTS,
  MOCK_TEXT_WORDS,
  mathMockTest,
  mistakesDrill,
  setDrill,
  similarTask,
  sjlMockTest,
  spreadKinds,
  stimulusNote,
  textDrill,
  textWords,
  topicDrill,
} from './session';
import {
  answeredToday,
  applyAnswers,
  applyMock,
  dayKey,
  dueMistakes,
  emptyProgress,
  nextReviewDay,
  parseProgress,
  streak,
  successRate,
} from '../storage/progress-model';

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
      for (const [area, [open, mc]] of Object.entries(MOCK_AREAS.math)) {
        assert.equal(items.filter((i) => i.task.area === area && i.task.type === 'open').length, open, `${area} open`);
        assert.equal(items.filter((i) => i.task.area === area && i.task.type === 'mc').length, mc, `${area} MC`);
      }
      // Topics are spread: a topic repeats only when its area has fewer topics than tasks.
      const topics = items.map((i) => i.task.topic);
      assert.ok(new Set(topics).size >= 22, `only ${new Set(topics).size} different topics`);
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

describe('SJL mock test', () => {
  const LANGUAGE = ['pravopis', 'vyznam', 'tvar', 'sklad'];
  for (const seed of [1, 2, 3, 42, 7, 99, 1234, 5555]) {
    test(`shape of the real test: 3 blocks of 7 (5 MC, then 2 open) and 9 free tasks, 20 MC + 10 open (seed ${seed})`, () => {
      const items = sjlMockTest(seeded(seed));
      assert.equal(items.length, 30);
      assert.equal(items.filter((i) => i.task.type === 'mc').length, 20);
      assert.equal(items.filter((i) => i.task.type === 'open').length, 10);
      assert.equal(new Set(items.map((i) => i.task.id)).size, 30, 'no duplicate tasks');
      const textIds = [...new Set(items.map((i) => i.task.textId).filter(Boolean))];
      assert.equal(textIds.length, 3);
      const genres = textIds.map((id) => READING_TEXTS.find((t) => t.id === id)!.genre);
      assert.ok(genres.includes('umelecky'), `needs an umelecký text: ${genres}`);
      assert.ok(genres.some((g) => g !== 'umelecky'), `needs a vecný or nesúvislý text: ${genres}`);
      for (let b = 0; b < 3; b++) {
        const block = items.slice(b * 7, b * 7 + 7).map((i) => i.task);
        assert.deepEqual(block.map((t) => t.type), ['mc', 'mc', 'mc', 'mc', 'mc', 'open', 'open'], `block ${b + 1}`);
        // Four tasks about one text – first among the MC tasks and first among the open ones – and three language tasks.
        const about = block.filter((t) => t.textId);
        assert.equal(new Set(about.map((t) => t.textId)).size, 1, `block ${b + 1}: tasks of two texts`);
        assert.deepEqual(block.map((t) => !!t.textId), [true, true, true, false, false, true, false], `block ${b + 1}`);
        // In the order they have under their text.
        const order = READING_TEXTS.find((t) => t.id === about[0].textId)!.taskIds;
        const mcOrder = about.filter((t) => t.type === 'mc').map((t) => order.indexOf(t.id));
        assert.deepEqual(mcOrder, [...mcOrder].sort((x, y) => x - y), `block ${b + 1}`);
        for (const t of block.filter((t) => !t.textId)) assert.ok(LANGUAGE.includes(t.area), `block ${b + 1}: ${t.id} is not a language task`);
      }
      const free = items.slice(21).map((i) => i.task);
      assert.equal(free.filter((t) => t.textId).length, 0, 'free tasks come after the blocks');
      assert.deepEqual([free.filter((t) => t.type === 'open').length, free.filter((t) => t.type === 'mc').length], [4, 5]);
      // The generated tasks follow the plan, and no generator or standalone task is used twice.
      const generated = items.map((i) => i.task).filter((t) => !t.textId);
      for (const [area, [open, mc]] of Object.entries(MOCK_AREAS.sjl)) {
        assert.equal(generated.filter((t) => t.area === area && t.type === 'open').length, open, `${area} open`);
        assert.equal(generated.filter((t) => t.area === area && t.type === 'mc').length, mc, `${area} MC`);
      }
      const keys = generated.map((t) => t.templateId ?? t.id);
      assert.equal(new Set(keys).size, keys.length, `a generator twice: ${keys.filter((k, i) => keys.indexOf(k) !== i)}`);
    });
  }

  test('language tasks are more than half of an SJL test, like in the real one', () => {
    let language = 0;
    const TESTS = 100;
    for (let s = 1; s <= TESTS; s++) language += sjlMockTest(seeded(s)).filter((i) => LANGUAGE.includes(i.task.area)).length;
    // The real test has 17.
    assert.ok(language / TESTS >= 15.5 && language / TESTS <= 18.5, `${language / TESTS} language tasks per test`);
  });

  test('SJL mock tests have the mix of the real test: about 4 easy, 19 medium and 7 hard tasks', () => {
    const MIX = MOCK_MIX.sjl;
    assert.equal(MIX[0] + MIX[1] + MIX[2], 30);
    const sums = [0, 0, 0];
    const TESTS = 200;
    for (let s = 1; s <= TESTS; s++) {
      const difficulty = [0, 0, 0];
      for (const item of sjlMockTest(seeded(s))) difficulty[item.task.difficulty - 1]++;
      difficulty.forEach((x, i) => (sums[i] += x));
      // The texts bring fixed tasks (some texts have mostly easy ones) and few topics have hard tasks,
      // so a single test can be off by a few tasks; on average the mix holds.
      assert.ok(difficulty[0] <= MIX[0] + 5 && difficulty[2] >= MIX[2] - 4, `seed ${s}: easy / medium / hard = ${difficulty}`);
    }
    const average = sums.map((x) => x / TESTS);
    assert.ok(average[0] <= MIX[0] + 1 && average[2] >= MIX[2] - 1.5, `average easy / medium / hard = ${average}`);
    assert.ok(Math.abs(average[1] - MIX[1]) <= 1.5, `average easy / medium / hard = ${average}`);
  });

  test('an SJL mock test never uses a generator or a task twice – an open and an MC task of a topic share generators', () => {
    for (let s = 1; s <= 1500; s++) {
      const keys = sjlMockTest(seeded(s)).map((i) => i.task.templateId ?? i.task.id);
      assert.equal(new Set(keys).size, keys.length, `seed ${s}: ${keys.filter((k, i) => keys.indexOf(k) !== i)}`);
    }
  });

  test('texts of a mock test: two long ones, at least 600 words together, at most one classic – and every text still comes up', () => {
    const TESTS = 2000;
    const seen = new Map<string, Set<string>>();
    let words = 0;
    for (let s = 1; s <= TESTS; s++) {
      const about = sjlMockTest(seeded(s)).map((i) => i.task).filter((t) => t.textId);
      assert.equal(about.length, 3 * (MOCK_TEXT_TASKS[0] + MOCK_TEXT_TASKS[1]));
      for (const t of about) seen.set(t.textId!, (seen.get(t.textId!) ?? new Set()).add(t.id));
      const texts = [...new Set(about.map((t) => t.textId!))].map((id) => READING_TEXTS.find((t) => t.id === id)!);
      const total = texts.reduce((sum, t) => sum + textWords(t), 0);
      words += total;
      const where = `seed ${s}: ${texts.map((t) => `${t.id} ${textWords(t)}`).join(', ')}`;
      assert.ok(total >= MOCK_TEXT_WORDS, where);
      assert.ok(texts.filter((t) => textWords(t) >= LONG_TEXT_WORDS).length >= MOCK_LONG_TEXTS, where);
      assert.ok(texts.filter((t) => t.source.kind !== 'own').length <= 1, `two classics – ${where}`);
    }
    // The texts of the real test have about 850 words together.
    assert.ok(words / TESTS >= 700, `${words / TESTS} words per test`);
    // Also the short ones (a timetable, a poem), next to two longer texts.
    assert.equal(seen.size, READING_TEXTS.length, `never used: ${READING_TEXTS.filter((t) => !seen.has(t.id)).map((t) => t.id)}`);
    // Over many tests more than four different tasks of a text appear (not always the same four).
    assert.ok([...seen.values()].filter((ids) => ids.size > 4).length > READING_TEXTS.length / 2);
  });

  test('a mock test asks about what its texts say: reading tasks come before the texts\' language and literature tasks', () => {
    const TESTS = 200;
    let reading = 0;
    for (let s = 1; s <= TESTS; s++) reading += sjlMockTest(seeded(s)).filter((i) => i.task.area === 'citanie' || i.task.topic === 'nesuvisle-texty').length;
    assert.ok(reading / TESTS >= 7, `${reading / TESTS} reading tasks per test`);
  });
});

describe('mock test plans', () => {
  test('the area plans add up to the official format', () => {
    const sum = (subject: 'math' | 'sjl', k: 0 | 1) => Object.values(MOCK_AREAS[subject]).reduce((a, x) => a + x[k], 0);
    assert.deepEqual([sum('math', 0), sum('math', 1)], [MOCK_FORMAT.math.open, MOCK_FORMAT.math.mc]);
    // SJL: the plan covers the generated tasks; four tasks of each of the three texts make up the rest.
    assert.deepEqual([sum('sjl', 0) + 3 * MOCK_TEXT_TASKS[0], sum('sjl', 1) + 3 * MOCK_TEXT_TASKS[1]], [MOCK_FORMAT.sjl.open, MOCK_FORMAT.sjl.mc]);
  });

  test('hand-written samples show up sometimes, not in every math test', () => {
    const counts = Array.from({ length: 40 }, (_, s) => mathMockTest(seeded(s + 1)).filter((i) => i.task.id.startsWith('m-ukazka')).length);
    assert.ok(Math.max(...counts) < 8 && counts.some((c) => c > 0), `samples per test: ${counts}`);
  });

  test('math mock tests have the mix of the real test: 3 easy, 12 medium and 15 hard tasks', () => {
    const MIX = MOCK_MIX.math;
    assert.equal(MIX[0] + MIX[1] + MIX[2], MOCK_FORMAT.math.open + MOCK_FORMAT.math.mc);
    let exact = 0;
    const TESTS = 200;
    for (let s = 1; s <= TESTS; s++) {
      const difficulty = [0, 0, 0];
      for (const item of mathMockTest(seeded(s))) difficulty[item.task.difficulty - 1]++;
      if (difficulty.join() === MIX.join()) exact++;
      // A topic sometimes has no task of the dealt difficulty; then the test is off by a task or two, never more.
      assert.ok(difficulty[0] <= MIX[0] + 2 && difficulty[2] >= MIX[2] - 2, `seed ${s}: easy / medium / hard = ${difficulty}`);
    }
    assert.ok(exact >= TESTS * 0.7, `only ${exact} of ${TESTS} tests have exactly ${MIX.join(' / ')}`);
  });

  test('a math mock test never uses a generator or a hand-written task twice', () => {
    for (let s = 1; s <= 200; s++) {
      const keys = mathMockTest(seeded(s)).map((i) => i.task.templateId ?? i.task.id);
      assert.equal(new Set(keys).size, keys.length, `seed ${s}: ${keys.filter((k, i) => keys.indexOf(k) !== i)}`);
    }
  });

  test('extra tasks of an area go to topics with more generators (telesa), not to a topic with one', () => {
    const perTopic = new Map<string, number>();
    const TESTS = 200;
    for (let s = 1; s <= TESTS; s++) {
      const topics = mathMockTest(seeded(s)).map((i) => i.task.topic);
      assert.ok(topics.filter((t) => t === 'sumernost').length <= 1, `seed ${s}: súmernosť twice`);
      for (const t of topics) perTopic.set(t, (perTopic.get(t) ?? 0) + 1);
    }
    const average = (topic: string) => (perTopic.get(topic) ?? 0) / TESTS;
    assert.ok(average('telesa') >= 1.6, `telesa: ${average('telesa')} per test`);
    // A set can bring a topic twice (two tariff tasks); then another topic of that area has to wait for the next test.
    for (const topic of perTopic.keys()) assert.ok(average(topic) >= 0.85, `${topic}: ${average(topic)} per test`);
  });

  test('a math mock test has two sets – three tasks and two tasks to one „zadanie“ – kept together', () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const items = mathMockTest(seeded(s));
      const keys = items.map((i) => i.task.stimulus?.key);
      const sets = [...new Set(keys.filter((k): k is string => !!k))];
      assert.equal(sets.length, MOCK_SET_TASKS.length, `seed ${s}: ${sets}`);
      const sizes = sets.map((key) => keys.filter((k) => k === key).length).sort((a, b) => b - a);
      assert.deepEqual(sizes, [...MOCK_SET_TASKS], `seed ${s}`);
      const types = new Set<string>();
      for (const key of sets) {
        const at = keys.flatMap((k, i) => (k === key ? [i] : []));
        assert.equal(at[at.length - 1] - at[0], at.length - 1, `seed ${s}: the tasks of ${key} are not next to each other`);
        const tasks = at.map((i) => items[i].task);
        assert.equal(new Set(tasks.map((t) => t.type)).size, 1, `seed ${s}: ${key} mixes open and MC tasks`);
        // In the order of the set, and all with the same „zadanie“.
        assert.deepEqual(tasks.map((t) => t.templateId), [...tasks.map((t) => t.templateId)].sort(), `seed ${s}: ${key}`);
        for (const t of tasks) assert.deepEqual(t.stimulus, tasks[0].stimulus);
        types.add(tasks[0].type);
        seen.add(key.split(':')[0]);
      }
      assert.equal(types.size, 2, `seed ${s}: one set among the open tasks, the other among the MC tasks`);
    }
    assert.equal(seen.size, MATH_SETS.length, 'every set shows up in some test');
  });

  test('every set fits the plan of a test, as open tasks and as MC tasks', () => {
    for (const set of MATH_SETS) {
      const perArea = new Map<string, number>();
      for (const task of set.tasks) perArea.set(topicArea('math', task.topic), (perArea.get(topicArea('math', task.topic)) ?? 0) + 1);
      for (const [area, count] of perArea) {
        const [open, mc] = MOCK_AREAS.math[area];
        assert.ok(count <= Math.min(open, mc), `${set.id}: ${count} tasks of ${area}, but a test has only ${Math.min(open, mc)} of one type`);
      }
    }
  });

  test('stimulusNote names the tasks of a set: „úlohy 4 – 6“, „úlohy 20 a 21“', () => {
    const items = mathMockTest(seeded(7));
    const keys = items.map((i) => i.task.stimulus?.key);
    for (const [i, key] of keys.entries()) {
      const note = stimulusNote(items, i);
      if (!key) {
        assert.equal(note, undefined);
        continue;
      }
      const [first, last] = [keys.indexOf(key) + 1, keys.lastIndexOf(key) + 1];
      assert.equal(note, `K tomuto zadaniu patria úlohy ${first}${last - first === 1 ? ' a ' : ' – '}${last}.`);
    }
    // A set task on its own (in „Moje chyby“) gets no note.
    assert.equal(stimulusNote(setDrill(MATH_SETS[0].id, seeded(1)).slice(0, 1), 0), undefined);
  });
});

describe('set drills', () => {
  test('a set drill is the three tasks of the set with one „zadanie“, open and MC mixed, new numbers every time', () => {
    for (const set of MATH_SETS) {
      const first = setDrill(set.id, seeded(1));
      assert.deepEqual(first.map((i) => i.task.templateId), [1, 2, 3].map((n) => `${set.id}-${n}`));
      assert.equal(new Set(first.map((i) => i.task.type)).size, 2, set.id);
      for (const item of first) {
        assert.deepEqual(item.task.stimulus, first[0].task.stimulus);
        assert.equal(item.task.subject, 'math');
        // A set task can be found again from its id („Moje chyby“ and the task code).
        assert.deepEqual(findTask(item.task.id), item.task);
        assert.ok(hasSimilar(item.task));
      }
      assert.notEqual(setDrill(set.id, seeded(2))[0].task.stimulus!.key, first[0].task.stimulus!.key);
    }
    assert.deepEqual(setDrill('zadanie-nie-je', seeded(1)), []);
  });

  test('set tasks stay out of topic drills', () => {
    for (const set of MATH_SETS) {
      for (const { topic } of set.tasks) {
        for (const item of topicDrill('math', topic, seeded(3))) assert.equal(item.task.stimulus, undefined, `${topic}: ${item.task.id}`);
      }
    }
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
  test('SJL topic drills: 10 tasks where a generator exists, otherwise the hand-written ones (at most 10)', () => {
    for (const { topic, staticCount, generated } of topicsWithContent('sjl')) {
      const items = topicDrill('sjl', topic.id, seeded(7));
      assert.equal(items.length, generated ? DRILL_LENGTH : Math.min(staticCount, DRILL_LENGTH), topic.id);
      assert.ok(items.every((i) => i.task.topic === topic.id && i.task.subject === 'sjl'), topic.id);
    }
  });
  test('a topic with a generator: at most 3 hand-written tasks, the rest generated, so drills differ', () => {
    for (const subject of ['math', 'sjl'] as const) {
      for (const { topic, generated } of topicsWithContent(subject).filter((t) => t.generated)) {
        const a = topicDrill(subject, topic.id, seeded(1));
        const b = topicDrill(subject, topic.id, seeded(2));
        assert.ok(a.filter((i) => !i.task.templateId).length <= MAX_FIXED_IN_DRILL, topic.id);
        assert.ok(generated && a.filter((i) => i.task.templateId).length >= DRILL_LENGTH - MAX_FIXED_IN_DRILL, topic.id);
        const shared = a.filter((i) => b.some((j) => j.task.id === i.task.id)).length;
        assert.ok(shared <= MAX_FIXED_IN_DRILL, `${topic.id}: ${shared} tasks in both drills`);
      }
    }
  });

  test('a drill never asks the same question twice (wording or list entry)', () => {
    let repeats = 0;
    for (const subject of ['math', 'sjl'] as const) {
      for (const { topic } of topicsWithContent(subject)) {
        for (let seed = 1; seed <= 40; seed++) {
          const tasks = topicDrill(subject, topic.id, seeded(seed)).map((i) => i.task);
          const prompts = tasks.map((t) => `${t.textId ?? ''}:${t.prompt}`);
          const items = tasks.filter((t) => t.item).map((t) => `${t.templateId}:${t.item}`);
          repeats += prompts.length - new Set(prompts).size + items.length - new Set(items).size;
          if (subject === 'sjl' && topic.id === 'literarne-zanre') {
            assert.equal(new Set(prompts).size, prompts.length, `${topic.id} seed ${seed}: ${prompts.join(' | ')}`);
            assert.equal(new Set(items).size, items.length, `${topic.id} seed ${seed}: ${items.join(' | ')}`);
          }
        }
      }
    }
    assert.equal(repeats, 0, 'repeated questions in some drill');
  });

  test('tasks of one generator are never next to each other when the drill allows it', () => {
    for (const subject of ['math', 'sjl'] as const) {
      for (const { topic } of topicsWithContent(subject)) {
        for (let seed = 1; seed <= 30; seed++) {
          const tasks = topicDrill(subject, topic.id, seeded(seed)).map((i) => i.task);
          const kind = (t: Task) => t.templateId ?? t.id;
          const most = Math.max(...tasks.map((t) => tasks.filter((u) => kind(u) === kind(t)).length));
          // A generator with more than half of the tasks can't be kept apart everywhere.
          if (most > Math.ceil(tasks.length / 2)) continue;
          const i = tasks.findIndex((t, j) => j > 0 && kind(t) === kind(tasks[j - 1]));
          assert.equal(i, -1, `${topic.id} seed ${seed}: ${tasks.map(kind).join(' ')}`);
        }
      }
    }
  });

  test('spreadKinds keeps every task and separates a kind that fills half of the drill', () => {
    const task = (templateId: string, n: number) => ({ ...staticTasks('math')[0], id: `${templateId}:open:${n}`, templateId });
    const tasks = [...Array.from({ length: 5 }, (_, n) => task('a', n)), ...Array.from({ length: 5 }, (_, n) => task(`b${n}`, n))];
    for (let s = 1; s <= 50; s++) {
      const out = spreadKinds(tasks, seeded(s));
      assert.deepEqual(out.map((t) => t.id).sort(), tasks.map((t) => t.id).sort());
      assert.ok(out.every((t, j) => j === 0 || t.templateId !== 'a' || out[j - 1].templateId !== 'a'), out.map((t) => t.templateId).join(' '));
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
      { subject: 'math', topic: 'percenta', taskId: 'a', correct: true },
      { subject: 'math', topic: 'percenta', taskId: 'b', correct: false },
      { subject: 'sjl', topic: 'explicitne', taskId: 'c', correct: true },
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
  test('corrupt or unknown data starts over', () => {
    assert.deepEqual(parseProgress('{"oops"'), emptyProgress());
    assert.deepEqual(parseProgress('{"version":0,"topics":{},"mocks":[]}'), emptyProgress());
    assert.deepEqual(parseProgress(null), emptyProgress());
  });
  test('version 1 data is upgraded and keeps topics and mocks', () => {
    const v1 = { version: 1, topics: { 'math/pomer': { attempts: 3, correct: 2 } }, mocks: [] };
    const p = parseProgress(JSON.stringify(v1));
    assert.equal(p.version, 2);
    assert.deepEqual(p.topics, v1.topics);
    assert.deepEqual(p.mistakes, []);
    assert.equal(p.profile.dailyGoal, 10);
  });
  test('round trip through JSON', () => {
    const p = applyAnswers(emptyProgress(), [{ subject: 'math', topic: 'pomer', taskId: 'pomer:mc:1', correct: false }]);
    assert.deepEqual(parseProgress(JSON.stringify(p)), p);
  });
});

describe('streak, daily goal and mistakes', () => {
  const answer = (taskId: string, correct: boolean) => ({ subject: 'math' as const, topic: 'pomer', taskId, correct });
  const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 15, 0);

  test('counts answers per local day', () => {
    let p = applyAnswers(emptyProgress(), [answer('x', true), answer('y', false)], at(2026, 10, 4));
    p = applyAnswers(p, [answer('z', true)], at(2026, 10, 4));
    assert.equal(answeredToday(p, at(2026, 10, 4)), 3);
    assert.equal(answeredToday(p, at(2026, 10, 5)), 0);
    assert.equal(dayKey(at(2026, 1, 9)), '2026-01-09');
  });

  test('streak counts consecutive days and survives until the end of the next day', () => {
    let p = emptyProgress();
    for (const d of [1, 2, 3]) p = applyAnswers(p, [answer('x', true)], at(2026, 10, d));
    assert.equal(streak(p, at(2026, 10, 3)), 3);
    assert.equal(streak(p, at(2026, 10, 4)), 3, 'not practised yet today – yesterday still counts');
    assert.equal(streak(p, at(2026, 10, 5)), 3, 'one missed day is a free day');
    assert.equal(streak(p, at(2026, 10, 6)), 0, 'two missed days end it');
    p = applyAnswers(p, [answer('x', true)], at(2026, 10, 5));
    assert.equal(streak(p, at(2026, 10, 5)), 4);
  });

  test('streak crosses month boundaries', () => {
    let p = emptyProgress();
    for (const date of [at(2026, 9, 30), at(2026, 10, 1)]) p = applyAnswers(p, [answer('x', true)], date);
    assert.equal(streak(p, at(2026, 10, 1)), 2);
  });

  test('wrong answers go to the front of Moje chyby, newest first, without duplicates', () => {
    let p = applyAnswers(emptyProgress(), [answer('a', false), answer('b', false)], at(2026, 10, 1));
    assert.deepEqual(p.mistakes, ['b', 'a']);
    p = applyAnswers(p, [answer('a', false)], at(2026, 10, 1));
    assert.deepEqual(p.mistakes, ['a', 'b']);
  });

  test('a mistake comes back after 1, 3 and 7 days and leaves after the third right review', () => {
    let p = applyAnswers(emptyProgress(), [answer('a', false)], at(2026, 10, 1));
    assert.deepEqual(p.reviews.a, { step: 0, due: '2026-10-02' });
    assert.deepEqual(dueMistakes(p, at(2026, 10, 1)), [], 'not due on the day of the mistake');
    assert.equal(nextReviewDay(p, at(2026, 10, 1)), '2026-10-02');

    p = applyAnswers(p, [answer('a', true)], at(2026, 10, 1));
    assert.deepEqual(p.reviews.a, { step: 0, due: '2026-10-02' }, 'right before its day: practice only');

    p = applyAnswers(p, [answer('a', true)], at(2026, 10, 2));
    assert.deepEqual(p.reviews.a, { step: 1, due: '2026-10-05' });
    p = applyAnswers(p, [answer('a', true)], at(2026, 10, 6)); // a day late still counts
    assert.deepEqual(p.reviews.a, { step: 2, due: '2026-10-13' });
    assert.equal(p.fixedMistakes, 0);
    p = applyAnswers(p, [answer('a', true)], at(2026, 10, 13));
    assert.deepEqual(p.mistakes, []);
    assert.deepEqual(p.reviews, {});
    assert.equal(p.fixedMistakes, 1, 'counts towards the "Chyby opravené" badge');
  });

  test('a wrong review starts the mistake over', () => {
    let p = applyAnswers(emptyProgress(), [answer('a', false)], at(2026, 10, 1));
    p = applyAnswers(p, [answer('a', true)], at(2026, 10, 2));
    p = applyAnswers(p, [answer('a', false)], at(2026, 10, 5));
    assert.deepEqual(p.reviews.a, { step: 0, due: '2026-10-06' });
  });

  test('mistakes from before the schedule existed are due at once', () => {
    const p = { ...emptyProgress(), mistakes: ['a', 'b'] };
    assert.deepEqual(dueMistakes(p, at(2026, 10, 1)), ['a', 'b']);
    assert.deepEqual(applyAnswers(p, [answer('a', true)], at(2026, 10, 1)).reviews.a, { step: 1, due: '2026-10-04' });
  });

  test('due mistakes come first, the longest-waiting first', () => {
    let p = applyAnswers(emptyProgress(), [answer('old', false)], at(2026, 10, 1));
    p = applyAnswers(p, [answer('new', false)], at(2026, 10, 3));
    p = applyAnswers(p, [answer('later', false)], at(2026, 10, 9));
    assert.deepEqual(dueMistakes(p, at(2026, 10, 9)), ['old', 'new']);
  });

  test('mistakes drill takes the due ones, or all of them when none is due, and skips unknown ids', () => {
    const now = at(2026, 10, 5);
    let p = applyAnswers(emptyProgress(), [answer('pomer:mc:404', false), answer('neexistuje', false)], at(2026, 10, 1));
    p = applyAnswers(p, [answer('m-ukazka-3', false)], now);
    assert.deepEqual(
      mistakesDrill(p, seeded(1), now).map((i) => i.task.id),
      ['pomer:mc:404'],
      'only the due one (m-ukazka-3 comes back tomorrow)',
    );
    const none = applyAnswers(emptyProgress(), [answer('m-ukazka-3', false)], now);
    assert.deepEqual(
      mistakesDrill(none, seeded(1), now).map((i) => i.task.id),
      ['m-ukazka-3'],
      'nothing due: practise the newest mistakes',
    );
  });
});

describe('dropMissingMistakes', () => {
  test('keeps hand-written and generated tasks, drops ids that no longer exist', () => {
    const generated = topicDrill('math', 'percenta')[0].task.id;
    const p = { ...emptyProgress(), mistakes: ['m-ukazka-1', generated, 'm-ukazka-999', 'zrusena-sablona:mc:7', 'nonsense'] };
    assert.deepEqual(dropMissingMistakes(p).mistakes, ['m-ukazka-1', generated]);
    const clean = { ...emptyProgress(), mistakes: ['m-ukazka-1'] };
    assert.equal(dropMissingMistakes(clean), clean, 'nothing to drop → the same object');
  });
});

describe('Skús podobnú', () => {
  test('a generated task gets a new task from the same generator, of the same type', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const drill = topicDrill('math', 'percenta', seeded(seed)).map((i) => i.task);
      const task = drill.find((t) => t.templateId)!;
      const similar = similarTask(task, drill, seeded(seed + 100))!.task;
      assert.equal(similar.templateId, task.templateId);
      assert.equal(similar.type, task.type);
      assert.ok(!drill.some((t) => t.id === similar.id || t.prompt === similar.prompt), 'nothing already in the drill');
    }
  });

  test('a hand-written task gets a generated task of its topic', () => {
    const task = findTask('m-ukazka-3')!;
    assert.ok(hasSimilar(task));
    const similar = similarTask(task, [task], seeded(7))!.task;
    assert.equal(similar.topic, task.topic);
    assert.ok(similar.templateId);
  });

  test('a reading-text task in a topic without a generator gets nothing', () => {
    const task = staticTasks('sjl').find((t) => t.textId && !hasSimilar(t));
    assert.ok(task, 'some reading-text tasks have no similar task');
    assert.equal(similarTask(task!, [task!], seeded(1)), null);
  });

  test('hasSimilar says yes exactly when similarTask finds something', () => {
    for (const task of [...staticTasks('math'), ...staticTasks('sjl')]) {
      assert.equal(similarTask(task, [task], seeded(3)) !== null, hasSimilar(task), task.id);
    }
  });
});
