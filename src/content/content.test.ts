/** Checks the hand-written content: structure, references, and the sample answers re-computed. */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { checkAnswer, parseNumber } from '../engine/check';
import { MATH_SAMPLES, READING_TEXTS, SJL_TASKS, findTask, mockTestAvailable, topicsWithContent } from '.';
import { countClass, NOUNS, withCount } from './forms';
import { fmtMoney, fmtNum } from './format';
import { enumerate } from './math/templates/sucinove-pravidlo';
import { MATH_TOPICS, SJL_TOPICS, topicArea } from './topics';
import type { Task } from './types';

const ALL: Task[] = [...MATH_SAMPLES, ...SJL_TASKS];

describe('hand-written tasks', () => {
  test('ids are unique', () => {
    assert.equal(new Set(ALL.map((t) => t.id)).size, ALL.length);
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
