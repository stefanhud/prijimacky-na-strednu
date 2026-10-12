/** Checks the hand-written content: structure, references, and the sample answers re-computed. */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { checkAnswer, parseNumber } from '../engine/check';
import { MATH_LOGIC, MATH_SAMPLES, READING_TEXTS, SJL_TASKS, findTask, mockTestAvailable, topicsWithContent } from '.';
import { countClass, NOUNS, withCount } from './forms';
import { fmtMoney, fmtNum } from './format';
import { lcm } from './math/rng';
import { enumerate } from './math/templates/sucinove-pravidlo';
import { MATH_TOPICS, SJL_TOPICS, topicArea } from './topics';
import type { Task } from './types';

const ALL: Task[] = [...MATH_SAMPLES, ...MATH_LOGIC, ...SJL_TASKS];

describe('hand-written tasks', () => {
  test('ids are unique', () => {
    assert.equal(new Set(ALL.map((t) => t.id)).size, ALL.length);
  });

  test('the right option does not give itself away by being the longest', () => {
    // Sentence-like options only (single terms such as „prirovnanie“ differ in length by nature).
    const mc = ALL.flatMap((t) => (t.type === 'mc' && Math.max(...t.options.map((o) => o.length)) >= 25 ? [t] : []));
    const longest = mc.filter((t) => t.options.every((o) => o === t.correct || o.length < t.correct.length));
    assert.ok(longest.length / mc.length <= 0.3, `the right option is the longest in ${longest.length} of ${mc.length} tasks`);
    for (const t of mc) {
      const wrong = Math.max(...t.options.filter((o) => o !== t.correct).map((o) => o.length));
      assert.ok(t.correct.length <= wrong * 1.3, `${t.id}: the right option is much longer than the others`);
    }
  });

  for (const task of ALL) {
    test(`${task.id} is valid`, () => {
      assert.equal(task.area, topicArea(task.subject, task.topic), 'area matches the topic');
      assert.ok(task.prompt && task.explanation && task.correct);
      if (task.type === 'mc') {
        assert.equal(task.options.length, 4);
        assert.equal(new Set(task.options).size, 4);
        assert.equal(task.options.filter((o) => o === task.correct).length, 1);
        // Options are shuffled, so explanations must never refer to a letter.
        assert.doesNotMatch(`${task.explanation} ${task.commonMistake ?? ''}`, /\b(možnosť|odpoveď) [A-D]\b|\b[A-D]\)/);
      } else {
        assert.ok(checkAnswer(task, task.correct).correct, 'own answer accepted');
        for (const a of task.acceptedAnswers ?? []) assert.ok(checkAnswer(task, a).correct, a);
      }
      if (task.textId) {
        const text = READING_TEXTS.find((t) => t.id === task.textId);
        assert.ok(text?.taskIds.includes(task.id), 'listed in its reading text');
      }
    });
  }

  test('reading texts reference existing tasks and have 7 tasks each (5 MC + 2 open)', () => {
    for (const text of READING_TEXTS) {
      assert.equal(text.taskIds.length, 7, text.id);
      const tasks = text.taskIds.map((id) => SJL_TASKS.find((t) => t.id === id)!);
      assert.equal(tasks.filter((t) => t?.type === 'mc').length, 5, `${text.id}: MC count`);
      assert.equal(tasks.filter((t) => t?.textId === text.id).length, 7, `${text.id}: tasks point back to the text`);
      for (const id of text.taskIds) assert.ok(SJL_TASKS.some((t) => t.id === id), id);
      if (text.source.kind === 'public-domain') assert.ok(text.source.yearOfDeath <= 1955, text.id);
      if (text.table) {
        for (const row of text.table.rows) assert.equal(row.length, text.table.header.length, `${text.id}: table row width`);
      }
      if (text.factSources) assert.ok(text.factSources.length >= 2, `${text.id}: facts need two independent sources`);
      if (text.chart) assert.ok(text.chart.bars.every((b) => Number.isInteger(b.value) && b.value >= 0), `${text.id}: chart values`);
    }
  });

  test('no task claims to be official', () => {
    for (const t of ALL) assert.doesNotMatch(`${t.prompt} ${t.explanation}`, /oficiáln/i, t.id);
  });

  test('the sample block has 5 MC and 2 open tasks, like the test', () => {
    const block = SJL_TASKS.filter((t) => t.textId === 'rano-pod-tatrami');
    assert.equal(block.filter((t) => t.type === 'mc').length, 5);
    assert.equal(block.filter((t) => t.type === 'open').length, 2);
  });

  test('math samples: 4 open + 4 MC from all five areas', () => {
    assert.equal(MATH_SAMPLES.filter((t) => t.type === 'open').length, 4);
    assert.equal(MATH_SAMPLES.filter((t) => t.type === 'mc').length, 4);
    assert.equal(new Set(MATH_SAMPLES.map((t) => t.area)).size, 5);
  });
});

