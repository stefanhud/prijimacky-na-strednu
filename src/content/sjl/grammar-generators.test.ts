import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { generateTask } from '../math/template';
import { GRAMMAR_GENERATORS } from './grammar-generators';
import {
  BEZ_SLABIKOTVORNEJ,
  BEZ_SPODOBOVANIA,
  CASTICE,
  CASTICE_VETY,
  CLENNOST_VIET,
  DVE_SLABIKY_JEDNA_SAMOHLASKA,
  JEJ_ICH,
  NESKLONNE_SLOVA,
  NESKLONNE_VETY,
  OBYCAJNE_MNOZNE,
  POMNOZNE_SLOVA,
  POMNOZNE_VETY,
  PRISTAVKY,
  PRISUDZOVACIE_SKLADY,
  SKLONNE_CUDZIE,
  SLABIKOTVORNE,
  SLOVNE_DRUHY_KONTEXT,
  SPODOBOVANIE_VYSLOVNOST,
  TVARY_PODSTATNYCH_MIEN,
} from './grammar-lists';
import { PATTERNS_BY_GENDER } from './word-lists';

const words = (sentence: string) => sentence.replace(/[.,!?;:„“]/g, ' ').split(/\s+/).filter(Boolean);
const VOWEL = 'aáäeéiíoóôuúyý';
/** r, l, ŕ, ĺ not next to a vowel – the core of a syllable (vlk, sr-dce). */
const hasSyllabic = (word: string) => new RegExp(`(^|[^${VOWEL}])[rlŕĺ]([^${VOWEL}]|$)`, 'i').test(word);

describe('grammar lists', () => {
  test('word classes in context: the word occurs once, many words appear as two classes', () => {
    for (const w of SLOVNE_DRUHY_KONTEXT) assert.equal(words(w.sentence).filter((x) => x === w.word).length, 1, w.sentence);
    const twins = new Set(
      SLOVNE_DRUHY_KONTEXT.filter((w) => SLOVNE_DRUHY_KONTEXT.some((x) => x.word.toLowerCase() === w.word.toLowerCase() && x.cls !== w.cls)).map((w) => w.word.toLowerCase()),
    );
    assert.ok(twins.size >= 8, [...twins].join(', '));
  });

  test('noun forms: every pattern has at least 3 forms', () => {
    for (const p of Object.values(PATTERNS_BY_GENDER).flat()) {
      assert.ok(TVARY_PODSTATNYCH_MIEN.filter((f) => f.pattern === p).length >= 3, p);
    }
    assert.equal(new Set(TVARY_PODSTATNYCH_MIEN.map((f) => f.form)).size, TVARY_PODSTATNYCH_MIEN.length);
  });

  test('pomnožné and nesklonné: the word is in the sentence, the trap lists do not overlap', () => {
    for (const s of [...POMNOZNE_VETY, ...NESKLONNE_VETY]) assert.equal(words(s.sentence).filter((x) => x === s.word).length, 1, s.sentence);
    // No second pomnožné noun hidden in a sentence.
    for (const s of POMNOZNE_VETY) {
      for (const other of ['prázdnin', 'raňajk', 'Vianoc', 'narodenin', 'okuliar', 'nohavic', 'nožnic', 'husl', 'dver', 'sán', 'ústa']) {
        if (!s.word.startsWith(other.slice(0, 4))) assert.ok(!s.sentence.includes(other), `${s.sentence}: ${other}`);
      }
    }
    assert.ok(!POMNOZNE_SLOVA.some((w) => OBYCAJNE_MNOZNE.includes(w)));
    assert.ok(!NESKLONNE_SLOVA.some((w) => SKLONNE_CUDZIE.includes(w)));
  });

  test('jej, ich: the pronoun occurs once and there are at least 3 sentences of each kind', () => {
    for (const s of JEJ_ICH) assert.equal(words(s.sentence).filter((x) => x.toLowerCase() === s.word).length, 1, s.sentence);
    for (const word of ['jej', 'ich']) {
      for (const kind of ['osobne', 'privlastnovacie']) assert.ok(JEJ_ICH.filter((s) => s.word === word && s.kind === kind).length >= 3, `${word} ${kind}`);
    }
  });

  test('prisudzovací sklad: its words are in the sentence, wrong answers differ', () => {
    for (const s of PRISUDZOVACIE_SKLADY) {
      for (const w of s.sklad.split(' ')) assert.ok(words(s.sentence).includes(w), `${s.sentence}: ${w}`);
      assert.equal(s.wrong.length, 4);
      // The wrong spans come from the sentence too (an attribute or adverbial added, a word left out).
      for (const w of s.wrong) for (const x of w.split(' ')) assert.ok(words(s.sentence).includes(x), `${s.sentence}: ${w}`);
      assert.ok(!s.wrong.includes(s.sklad), s.sentence);
    }
  });

  test('prístavok: the part stands between commas', () => {
    for (const p of PRISTAVKY.filter((x) => x.kind === 'pristavok')) assert.ok(p.sentence.includes(`, ${p.part},`), p.sentence);
    assert.ok(CLENNOST_VIET.filter((s) => s.jednoclenna).length >= 4);
    assert.ok(CLENNOST_VIET.filter((s) => !s.jednoclenna).length >= 4);
  });

  test('slabikotvorné spoluhlásky: the lists agree with the rule; one such word per sentence', () => {
    for (const w of SLABIKOTVORNE) assert.ok(hasSyllabic(w), w);
    for (const w of BEZ_SLABIKOTVORNEJ) assert.ok(!hasSyllabic(w), w);
    for (const s of DVE_SLABIKY_JEDNA_SAMOHLASKA) {
      assert.deepEqual(words(s.sentence).filter(hasSyllabic), [s.word], s.sentence);
      assert.equal([...s.word].filter((ch) => VOWEL.includes(ch)).length, 1, s.word);
      assert.equal(s.split.replace('-', ''), s.word);
    }
  });

  test('spodobovanie: the pronunciation differs; particles fit every sentence', () => {
    for (const w of SPODOBOVANIE_VYSLOVNOST) assert.notEqual(w.heard, w.word);
    assert.ok(!BEZ_SPODOBOVANIA.some((w) => SPODOBOVANIE_VYSLOVNOST.some((x) => x.word === w)));
    for (const s of CASTICE_VETY) assert.equal(s.split('___').length, 2, s);
    assert.ok(!CASTICE.istota.some((c) => CASTICE.pochybnost.includes(c)));
  });
});

