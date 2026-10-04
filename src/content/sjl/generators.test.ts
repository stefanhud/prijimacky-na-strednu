/**
 * SJL generators: the word lists are checked for consistency, and every generated task is checked
 * against the list it came from (the generator may only combine, never invent).
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { checkAnswer } from '../../engine/check';
import { generateTask } from '../math/template';
import type { Task, TaskType } from '../types';
import { bareSentence, commaMistakes, doubleCommaMistakes, iy, phrase, renderCommas, SJL_GENERATORS, wordBeforeComma } from './generators';
import {
  CIARKY,
  CISLOVKY,
  COMMA_RULES,
  DRUHY_VIET,
  FRAZEOLOGIZMY,
  INTENTS,
  KONCOVKY,
  LAYER_CONFUSIONS,
  LAYERS,
  NUMERAL_CONFUSIONS,
  NUMERAL_KINDS,
  PRONOUN_CONFUSIONS,
  PRONOUN_KINDS,
  SLOVESA,
  SLOVNA_ZASOBA,
  ZAMENA,
  ODVODENE_SLOVA,
  SKRATKY,
  SPODOBOVANIE,
  VETY,
  VLASTNE_MENA,
  VYBRANE_SLOVA,
  VYZNAM_SLOV,
  WORD_CLASS_NAMES,
  ZLOZENE_SLOVA,
  type MarkedWord,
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

/** Words of a sentence without punctuation and quotes. */
const tokens = (sentence: string) => sentence.replace(/[.,!?:„“"]/g, '').split(' ').filter(Boolean);
const optionsOf = (task: Task) => (task.type === 'mc' ? task.options : []);

describe('word lists: interpunkcia, frazeologizmy, slovná zásoba, slovesá, zámená, číslovky, druhy viet', () => {
  test('comma sentences: one rule per comma and per ^, at least one place to make a mistake, ^ never next to a comma', () => {
    for (const s of CIARKY) {
      assert.equal((s.text.match(/,/g) ?? []).length, s.commas.length, s.text);
      assert.equal((s.text.match(/\^/g) ?? []).length, s.traps?.length ?? 0, s.text);
      assert.ok(s.commas.length + (s.traps?.length ?? 0) >= 1, s.text);
      assert.doesNotMatch(s.text, /,\^|\^,|\^\^/, s.text);
      assert.doesNotMatch(s.text, /\d,\d/, `${s.text}: decimal comma`);
    }
    assert.equal(new Set(CIARKY.map((s) => s.text)).size, CIARKY.length, 'duplicates');
  });
  test('comma sentences: the word before a single comma occurs only once, so "after which word" has one answer', () => {
    for (const s of CIARKY.filter((x) => x.commas.length === 1)) {
      const word = wordBeforeComma(s);
      assert.equal(tokens(bareSentence(s)).filter((w) => w === word).length, 1, s.text);
    }
  });
  test('phrases: one gap word, meanings follow the kind, groups have at least two members', () => {
    for (const p of FRAZEOLOGIZMY) {
      assert.equal((p.text.match(/\[[^\]]+\]/g) ?? []).length, 1, p.text);
      if (p.kind === 'príslovie') {
        assert.match(phrase.text(p), /^\p{Lu}.*\.$/u, p.text);
        assert.match(p.meaning, /\.$/, p.meaning);
      } else {
        assert.doesNotMatch(p.meaning, /\.$/, p.meaning);
        assert.match(phrase.text(p), /^\p{Ll}/u, p.text);
      }
    }
    const groups = FRAZEOLOGIZMY.map((p) => p.group).filter(Boolean);
    for (const g of groups) assert.ok(groups.filter((x) => x === g).length >= 2, `group ${g} has one member`);
    for (const key of ['text', 'meaning'] as const) {
      assert.equal(new Set(FRAZEOLOGIZMY.map((p) => p[key])).size, FRAZEOLOGIZMY.length, `duplicate ${key}`);
    }
  });
  test('word layers: confusions never include the layer itself, replaceable words have a neutral word', () => {
    for (const [layer, others] of Object.entries(LAYER_CONFUSIONS)) {
      assert.ok(others.length >= 3 && !others.includes(layer as never), layer);
    }
    for (const w of SLOVNA_ZASOBA) {
      if (LAYERS[w.layer].replaceWith) assert.ok(w.neutral?.length, w.word);
      else assert.ok(!w.neutral, w.word);
    }
    assert.equal(new Set(SLOVNA_ZASOBA.map((w) => w.word)).size, SLOVNA_ZASOBA.length);
  });
  test('verb forms: the form is in the sentence, tense only for oznamovací spôsob, rozkazovací only 2. sg., 1. and 2. pl.', () => {
    for (const v of SLOVESA) {
      assert.ok(v.sentence.includes(v.form), v.sentence);
      assert.equal(v.mood === 'ozn', !!v.tense, v.sentence);
      if (v.mood === 'rozk') assert.ok(`${v.person}${v.number}` !== '1j' && v.person !== 3, v.sentence);
      if (v.mood === 'podm') assert.match(v.form, /\bby\b/, v.sentence);
      else assert.doesNotMatch(v.sentence, /\b(by|keby|aby)\b/i, v.sentence);
    }
  });
  test('pronouns and numerals: the word occurs exactly once in its sentence; confusions never include the kind itself', () => {
    const check = (list: MarkedWord<string>[]) => {
      for (const m of list) assert.equal(tokens(m.sentence).filter((w) => w === m.word).length, 1, m.sentence);
    };
    check(ZAMENA);
    check(CISLOVKY);
    for (const [kind, others] of [...Object.entries(PRONOUN_CONFUSIONS), ...Object.entries(NUMERAL_CONFUSIONS)]) {
      assert.ok(others.length >= 3 && !others.includes(kind as never), kind);
    }
    assert.ok(!PRONOUN_CONFUSIONS.osobne.includes('privlastnovacie') && !PRONOUN_CONFUSIONS.privlastnovacie.includes('osobne'));
    assert.ok(!NUMERAL_CONFUSIONS.neurcita.includes('zakladna'));
  });
  test('sentence types: a simple sentence has an intent, a compound one has clauses whose words are in the sentence', () => {
    for (const s of DRUHY_VIET) {
      assert.ok(!!s.intent !== !!s.clauses, s.text);
      if (s.clauses) {
        assert.ok(s.clauses.length >= 2, s.text);
        if (s.link) assert.equal(s.clauses.length, 2, s.text);
        for (const w of s.clauses.flatMap(tokens)) assert.ok(tokens(s.text).includes(w), `${s.text}: ${w}`);
        // every word of the sentence belongs to a clause
        for (const w of tokens(s.text)) assert.ok(s.clauses.flatMap(tokens).includes(w), `${s.text}: ${w} in no clause`);
      }
    }
  });
});

describe('generated SJL tasks: new generators', () => {
  test('interpunkcia: exactly one option is right; wrong ones come only from leaving out a listed comma or adding one at ^', () => {
    const correct = new Set(CIARKY.map((s) => renderCommas(s)));
    const wrong = new Set(CIARKY.flatMap((s) => [...commaMistakes(s).map((m) => m.text), ...doubleCommaMistakes(s)]));
    for (const t of correct) assert.ok(!wrong.has(t), `${t} is both right and wrong`);
    for (const task of allTasks('sjl-interpunkcia')) {
      if (task.type === 'mc' && !task.prompt.startsWith('Prečo')) {
        for (const o of task.options) assert.ok(correct.has(o) || wrong.has(o), `${task.id}: ${o}`);
        const right = task.options.filter((o) => correct.has(o));
        if (/chyba/.test(task.prompt)) {
          assert.equal(right.length, 3, task.id);
          assert.ok(wrong.has(task.correct), task.id);
        } else assert.deepEqual(right, [task.correct], task.id);
      } else if (task.type === 'mc') {
        const s = CIARKY.find((x) => task.prompt.endsWith(renderCommas(x)))!;
        assert.equal(task.correct, COMMA_RULES[s.commas[0]].label, task.id);
      } else {
        const s = CIARKY.find((x) => task.prompt.includes(` ${bareSentence(x)} `))!;
        assert.ok(s, task.id);
        assert.doesNotMatch(task.prompt, /\^/, task.id);
        assert.equal(task.correct, /Koľko/.test(task.prompt) ? String(s.commas.length) : wordBeforeComma(s), task.id);
      }
    }
  });

  test('frazeologizmy: the answer comes from the entry, no wrong option has a similar meaning', () => {
    for (const task of allTasks('sjl-frazeologizmy')) {
      const byText = (t: string) => FRAZEOLOGIZMY.find((p) => phrase.text(p) === t);
      if (/príslovie\?$/.test(task.prompt)) {
        assert.equal(byText(task.correct)?.kind, 'príslovie', task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.equal(byText(o)?.kind, 'frazeologizmus', o);
      } else if (task.prompt.startsWith('Čo znamená')) {
        const p = FRAZEOLOGIZMY.find((x) => task.prompt.includes(`„${phrase.text(x)}“`))!;
        assert.equal(task.correct, p.meaning, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) {
          const other = FRAZEOLOGIZMY.find((x) => x.meaning === o);
          assert.ok(o === p.literal || (other && (!p.group || other.group !== p.group)), `${task.id}: ${o}`);
        }
      } else if (task.prompt.startsWith('Ktorý')) {
        const p = byText(task.correct)!;
        assert.ok(task.prompt.includes(`„${p.meaning}“`), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(!p.group || byText(o)!.group !== p.group, o);
      } else {
        const p = FRAZEOLOGIZMY.find((x) => task.prompt.includes(`„${phrase.gap(x)}“`))!;
        assert.equal(task.correct, phrase.word(p), task.id);
      }
    }
  });

  test('slovná zásoba: the answer matches the list, wrong options only from layers that cannot also be right', () => {
    const layerOf = (word: string) => SLOVNA_ZASOBA.find((w) => w.word === word)!.layer;
    const labelLayer = (label: string) => (Object.keys(LAYERS) as (keyof typeof LAYERS)[]).find((l) => LAYERS[l].label === label)!;
    for (const task of allTasks('sjl-slovna-zasoba')) {
      if (task.prompt.startsWith('Do ktorej')) {
        const layer = layerOf(/„(.+)“/.exec(task.prompt)![1]);
        assert.equal(labelLayer(task.correct), layer, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(LAYER_CONFUSIONS[layer].includes(labelLayer(o)), o);
      } else if (task.prompt.includes('nespisovné')) {
        assert.ok(['narecove', 'slangove'].includes(layerOf(task.correct)), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(['neutralne', 'cudzie', 'odborne'].includes(layerOf(o)), o);
      } else if (task.type === 'mc') {
        const layer = layerOf(task.correct);
        assert.ok(task.prompt.includes(LAYERS[layer].adj), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(LAYER_CONFUSIONS[layer].includes(layerOf(o)), o);
      } else {
        const w = SLOVNA_ZASOBA.find((x) => task.prompt.includes(`„${x.word}“`))!;
        assert.deepEqual([task.correct, ...(task.acceptedAnswers ?? [])], w.neutral, task.id);
      }
    }
  });

  test('slovesá: the answer matches the annotation', () => {
    for (const task of allTasks('sjl-slovesa')) {
      if (task.prompt.startsWith('V ktorej vete')) {
        const v = SLOVESA.find((x) => x.sentence === task.correct)!;
        assert.ok(task.prompt.includes({ ozn: 'oznamovacom', rozk: 'rozkazovacom', podm: 'podmieňovacom' }[v.mood]), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.notEqual(SLOVESA.find((x) => x.sentence === o)!.mood, v.mood, o);
        continue;
      }
      const v = SLOVESA.find((x) => task.prompt.includes(`„${x.form}“`) && task.prompt.includes(x.sentence))!;
      assert.ok(v, task.id);
      if (task.prompt.startsWith('Ktoré určenie')) {
        assert.ok(task.correct.startsWith({ ozn: 'oznamovací', rozk: 'rozkazovací', podm: 'podmieňovací' }[v.mood]), task.id);
        if (v.tense) assert.ok(task.correct.includes({ pritomny: 'prítomný', minuly: 'minulý', buduci: 'budúci' }[v.tense]), task.id);
      } else if (task.prompt.startsWith('Urči osobu a číslo')) {
        assert.equal(task.correct, `${v.person}. osoba, ${v.number === 'j' ? 'jednotné' : 'množné'} číslo`, task.id);
      } else if (task.prompt.startsWith('Urči osobu')) {
        assert.equal(task.correct, String(v.person), task.id);
      } else {
        assert.equal(task.correct, v.infinitive, task.id);
      }
    }
  });

  test('zámená a číslovky: the answer matches the annotation, wrong options only from allowed kinds', () => {
    const pronounLabel = (l: string) => (Object.keys(PRONOUN_KINDS) as (keyof typeof PRONOUN_KINDS)[]).find((k) => PRONOUN_KINDS[k].label === l)!;
    const numeralLabel = (l: string) => (Object.keys(NUMERAL_KINDS) as (keyof typeof NUMERAL_KINDS)[]).find((k) => NUMERAL_KINDS[k].label === l)!;
    for (const task of allTasks('sjl-zamena-cislovky')) {
      if (task.prompt.startsWith('Ktoré z týchto slov')) {
        const kind = pronounLabel(/je (.+)\?$/.exec(task.prompt)![1]);
        const kindOf = (w: string) => ZAMENA.find((z) => z.word.toLocaleLowerCase('sk') === w)!.kind;
        assert.equal(kindOf(task.correct), kind, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(PRONOUN_CONFUSIONS[kind].includes(kindOf(o)), o);
        continue;
      }
      const word = /„(.+?)“/.exec(task.prompt)![1];
      if (task.prompt.startsWith('Aké je zámeno')) {
        const z = ZAMENA.find((x) => x.word === word && task.prompt.includes(x.sentence))!;
        assert.equal(pronounLabel(task.correct), z.kind, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(PRONOUN_CONFUSIONS[z.kind].includes(pronounLabel(o)), o);
      } else {
        const c = CISLOVKY.find((x) => x.word === word && task.prompt.includes(x.sentence))!;
        if (task.type === 'open') {
          assert.equal(task.correct, NUMERAL_KINDS[c.kind].short, task.id);
          assert.notEqual(c.kind, 'neurcita', task.id);
        } else {
          assert.equal(numeralLabel(task.correct), c.kind, task.id);
          for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(NUMERAL_CONFUSIONS[c.kind].includes(numeralLabel(o)), o);
        }
      }
    }
  });

  test('druhy viet: the answer matches the annotation', () => {
    const find = (text: string) => DRUHY_VIET.find((s) => s.text === text)!;
    const inPrompt = (prompt: string) => DRUHY_VIET.find((s) => prompt.includes(` ${s.text}`))!;
    for (const task of allTasks('sjl-druhy-viet')) {
      if (task.prompt === 'Ktorá z viet je súvetie?') {
        assert.ok(find(task.correct).clauses, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(find(o).intent, o);
      } else if (task.prompt === 'Ktorá z viet je jednoduchá veta?') {
        assert.ok(find(task.correct).intent, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(find(o).clauses, o);
      } else if (/zámeru/.test(task.prompt)) {
        assert.equal(task.correct, INTENTS[inPrompt(task.prompt).intent!].label, task.id);
      } else if (/Z koľkých/.test(task.prompt)) {
        assert.equal(task.correct, String(inPrompt(task.prompt).clauses!.length), task.id);
      } else {
        assert.equal(task.correct, inPrompt(task.prompt).link, task.id);
      }
    }
  });
});
