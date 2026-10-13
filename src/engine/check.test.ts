import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { OpenTask } from '../content/types';
import { checkAnswer, normalizeText, parseNumber } from './check';

const open = (patch: Partial<OpenTask>): OpenTask => ({
  id: 't',
  subject: 'math',
  area: 'cisla',
  topic: 'percenta',
  type: 'open',
  answerKind: 'number',
  difficulty: 1,
  prompt: '',
  correct: '',
  explanation: '',
  reviewStatus: 'draft',
  ...patch,
});

describe('parseNumber', () => {
  const cases: [string, number | null][] = [
    ['69,30', 69.3],
    ['69.3', 69.3],
    ['69,30 €', 69.3],
    ['69,30€', 69.3],
    ['  4,8 m ', 4.8],
    ['4,8 m2', 4.8],
    ['45 000 cm3', 45000],
    ['4 500 l', 4500],
    ['−3', -3],
    ['-3', -3],
    ['– 3', -3],
    ['x = −3', -3],
    ['x=9', 9],
    ['15 dní', 15],
    ['15.', 15],
    ['27/2', 13.5],
    ['1.000,5', null],
    ['', null],
    ['neviem', null],
  ];
  for (const [input, expected] of cases) {
    test(JSON.stringify(input), () => assert.equal(parseNumber(input), expected));
  }
});

describe('checkAnswer – numbers', () => {
  const task = open({ correct: '69,30 €', unit: '€' });
  test('accepts comma, dot, units, spaces and trailing zeros', () => {
    for (const a of ['69,30', '69,3', '69.3', '69,30 €', ' 69.30€ ']) assert.ok(checkAnswer(task, a).correct, a);
  });
  test('rejects other values and empty input', () => {
    for (const a of ['69,31', '71,40', '6930', '', '   ']) assert.ok(!checkAnswer(task, a).correct, a);
  });
  test('negative answers', () => {
    const t = open({ correct: '−4' });
    assert.ok(checkAnswer(t, '-4').correct);
    assert.ok(checkAnswer(t, '−4').correct);
    assert.ok(!checkAnswer(t, '4').correct);
  });
  test('non-number input gets a note', () => {
    assert.equal(checkAnswer(task, 'neviem').note, 'Odpoveď má byť číslo.');
  });
});

describe('checkAnswer – fractions', () => {
  const task = open({ answerKind: 'fraction', correct: '3/8' });
  test('accepts the reduced fraction', () => {
    for (const a of ['3/8', ' 3 / 8 ']) assert.ok(checkAnswer(task, a).correct, a);
  });
  test('an equal but unreduced fraction is wrong, with a hint', () => {
    const r = checkAnswer(task, '6/16');
    assert.equal(r.correct, false);
    assert.match(r.note ?? '', /základnom tvare/);
  });
  test('a decimal is wrong, with a hint that it should be a fraction', () => {
    const r = checkAnswer(task, '0,375');
    assert.equal(r.correct, false);
    assert.match(r.note ?? '', /Hodnota sedí/);
  });
  test('a different fraction is wrong', () => assert.ok(!checkAnswer(task, '3/5').correct));
});

describe('checkAnswer – text', () => {
  const task = open({ answerKind: 'text', correct: 'spalo', acceptedAnswers: ['mesto spalo'] });
  test('accepts the answer and accepted variants, ignoring case, quotes and final punctuation', () => {
    for (const a of ['spalo', 'Spalo', ' spalo. ', '„spalo“', 'mesto spalo', 'Mesto  spalo.']) {
      assert.ok(checkAnswer(task, a).correct, a);
    }
  });
  test('diacritics matter', () => assert.ok(!checkAnswer(task, 'spálo').correct));
  test('other words are wrong', () => assert.ok(!checkAnswer(task, 'vystúpila').correct));
  test('case-sensitive tasks', () => {
    const t = open({ answerKind: 'text', correct: 'Vysoké Tatry', caseSensitive: true });
    assert.ok(checkAnswer(t, 'Vysoké Tatry').correct);
    assert.ok(!checkAnswer(t, 'vysoké Tatry').correct);
  });
  test('normalizeText', () => assert.equal(normalizeText('  „Zatvorená“! '), 'zatvorená'));
  test('accents typed as a letter + combining mark, and invisible characters, still match', () => {
    const t = open({ answerKind: 'text', correct: 'videli, pískanie, svišťa', wordList: 'any' });
    for (const a of ['videli pískanie svišťa', 'videli pískanie svišťa'.normalize('NFD'), 'videli\u200b pískanie svišťa', 'svišťa, videli, pískanie']) {
      assert.ok(checkAnswer(t, a).correct, JSON.stringify(a));
    }
    assert.ok(!checkAnswer(t, 'videli piskanie svišťa').correct, 'a missing accent is still a mistake');
  });
});