describe('grammar generators', () => {
  test('„iným slovným druhom“: exactly one option differs from the other three', () => {
    const g = GRAMMAR_GENERATORS.find((x) => x.id === 'sjl-slovne-druhy-kontext')!;
    for (let seed = 1; seed <= 300; seed++) {
      const t = generateTask(g, 'mc', seed);
      if (t.type !== 'mc' || !t.prompt.includes('iným slovným druhom')) continue;
      const cls = t.options.map((o) => SLOVNE_DRUHY_KONTEXT.find((w) => `„${w.word}“ – ${w.sentence}` === o)!.cls);
      const odd = cls[t.options.indexOf(t.correct)];
      assert.equal(cls.filter((c) => c === odd).length, 1, t.id);
      assert.equal(new Set(cls.filter((c) => c !== odd)).size, 1, t.id);
    }
  });

  test('„rovnakým slovným druhom“ and „rovnakého vzoru“: only the right option matches', () => {
    const druhy = GRAMMAR_GENERATORS.find((x) => x.id === 'sjl-slovne-druhy-kontext')!;
    const vzory = GRAMMAR_GENERATORS.find((x) => x.id === 'sjl-vzory-tvary')!;
    for (let seed = 1; seed <= 300; seed++) {
      const t = generateTask(druhy, 'mc', seed);
      if (t.type === 'mc' && t.prompt.includes('rovnakým slovným druhom')) {
        const target = SLOVNE_DRUHY_KONTEXT.find((w) => t.prompt.endsWith(w.sentence) && t.prompt.includes(`„${w.word}“ vo vete`))!;
        for (const o of t.options) {
          const w = SLOVNE_DRUHY_KONTEXT.find((x) => `„${x.word}“ – ${x.sentence}` === o)!;
          assert.equal(w.cls === target.cls, o === t.correct, `${t.id}: ${o}`);
        }
      }
      const v = generateTask(vzory, 'mc', seed);
      if (v.type === 'mc' && v.prompt.includes('obe podstatné mená')) {
        for (const o of v.options) {
          const [a, b] = o.split(', ').map((f) => TVARY_PODSTATNYCH_MIEN.find((x) => x.form === f)!);
          assert.equal(a.pattern === b.pattern, o === v.correct, `${v.id}: ${o}`);
        }
      }
    }
  });
});
