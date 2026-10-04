/**
 * SJL generators: the word lists are checked for consistency, and every generated task is checked
 * against the list it came from (the generator may only combine, never invent).
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { checkAnswer } from '../../engine/check';
import { generateTask } from '../math/template';
import type { Task, TaskType } from '../types';
import { iy, SJL_GENERATORS } from './generators';
import {
  KONCOVKY,
  ODVODENE_SLOVA,
  SKRATKY,
  SPODOBOVANIE,
  VETY,
  VLASTNE_MENA,
  VYBRANE_SLOVA,
  VYZNAM_SLOV,
  WORD_CLASS_NAMES,
  ZLOZENE_SLOVA,
} from './word-lists';

const SEEDS = Array.from({ length: 400 }, (_, i) => i * 7919 + 3);
const TYPES: TaskType[] = ['open', 'mc'];
const byId = (id: string) => SJL_GENERATORS.find((g) => g.id === id)!;
const allTasks = (id: string): Task[] => TYPES.flatMap((type) => SEEDS.map((seed) => generateTask(byId(id), type, seed)));

describe('word lists', () => {
  test('every i/y sentence has exactly one marked letter i, í, y or ý', () => {
    for (const s of [...VYBRANE_SLOVA, ...KONCOVKY]) {
      assert.equal((s.text.match(/\[[iíyý]\]/g) ?? []).length, 1, s.text);
      assert.equal((s.text.match(/[[\]]/g) ?? []).length, 2, s.text);
      assert.ok(s.why.length > 10, s.text);
    }
  });
  test('no duplicates', () => {
    const unique = (xs: string[], what: string) => assert.equal(new Set(xs).size, xs.length, what);
    unique([...VYBRANE_SLOVA, ...KONCOVKY].map((s) => s.text), 'i/y sentences');
    unique(SPODOBOVANIE.map((p) => p.correct), 'spodobovanie');
    unique(VLASTNE_MENA.map((n) => n.name), 'names');
    unique(VYZNAM_SLOV.map((e) => e.word), 'meaning entries');
    unique([...ZLOZENE_SLOVA.map((w) => w.word), ...ODVODENE_SLOVA.map((w) => w.word)], 'word formation');
    unique(SKRATKY.map((a) => a.abbr), 'abbreviations');
  });
  test('spelling pairs differ and the wrong spelling is not another correct word in the list', () => {
    const correct = new Set(SPODOBOVANIE.map((p) => p.correct));
    for (const p of SPODOBOVANIE) {
      assert.notEqual(p.correct, p.wrong);
      assert.ok(!correct.has(p.wrong), p.wrong);
    }
  });
  test('a word is never its own synonym or antonym, and synonyms and antonyms do not overlap', () => {
    for (const e of VYZNAM_SLOV) {
      assert.ok(!e.synonyms.includes(e.word) && !e.antonyms.includes(e.word), e.word);
      assert.ok(!e.synonyms.some((s) => e.antonyms.includes(s)), e.word);
      if (e.openAntonyms) assert.ok(e.antonyms.length > 0, e.word);
    }
  });
  test('annotated sentences: the words appear in the text in order, podmet and prísudok are words of the sentence', () => {
    for (const s of VETY) {
      const tokens = s.text.replace(/[.,!?]/g, '').split(' ');
      assert.deepEqual(tokens, s.words.map(([w]) => w), s.text);
      if (s.prisudok) {
        assert.ok(s.words.some(([w, c]) => w === s.prisudok && c === 'slov'), `${s.text}: prísudok`);
        if (s.podmet) assert.ok(s.words.some(([w, c]) => w === s.podmet && (c === 'pm' || c === 'zam')), `${s.text}: podmet`);
        else assert.ok(s.podmetHint, `${s.text}: unexpressed subject needs a hint`);
      }
    }
  });
});

describe('generated SJL tasks', () => {
  for (const g of SJL_GENERATORS) {
    test(`${g.id}: well-formed`, () => {
      assert.ok(g.variants.length >= 3 && g.variants.length <= 6, g.id);
      for (const task of allTasks(g.id)) {
        assert.equal(task.subject, 'sjl');
        for (const text of [task.prompt, task.correct, task.explanation, task.commonMistake ?? '']) {
          assert.doesNotMatch(text, /\{|\}|\[|\]|undefined|NaN/, `${task.id}: "${text}"`);
        }
        if (task.type === 'mc') {
          assert.equal(new Set(task.options).size, 4, `${task.id}: ${task.options.join(' | ')}`);
          assert.equal(task.options.filter((o) => o === task.correct).length, 1, task.id);
        } else {
          assert.ok(checkAnswer(task, task.correct).correct, `${task.id}: own answer rejected`);
          for (const a of task.acceptedAnswers ?? []) assert.ok(checkAnswer(task, a).correct, `${task.id}: ${a}`);
        }
      }
    });
  }

  test('i/y: the letter is the one from the list; the wrong sentence differs only by i↔y at the marked place', () => {
    const lists = [...VYBRANE_SLOVA, ...KONCOVKY];
    const correctTexts = new Set(lists.map(iy.correct));
    for (const id of ['sjl-vybrane-slova', 'sjl-koncovky']) {
      for (const task of allTasks(id)) {
        if (task.type === 'mc' && task.options.every((o) => o.length > 2)) {
          // "find the mistake": three options are list sentences, one is a list sentence with i↔y swapped
          const source = lists.find((s) => iy.misspelled(s) === task.correct);
          assert.ok(source, `${task.id}: ${task.correct}`);
          assert.ok(!correctTexts.has(task.correct), task.id);
          for (const o of task.options.filter((o) => o !== task.correct)) assert.ok(correctTexts.has(o), `${task.id}: ${o}`);
        } else {
          const gap = /(?:ý: |miesto\? )(.+)$/.exec(task.prompt)![1];
          const source = lists.find((s) => iy.gap(s) === gap);
          assert.ok(source, `${task.id}: ${gap}`);
          assert.equal(task.correct, iy.letter(source));
        }
      }
    }
  });

  test('spodobovanie: the wrong word is a listed wrong spelling, the others are listed correct words', () => {
    for (const task of allTasks('sjl-spodobovanie')) {
      if (task.type === 'mc') {
        assert.ok(SPODOBOVANIE.some((p) => p.wrong === task.correct), task.id);
        for (const o of task.options.filter((o) => o !== task.correct)) assert.ok(SPODOBOVANIE.some((p) => p.correct === o), o);
      } else {
        const wrong = /„(.+)“/.exec(task.prompt)![1];
        assert.equal(SPODOBOVANIE.find((p) => p.wrong === wrong)?.correct, task.correct, task.id);
      }
    }
  });

  test('veľké písmená: exactly one option is (or is not) a correctly written name', () => {
    const names = new Set(VLASTNE_MENA.map((n) => n.name));
    for (const task of allTasks('sjl-velke-pismena')) {
      if (task.type === 'mc') {
        const correctOnes = task.options.filter((o) => names.has(o));
        if (/správne/.test(task.prompt)) assert.deepEqual(correctOnes, [task.correct], task.id);
        else assert.equal(correctOnes.length, 3, task.id);
        for (const o of task.options) {
          assert.ok(VLASTNE_MENA.some((n) => n.name.toLocaleLowerCase('sk') === o.toLocaleLowerCase('sk')), `${task.id}: ${o}`);
        }
      } else {
        assert.ok(names.has(task.correct), task.id);
        assert.ok(!checkAnswer(task, task.correct.toLocaleLowerCase('sk')).correct || task.correct === task.correct.toLocaleLowerCase('sk'), task.id);
      }
    }
  });

  test('synonymá a antonymá: the answer comes from the entry, no wrong option is a synonym or antonym of the word', () => {
    for (const task of allTasks('sjl-synonyma')) {
      const word = /„(.+)“/.exec(task.prompt)![1];
      const e = VYZNAM_SLOV.find((x) => x.word === word)!;
      const antonymTask = /opačný/.test(task.prompt);
      const answers = antonymTask ? e.antonyms : e.synonyms;
      assert.ok(answers.includes(task.correct), task.id);
      if (task.type === 'mc') {
        for (const o of task.options.filter((o) => o !== task.correct)) assert.ok(!answers.includes(o), `${task.id}: ${o}`);
      }
    }
  });

  test('slovné druhy: the answer matches the annotation', () => {
    for (const task of allTasks('sjl-slovne-druhy')) {
      const sentence = VETY.find((s) => task.prompt.includes(s.text))!;
      assert.ok(sentence, task.id);
      if (/Ktoré slovo vo vete je/.test(task.prompt)) {
        const cls = Object.entries(WORD_CLASS_NAMES).find(([, n]) => task.prompt.includes(`je ${n}?`))![0];
        assert.deepEqual(sentence.words.filter(([, c]) => c === cls).map(([w]) => w), [task.correct], task.id);
      } else {
        const word = /„(.+?)“/.exec(task.prompt)![1];
        const cls = sentence.words.find(([w]) => w === word)![1]!;
        assert.equal(task.correct, WORD_CLASS_NAMES[cls], task.id);
      }
    }
  });

  test('vetné členy: the answer matches the annotation', () => {
    for (const task of allTasks('sjl-vetne-cleny')) {
      const sentence = VETY.find((s) => task.prompt.includes(s.text))!;
      assert.ok(sentence?.prisudok, task.id);
      if (/podmet/.test(task.prompt)) assert.equal(task.correct, sentence.podmet ?? 'Podmet je nevyjadrený.', task.id);
      else assert.equal(task.correct, sentence.prisudok, task.id);
    }
  });
});
