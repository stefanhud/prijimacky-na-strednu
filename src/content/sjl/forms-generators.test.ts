import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { checkAnswer } from '../../engine/check';
import { generateTask } from '../math/template';
import { correctText, FORM_GENERATORS, gaps } from './forms-generators';
import { NEURCITKY, PRAVOPIS_VETY, TVARY, VYKANIE } from './forms-lists';

describe('form lists', () => {
  test('the sentences are Slovak: no Czech forms such as bylo, byl, byli', () => {
    for (const x of PRAVOPIS_VETY) assert.doesNotMatch(x.text.replace(/\[(\p{L})\]|\{(\p{L})\}/gu, '$1$2'), /\bby(l|la|lo|li)\b|[řůě]/iu, x.text);
  });

  test('sentences with gaps: one reason per gap, at least 3 gaps, enough sentences per topic', () => {
    for (const s of PRAVOPIS_VETY) {
      const g = gaps(s);
      assert.ok(g.length >= 3, s.text);
      assert.equal(s.why.length, g.length, s.text);
      assert.doesNotMatch(correctText(s), /[[\]{}_]/, s.text);
      // Two gaps next to each other („__strice“) look like one blank – every gap stands alone.
      assert.doesNotMatch(s.text, /[\]}][[{]/, s.text);
      if (s.topic === 'velke-pismena') assert.ok(g.some((x) => x.kind === 'case'), s.text);
      else assert.ok(g.filter((x) => x.kind === 'iy').length >= 3, s.text);
    }
    for (const topic of ['vybrane-slova', 'koncovky', 'velke-pismena']) {
      assert.ok(PRAVOPIS_VETY.filter((s) => s.topic === topic).length >= 5, topic);
    }
  });

  test('vykanie: every sentence has wrong versions that differ from it', () => {
    assert.equal(new Set(VYKANIE.map((v) => v.correct)).size, VYKANIE.length);
    for (const v of VYKANIE) {
      assert.ok(v.wrong.length >= 1, v.correct);
      for (const w of v.wrong) assert.notEqual(w, v.correct);
    }
  });

  test('forms: one gap, never at the start, the answer is not among the wrong forms', () => {
    for (const t of TVARY) {
      assert.equal(t.sentence.split('___').length, 2, t.sentence);
      assert.ok(!t.sentence.startsWith('___'), t.sentence);
      assert.ok(t.wrong.length >= 3, t.sentence);
      assert.equal(new Set(t.wrong).size, t.wrong.length, t.sentence);
      for (const w of [t.answer, ...(t.accepted ?? [])]) assert.ok(!t.wrong.includes(w), `${t.sentence}: ${w}`);
    }
    for (const topic of new Set(TVARY.map((t) => t.topic))) assert.ok(TVARY.filter((t) => t.topic === topic).length >= 5, topic);
  });

  test('infinitives: the wrong one differs', () => {
    for (const n of NEURCITKY) assert.notEqual(n.wrong, n.infinitive, n.form);
    assert.equal(new Set(NEURCITKY.map((n) => n.form)).size, NEURCITKY.length);
  });
});

describe('form generators', () => {
  for (const g of FORM_GENERATORS) {
    test(`${g.id}: valid tasks, the shown answer is accepted`, () => {
      for (const type of g.types ?? (['mc', 'open'] as const)) {
        for (let seed = 1; seed <= 150; seed++) {
          const t = generateTask(g, type, seed);
          assert.ok(t.explanation.length > 20, t.id);
          if (t.type === 'mc') {
            assert.equal(t.options.length, 4, t.id);
            assert.equal(new Set(t.options).size, 4, t.id);
            assert.ok(t.options.includes(t.correct), t.id);
          } else {
            assert.ok(checkAnswer(t, t.correct).correct, t.id);
            if (t.wordList === 'any') assert.ok(checkAnswer(t, t.correct.split(', ').reverse().join(' – ')).correct, t.id);
          }
        }
      }
    });
  }

  test('a sentence with gaps: the wrong sentence differs from the right one in exactly one letter', () => {
    const g = FORM_GENERATORS.find((x) => x.id === 'sjl-pravopis-vety-vybrane')!;
    for (let seed = 1; seed <= 300; seed++) {
      const t = generateTask(g, 'mc', seed);
      if (t.prompt !== 'V ktorej vete je pravopisná chyba?') continue;
      const right = PRAVOPIS_VETY.map(correctText).find((c) => c.length === t.correct.length && [...c].filter((ch, i) => ch !== t.correct[i]).length === 1);
      assert.ok(right, t.correct);
    }
  });

  test('capital letters count where they are the point', () => {
    const g = FORM_GENERATORS.find((x) => x.id === 'sjl-tvary-nazvy')!;
    for (let seed = 1; seed <= 100; seed++) {
      const t = generateTask(g, 'open', seed);
      if (t.correct.startsWith('z') || t.correct.startsWith('do') || t.correct.startsWith('v ')) {
        assert.equal(checkAnswer(t, t.correct.toLocaleLowerCase('sk')).correct, false, t.id);
      }
    }
  });
});