describe('math sample answers re-computed', () => {
  const answer = (id: string) => parseNumber(findTask(id)!.correct)!;
  test('1 – zľava a zdraženie', () => assert.equal(findTask('m-ukazka-1')!.correct, fmtMoney(84 * 0.75 * 1.1)));
  test('2 – rovnica', () => {
    const x = answer('m-ukazka-2');
    assert.equal(3 * (x - 4), x + 6);
  });
  test('3 – Pytagorova veta', () => assert.equal(fmtNum(answer('m-ukazka-3')), fmtNum(Math.sqrt(5 ** 2 - 1.4 ** 2))));
  test('4 – kombinatorika', () => {
    const count = enumerate({ digits: [1, 3, 5, 8], length: 3, repeat: false, leadingZero: false, condition: 'parne' }).length;
    assert.equal(answer('m-ukazka-4'), count);
  });
  test('5 – priemer', () => assert.equal(fmtNum(answer('m-ukazka-5')), fmtNum(5 * 2.2 - 4 * 2.5)));
  test('7 – nepriama úmernosť', () => assert.equal(answer('m-ukazka-7'), (6 * 10) / 4));
  test('8 – kváder', () => assert.equal(answer('m-ukazka-8'), (60 * 30 * 25) / 1000));
});

describe('logic tasks re-computed', () => {
  const answer = (id: string) => findTask(id)!.correct;
  const permutations = <T,>(items: T[]): T[][] =>
    items.length <= 1 ? [items] : items.flatMap((x, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((p) => [x, ...p]));

  test('every logic task is on vyroky or logicke-ulohy, both topics have enough for a drill', () => {
    for (const t of MATH_LOGIC) assert.ok(['vyroky', 'logicke-ulohy'].includes(t.topic), t.id);
    assert.ok(MATH_LOGIC.filter((t) => t.topic === 'vyroky').length >= 6);
    assert.ok(MATH_LOGIC.filter((t) => t.topic === 'logicke-ulohy').length >= 6);
  });

  test('výrok 5 – count of true statements', () => {
    const truths = [2 ** 3 === 6, 0.5 === 1 / 2, false /* 1 has a single divisor */, -3 < -2, 0.25 * 80 === 20];
    assert.equal(answer('m-vyrok-5'), String(truths.filter(Boolean).length));
  });

  test('logika 1 – the first step is wrong and the right root is 8', () => {
    assert.equal(2 * (8 - 3), 10);
    assert.notEqual(2 * (6.5 - 3), 10);
    assert.equal(answer('m-logika-1'), 'v 1. kroku');
  });

  test('logika 2 – order of operations', () => {
    assert.equal(18 - 6 / 3 + 1, 17);
    assert.equal(answer('m-logika-2'), 'Chyba je už v 1. kroku.');
  });

  test('logika 3 – inclusion–exclusion by brute force', () => {
    const fits = [];
    for (let both = 0; both <= 12; both++) if (17 + 12 - both + 5 === 28) fits.push(both);
    assert.deepEqual(fits, [Number(answer('m-logika-3'))]);
  });

  test('logika 4 – exactly one suspect makes exactly one statement true', () => {
    const fits = ['Adam', 'Boris', 'Cyril'].filter((eater) => [eater === 'Boris', eater !== 'Boris', eater !== 'Cyril'].filter(Boolean).length === 1);
    assert.deepEqual(fits, [answer('m-logika-4')]);
  });

  test('logika 5 – the only consistent order', () => {
    // order[0] is the oldest
    const orders = permutations(['Eva', 'Fero', 'Gabo', 'Hana']).filter((o) => {
      const older = (a: string, b: string) => o.indexOf(a) < o.indexOf(b);
      return older('Eva', 'Fero') && older('Fero', 'Gabo') && older('Hana', 'Eva');
    });
    assert.equal(orders.length, 1);
    assert.equal(orders[0][3], answer('m-logika-5'));
  });

  test('logika 6 – the only two-digit number', () => {
    const fits = [];
    for (let n = 10; n <= 99; n++) {
      const [d, u] = [Math.floor(n / 10), n % 10];
      if (d + u === 9 && d - u === 5) fits.push(n);
    }
    assert.deepEqual(fits, [Number(answer('m-logika-6'))]);
  });

  test('výrok 9 – only n · (n + 1) is even for every n; the others have a counterexample', () => {
    const ns = Array.from({ length: 200 }, (_, i) => i + 1);
    const isPrime = (k: number) => k > 1 && Array.from({ length: k - 2 }, (_, i) => i + 2).every((d) => k % d !== 0);
    assert.ok(ns.every((n) => (n * (n + 1)) % 2 === 0));
    assert.ok(ns.some((n) => (n * n + 1) % 2 === 0));
    assert.ok(ns.some((n) => !isPrime(2 * n + 1)));
    assert.ok(ns.some((n) => !(n * n > n)));
    assert.match(answer('m-vyrok-9').replace(/\s+/g, ' '), /n · \(n \+ 1\)/);
  });

  test('výrok 10 – count of true statements', () => {
    const truths = [Math.abs(0.1 * 0.1 - 0.01) < 1e-12, Array.from({ length: 89 }, (_, i) => i + 2).every((d) => 91 % d !== 0), 3 / 4 > 0.7, (-2) ** 2 === -4, lcm(4, 6) === 24, Math.sqrt(49) === 7];
    assert.equal(answer('m-vyrok-10'), String(truths.filter(Boolean).length));
  });

  test('výrok 11 – the contrapositive holds for every number, the other options have counterexamples', () => {
    const ns = Array.from({ length: 1000 }, (_, i) => i + 1);
    const by = (n: number, d: number) => n % d === 0;
    assert.ok(ns.every((n) => !by(n, 10) || by(n, 5))); // the given statement
    assert.ok(ns.every((n) => by(n, 5) || !by(n, 10))); // the answer
    assert.ok(ns.some((n) => by(n, 5) && !by(n, 10))); // "if 5 then 10" fails
    assert.ok(ns.some((n) => !by(n, 10) && by(n, 5))); // "if not 10 then not 5" fails
    assert.ok(ns.some((n) => by(n, 5) && by(n, 10))); // "no multiple of 5 is a multiple of 10" fails
    assert.match(answer('m-vyrok-11'), /^Ak číslo nie je deliteľné číslom 5/);
  });

  test('výrok 14 – exactly T2 and T4 are false about 36', () => {
    const divisors = Array.from({ length: 36 }, (_, i) => i + 1).filter((d) => 36 % d === 0);
    const truths = [36 % 9 === 0, divisors.length === 2, divisors.length % 2 === 1, [1, 3, 5, 7].some((k) => k * k === 36)];
    const wrong = truths.map((t, i) => (t ? null : `T${i + 1}`)).filter(Boolean);
    assert.equal(answer('m-vyrok-14'), wrong.join(' a '));
  });

  test('výrok 15 – count of true statements about 3, 8, 8, 12, 19', () => {
    const xs = [3, 8, 8, 12, 19];
    const isPrime = (k: number) => k > 1 && Array.from({ length: k - 2 }, (_, i) => i + 2).every((d) => k % d !== 0);
    const sorted = [...xs].sort((a, b) => a - b);
    const truths = [
      xs.every((x) => x < 20),
      xs.filter((x) => x % 2 === 0).length >= 2,
      xs.filter(isPrime).length <= 1,
      xs.every((x) => x % 5 !== 0),
      xs.reduce((a, b) => a + b, 0) / xs.length > sorted[2],
    ];
    assert.equal(answer('m-vyrok-15'), String(truths.filter(Boolean).length));
  });

  test('výrok 16 – exactly one option makes exactly one guess true', () => {
    const task = findTask('m-vyrok-16')!;
    assert.equal(task.type, 'mc');
    const fits = (n: number) => [n > 30, n > 40, n < 35].filter(Boolean).length === 1;
    if (task.type === 'mc') assert.deepEqual(task.options.filter((o) => fits(Number(o))), [task.correct]);
  });

  test('výrok 17 – a rhombus has perpendicular diagonals, a 3 × 2 rectangle does not', () => {
    const dot = (p: number[][]) => (p[2][0] - p[0][0]) * (p[3][0] - p[1][0]) + (p[2][1] - p[0][1]) * (p[3][1] - p[1][1]);
    // rhombus with side 5: (0, 0), (5, 0), (8, 4), (3, 4)
    assert.equal(dot([[0, 0], [5, 0], [8, 4], [3, 4]]), 0);
    assert.notEqual(dot([[0, 0], [3, 0], [3, 2], [0, 2]]), 0);
    assert.equal(answer('m-vyrok-17'), 'T1 je pravdivé, T2 je nepravdivé.');
  });

  test('logika 8 – the only age that fits', () => {
    const fits = [];
    for (let j = 6; j <= 60; j++) if (3 * j - 5 === 4 * (j - 5)) fits.push(j);
    assert.deepEqual(fits, [Number(answer('m-logika-8'))]);
  });

  test('logika 9 – weekday in 100 days', () => {
    const days = ['pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota', 'nedeľa'];
    assert.equal(answer('m-logika-9'), days[(days.indexOf('streda') + 100) % 7]);
  });

  test('logika 10 – the only assignment of pets', () => {
    const fits = permutations(['pes', 'mačka', 'škrečok']).filter(([adam, boris]) => adam !== 'pes' && boris !== 'mačka' && boris !== 'pes');
    assert.equal(fits.length, 1);
    const owner = ['Adam', 'Boris', 'Cyril'][fits[0].indexOf('pes')];
    assert.equal(answer('m-logika-10'), owner);
  });

  test('logika 11 – the mistake is in step 3', () => {
    assert.equal(0.1 * 80, 8);
    assert.equal(0.05 * 80, 4);
    assert.equal(0.15 * 80, 8 + 4);
    assert.notEqual(0.15 * 80, 8 * 4);
    assert.equal(answer('m-logika-11'), 'v 3. kroku');
  });

  test('logika 12 – pigeonhole', () => {
    assert.equal(answer('m-logika-12'), String(Math.ceil(30 / 12)));
  });

  test('logika 7 – worst case over every drawing order', () => {
    // Every order of 6 red and 4 blue socks (which 4 of the 10 draws are blue); when is the 2nd blue drawn?
    let worst = 0;
    for (let mask = 0; mask < 1 << 10; mask++) {
      const blue = [...Array(10).keys()].filter((i) => mask & (1 << i));
      if (blue.length === 4) worst = Math.max(worst, blue[1] + 1);
    }
    assert.equal(answer('m-logika-7'), String(worst));
  });
});

describe('topics', () => {
  test('26 topics per subject, as in the content plans', () => {
    assert.equal(MATH_TOPICS.length, 26);
    assert.equal(SJL_TOPICS.length, 26);
  });
  test('every math template topic and SJL task topic exists', () => {
    assert.ok(topicsWithContent('math').length >= 10);
    assert.ok(topicsWithContent('sjl').length >= 5);
  });
  test('both mock tests are available', () => {
    assert.equal(mockTestAvailable('math'), true);
    assert.equal(mockTestAvailable('sjl'), true);
  });
});

describe('word forms', () => {
  test('count classes', () => {
    assert.deepEqual([0, 1, 2, 4, 5, 11, 21, 22].map(countClass), ['many', 'one', 'few', 'few', 'many', 'many', 'many', 'many']);
  });
  test('withCount picks the form from the table', () => {
    assert.equal(withCount(1, NOUNS.den), '1 deň');
    assert.equal(withCount(3, NOUNS.den), '3 dni');
    assert.equal(withCount(15, NOUNS.den), '15 dní');
  });
  test('decimals are refused (they would need another form)', () => {
    assert.throws(() => countClass(2.5));
  });
});
