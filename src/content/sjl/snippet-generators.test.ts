import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { BAJKY, GENRES, ROZPRAVAC_UKAZKY, SLOVA_VO_VETE, UKAZKY_ZANROV, type GenreKey } from './snippet-lists';
import { FRAZEOLOGIZMY } from './word-lists';

const proverbs = FRAZEOLOGIZMY.filter((p) => p.kind === 'príslovie').map((p) => p.text.replace(/[[\]]/g, ''));
const words = (sentence: string) => sentence.replace(/[.,!?;:„“]/g, ' ').split(/\s+/).filter(Boolean);

describe('snippet lists', () => {
  test('genre snippets: at least two per genre, a snippet never names its own genre', () => {
    for (const g of Object.keys(GENRES) as GenreKey[]) {
      assert.ok(UKAZKY_ZANROV.filter((u) => u.genre === g).length >= 2, g);
    }
    for (const u of UKAZKY_ZANROV) {
      const names = [GENRES[u.genre].name, ...(GENRES[u.genre].also ?? [])];
      for (const n of names) assert.ok(!new RegExp(`(^|[^\\p{L}])${n.toLowerCase()}`, 'u').test(u.text.toLowerCase()), `${u.genre}: ${u.text}`);
    }
    // Every group has at least 4 genres, so wrong options come from the confusable ones.
    const groups = new Set(Object.values(GENRES).map((g) => g.group));
    for (const group of groups) assert.ok(Object.values(GENRES).filter((g) => g.group === group).length >= 4, group);
  });

  test('fables: the proverb and the ones that also fit are in the proverb list', () => {
    for (const b of BAJKY) {
      assert.ok(proverbs.includes(b.proverb), b.proverb);
      for (const p of b.alsoFits ?? []) assert.ok(proverbs.includes(p), p);
      assert.ok(!b.text.includes(b.proverb), b.proverb);
    }
  });

  test('narrator: the clue and the other parts are taken from the text', () => {
    for (const u of ROZPRAVAC_UKAZKY) {
      for (const part of [u.clue, ...u.others]) assert.ok(u.text.includes(part), `${u.text}: ${part}`);
      assert.equal(u.others.length, 3);
    }
    assert.ok(ROZPRAVAC_UKAZKY.filter((u) => u.form === 'ich').length >= 3);
    // At least two er-form snippets with a 1st-person sentence in direct speech (the trap).
    assert.ok(ROZPRAVAC_UKAZKY.filter((u) => u.form === 'er' && /„[^“]*\b(som|mňa|Ja)\b/.test(u.text)).length >= 2);
  });

  test('words in a sentence: the word is there once; synonyms have a replacement and three wrong words', () => {
    for (const w of SLOVA_VO_VETE) {
      assert.equal(words(w.sentence).filter((x) => x === w.answer).length, 1, w.sentence);
      if (w.kind === 'synonymum') {
        assert.ok(w.replace, w.sentence);
        assert.equal(w.wrong?.length, 3, w.sentence);
        assert.ok(!w.wrong!.includes(w.replace!), w.sentence);
      }
    }
    for (const kind of ['synonymum', 'antonymum', 'vyznam']) assert.ok(SLOVA_VO_VETE.filter((w) => w.kind === kind).length >= 5, kind);
  });
});
