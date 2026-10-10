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
  LAYER_WORD_CONFUSIONS,
  LAYERS,
  NUMERAL_CONFUSIONS,
  NUMERAL_KINDS,
  PRONOUN_CONFUSIONS,
  PRONOUN_KINDS,
  ADJ_KINDS,
  ADVERBIALS,
  ATTRIBUTES,
  CASES,
  GENDERS,
  PATTERNS_BY_GENDER,
  PODSTATNE_MENA,
  PRIDAVNE_MENA,
  SENTENCE_PARTS,
  SLOVESA,
  SLOVNA_ZASOBA,
  STUPNOVANIE,
  VETNE_CLENY,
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
import { lastWord } from './literature-generators';
import {
  DEVICES,
  FAKTY_NAZORY,
  FORM_REASONS,
  KIND_REASONS,
  LITERARY_KINDS,
  METHODS,
  PROSTRIEDKY,
  RHYMES,
  STROFY,
  STYLES,
  UKAZKY_DRUHOV,
  UKAZKY_POSTUPOV,
  UKAZKY_STYLOV,
  ZANRE,
} from './literature-lists';

const SEEDS = Array.from({ length: 400 }, (_, i) => i * 7919 + 3);
const TYPES: TaskType[] = ['open', 'mc'];
const byId = (id: string) => SJL_GENERATORS.find((g) => g.id === id)!;
const allTasks = (id: string): Task[] => (byId(id).types ?? TYPES).flatMap((type) => SEEDS.map((seed) => generateTask(byId(id), type, seed)));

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
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(LAYER_WORD_CONFUSIONS[layer].includes(layerOf(o)), o);
        // Slang and dialect words are often borrowed too (fotr, krumple), so never „not cudzie“.
        if (layer === 'cudzie') for (const o of optionsOf(task)) assert.ok(!['slangove', 'narecove'].includes(layerOf(o)), `${task.id}: ${o}`);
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
        assert.deepEqual(task.type === 'open' ? (task.acceptedAnswers ?? []) : [], v.alsoInfinitive ?? [], task.id);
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

const lc = (x: string) => x.toLocaleLowerCase('sk');
const once = (haystack: string, needle: string) => haystack.split(needle).length - 1 === 1;
const stripDiacritics = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

describe('word lists: podstatné a prídavné mená, vetné členy', () => {
  test('nouns: the word occurs once, the pattern belongs to the gender, the case question ends with the word', () => {
    for (const n of PODSTATNE_MENA) {
      assert.equal(tokens(n.sentence).filter((w) => w === n.word).length, 1, n.sentence);
      const group = n.gender === 'z' || n.gender === 's' ? n.gender : 'm';
      assert.ok(PATTERNS_BY_GENDER[group].includes(n.pattern), n.sentence);
      assert.ok(lc(n.ask).endsWith(lc(n.word)), n.ask);
    }
  });
  test('adjectives: degree only for akostné, 2nd and 3rd degree follow cudzí, possessives follow otcov, matkin or páví (druhové)', () => {
    for (const a of PRIDAVNE_MENA) {
      assert.equal(tokens(a.sentence).filter((w) => w === a.word).length, 1, a.sentence);
      assert.equal(a.kind === 'akostne', !!a.degree, a.sentence);
      if (a.degree && a.degree > 1) assert.equal(a.pattern, 'cudzí', a.sentence);
      if (a.degree === 3) assert.ok(lc(a.word).startsWith('naj'), a.sentence);
      assert.equal(a.kind === 'privlastnovacie', ['otcov', 'matkin', 'páví'].includes(a.pattern), a.sentence);
    }
    for (const c of STUPNOVANIE) {
      assert.equal(c.superlative, `naj${c.comparative}`, c.base);
      assert.ok(![c.base, c.comparative, c.superlative].includes(c.wrong), c.base);
    }
  });
  test('sentence parts: the part occurs once, kinds only where they belong, the question ends with the part', () => {
    for (const p of VETNE_CLENY) {
      assert.ok(once(p.sentence, p.part), `${p.sentence}: ${p.part}`);
      assert.equal(p.member === 'pu', !!p.adverbial, p.part);
      assert.equal(p.member === 'privlastok', !!p.attribute, p.part);
      assert.ok(lc(p.ask).endsWith(lc(p.part)), p.ask);
    }
  });
});

describe('literature lists', () => {
  test('devices: the marked words are in the example, anafora/epifora repeat at the start/end of every verse', () => {
    for (const e of PROSTRIEDKY) {
      assert.ok(!(e.also ?? []).includes(e.device), e.text);
      const verses = e.text.split(' / ').map((v) => lc(v).replace(/[.,!?]+$/, ''));
      if (e.device === 'anafora') for (const v of verses) assert.ok(v.startsWith(lc(e.part)), e.text);
      else if (e.device === 'epifora') for (const v of verses) assert.ok(v.endsWith(lc(e.part)), e.text);
      else if (e.device !== 'basnicka-otazka') for (const piece of e.part.split(' – ')) assert.ok(lc(e.text).includes(lc(piece)), `${e.text}: ${piece}`);
      else assert.match(e.text, /\?$/, e.text);
    }
    for (const d of Object.keys(DEVICES)) assert.ok(PROSTRIEDKY.filter((e) => e.device === d).length >= 3, d);
  });
  test('stanzas: four verses; verses with the same letter end in the same vowel, ABCB verses 1 and 3 do not', () => {
    const lastVowel = (verse: string) => stripDiacritics(lc(lastWord(verse))).replace(/[^aeiouy]/g, '').slice(-1);
    for (const s of STROFY) {
      assert.equal(s.verses.length, 4);
      for (let i = 0; i < 4; i++) {
        for (let j = i + 1; j < 4; j++) {
          if (s.scheme[i] === s.scheme[j]) assert.equal(lastVowel(s.verses[i]), lastVowel(s.verses[j]), `${s.verses[i]} / ${s.verses[j]}`);
        }
      }
      if (s.scheme === 'ABCB') assert.notEqual(lastVowel(s.verses[0]), lastVowel(s.verses[2]), s.verses[0]);
    }
    for (const k of Object.keys(RHYMES)) assert.ok(STROFY.filter((s) => s.scheme === k).length >= 2, k);
  });
  test('druhy, žánre, postupy, štýly, fakty: enough examples, no duplicates', () => {
    for (const k of Object.keys(LITERARY_KINDS)) assert.ok(UKAZKY_DRUHOV.filter((u) => u.kind === k).length >= 2, k);
    // Form must not give the kind away: epika also in verse and in dialogue.
    assert.ok(UKAZKY_DRUHOV.filter((u) => u.kind === 'epika' && u.text.includes(' / ')).length >= 2, 'epika vo veršoch');
    assert.ok(UKAZKY_DRUHOV.filter((u) => u.kind === 'epika' && (u.text.match(/„/g) ?? []).length >= 2).length >= 2, 'epika s priamou rečou');
    assert.equal(new Set(ZANRE.map((z) => z.name)).size, ZANRE.length);
    // Every genre tip names the genre it is about.
    for (const z of ZANRE) assert.ok(z.tip.toLowerCase().includes(z.name.slice(0, 4)), z.name);
    for (const k of Object.keys(LITERARY_KINDS)) assert.ok(ZANRE.filter((z) => z.kind === k).length >= 2, k);
    for (const m of Object.keys(METHODS)) assert.ok(UKAZKY_POSTUPOV.filter((u) => u.method === m).length >= 2, m);
    for (const st of Object.keys(STYLES)) assert.ok(UKAZKY_STYLOV.filter((u) => u.style === st).length >= 2, st);
    const methodForms = Object.values(METHODS).flatMap((m) => m.forms);
    const styleForms = Object.values(STYLES).flatMap((m) => m.forms);
    assert.equal(new Set(methodForms).size, methodForms.length);
    assert.equal(new Set(styleForms).size, styleForms.length);
    assert.equal(new Set(FAKTY_NAZORY.map((f) => f.text)).size, FAKTY_NAZORY.length);
    for (const k of ['fakt', 'nazor']) assert.ok(FAKTY_NAZORY.filter((f) => f.kind === k).length >= 4, k);
  });
});

describe('generated SJL tasks: grammar and literature generators', () => {
  const labelOf = <K extends string>(record: Record<K, { label: string }>, label: string) =>
    (Object.keys(record) as K[]).find((k) => record[k].label === label);

  test('podstatné mená: the answer matches the annotation', () => {
    for (const task of allTasks('sjl-podstatne-mena')) {
      const n = PODSTATNE_MENA.find((x) => task.prompt.includes(`„${x.word}“ vo vete: ${x.sentence}`)) ?? PODSTATNE_MENA.find((x) => task.prompt.includes(`„${x.lemma}“`))!;
      if (/páde|pád /.test(task.prompt)) assert.equal(task.correct, CASES[n.case].name, task.id);
      else if (/rod/.test(task.prompt)) assert.equal(task.correct, GENDERS[n.gender], task.id);
      else {
        assert.equal(task.correct, n.pattern, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) {
          assert.ok(PODSTATNE_MENA.every((x) => x.lemma !== n.lemma || x.pattern !== o), `${task.id}: ${o}`);
        }
      }
    }
  });

  test('prídavné mená: the answer matches the annotation or the comparison table', () => {
    for (const task of allTasks('sjl-pridavne-mena')) {
      const c = /^(Ktorý tvar|Napíš)/.test(task.prompt) ? STUPNOVANIE.find((x) => task.prompt.includes(`„${x.base}“`)) : undefined;
      if (c) {
        assert.equal(task.correct, /3\. stupeň/.test(task.prompt) ? c.superlative : c.comparative, task.id);
        continue;
      }
      if (task.prompt.startsWith('V ktorej vete')) {
        const a = PRIDAVNE_MENA.find((x) => x.sentence === task.correct)!;
        assert.ok(task.prompt.includes(`${a.degree}. stupni`), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.notEqual(PRIDAVNE_MENA.find((x) => x.sentence === o)!.degree, a.degree, o);
        continue;
      }
      if (task.prompt.startsWith('Ktoré z týchto')) {
        const kind = labelOf(ADJ_KINDS, /je (.+)\?$/.exec(task.prompt)![1])!;
        const kindOf = (w: string) => PRIDAVNE_MENA.find((x) => lc(x.word) === lc(w))!.kind;
        assert.equal(kindOf(task.correct), kind, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.notEqual(kindOf(o), kind, o);
        continue;
      }
      const a = PRIDAVNE_MENA.find((x) => task.prompt.includes(`„${x.word}“ vo vete: ${x.sentence}`))!;
      assert.equal(task.correct, /druh/.test(task.prompt) ? ADJ_KINDS[a.kind].label : a.pattern, task.id);
    }
  });

  test('vetné členy: the answer matches the annotation', () => {
    for (const task of allTasks('sjl-vetne-cleny-rozvite')) {
      if (task.prompt.startsWith('Ktorá časť vety')) {
        const member = labelOf(SENTENCE_PARTS, /je (.+)\? /.exec(task.prompt)![1])!;
        const sentence = VETNE_CLENY.find((p) => task.prompt.endsWith(p.sentence))!.sentence;
        const parts = VETNE_CLENY.filter((p) => p.sentence === sentence);
        assert.deepEqual(parts.filter((p) => p.member === member).map((p) => p.part), [task.correct], task.id);
        for (const o of optionsOf(task)) assert.ok(parts.some((p) => p.part === o), o);
        continue;
      }
      const p = VETNE_CLENY.find((x) => task.prompt.includes(`„${x.part}“ vo vete: ${x.sentence}`))!;
      if (task.prompt.startsWith('Ktorým vetným')) assert.equal(task.correct, SENTENCE_PARTS[p.member].label, task.id);
      else if (/príslovkové|príslovkového/.test(task.prompt)) assert.ok([ADVERBIALS[p.adverbial!].label, ADVERBIALS[p.adverbial!].short].includes(task.correct), task.id);
      else assert.equal(task.correct, ATTRIBUTES[p.attribute!].short, task.id);
    }
  });

  test('umelecké prostriedky: the answer is the annotated device, no wrong option is also in the example', () => {
    for (const task of allTasks('sjl-umelecke-prostriedky')) {
      if (task.prompt.startsWith('V ktorej ukážke')) {
        const device = labelOf(DEVICES, /je (.+)\?$/.exec(task.prompt)![1])!;
        const byText = (t: string) => PROSTRIEDKY.find((e) => e.text === t)!;
        assert.equal(byText(task.correct).device, device, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) {
          const e = byText(o);
          assert.ok(e.device !== device && !(e.also ?? []).includes(device), `${task.id}: ${o}`);
        }
        continue;
      }
      const e = PROSTRIEDKY.find((x) => task.prompt.includes(x.text))!;
      assert.equal(task.correct, DEVICES[e.device].label, task.id);
      for (const o of optionsOf(task).filter((o) => o !== task.correct)) {
        const d = labelOf(DEVICES, o)!;
        assert.ok(!(e.also ?? []).includes(d) && !(e.device === 'metafora' && d === 'personifikacia') && !(e.device === 'personifikacia' && d === 'metafora'), `${task.id}: ${o}`);
      }
    }
  });

  test('metrika, druhy, žánre, postupy, štýly, fakt a názor: the answer matches the list', () => {
    const stanza = (t: string) => STROFY.find((s) => t.includes(s.verses.join(' / ')))!;
    for (const task of allTasks('sjl-metrika')) {
      if (task.prompt.startsWith('V ktorej strofe')) {
        assert.ok(task.prompt.includes(RHYMES[stanza(task.correct).scheme].label), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.notEqual(stanza(o).scheme, stanza(task.correct).scheme, o);
      } else assert.ok(task.correct.startsWith(RHYMES[stanza(task.prompt).scheme].label), task.id);
    }
    for (const task of allTasks('sjl-literarne-druhy')) {
      if (task.prompt.startsWith('Ktorá ukážka')) {
        const u = UKAZKY_DRUHOV.find((x) => x.text === task.correct)!;
        assert.ok(u.kind !== 'vecny' && task.prompt.includes(LITERARY_KINDS[u.kind].into), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.notEqual(UKAZKY_DRUHOV.find((x) => x.text === o)!.kind, u.kind, o);
      } else if (task.prompt.startsWith('Prečo patrí')) {
        const u = UKAZKY_DRUHOV.find((x) => task.prompt.includes(x.text))!;
        const kind = u.kind as keyof typeof LITERARY_KINDS;
        assert.ok(task.prompt.includes(LITERARY_KINDS[kind].into), task.id);
        assert.equal(task.correct, KIND_REASONS[kind], task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) {
          const form = FORM_REASONS.find((r) => r.text === o);
          assert.ok(form ? !form.not.includes(kind) : Object.values(KIND_REASONS).includes(o), `${task.id}: ${o}`);
        }
      } else if (task.prompt.startsWith('Ktorý znak')) {
        const kind = (Object.keys(LITERARY_KINDS) as (keyof typeof LITERARY_KINDS)[]).find((k) => task.prompt.includes(LITERARY_KINDS[k].to))!;
        assert.ok(LITERARY_KINDS[kind].features.includes(task.correct), task.id);
      } else {
        const u = UKAZKY_DRUHOV.find((x) => task.prompt.includes(x.text))!;
        assert.equal(task.correct, LITERARY_KINDS[u.kind as keyof typeof LITERARY_KINDS].label, task.id);
      }
    }
    for (const task of allTasks('sjl-literarne-zanre')) {
      const g = ZANRE.find((x) => x.name === task.correct)!;
      if (task.prompt.startsWith('Ktorý žáner')) {
        assert.ok(g.kind && task.prompt.includes(LITERARY_KINDS[g.kind].into), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.notEqual(ZANRE.find((x) => x.name === o)!.kind, g.kind, o);
        // The tip lists the genres of every kind.
        for (const z of ZANRE.filter((x) => x.kind)) assert.ok(task.commonMistake!.includes(z.name), `${task.id}: ${z.name}`);
      } else {
        assert.ok(task.prompt.includes(g.description), task.id);
        assert.equal(task.commonMistake, g.tip, task.id);
      }
      // A genre tip, never the tip of literárne druhy.
      assert.ok(!task.commonMistake!.includes('literárnom druhu'), task.id);
    }
    for (const task of allTasks('sjl-slohove-postupy')) {
      const u = UKAZKY_POSTUPOV.find((x) => task.prompt.includes(x.text));
      if (u) assert.equal(task.correct, METHODS[u.method].label, task.id);
      else {
        const m = Object.values(METHODS).find((x) => task.prompt.includes(` ${x.to} `))!;
        assert.ok(m.forms.includes(task.correct), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(!m.forms.includes(o), o);
      }
    }
    for (const task of allTasks('sjl-jazykove-styly')) {
      const u = UKAZKY_STYLOV.find((x) => task.prompt.includes(x.text));
      if (u) assert.equal(task.correct, STYLES[u.style].label, task.id);
      else {
        const st = Object.values(STYLES).find((x) => task.prompt.includes(` ${x.of} `))!;
        assert.ok(st.forms.includes(task.correct), task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.ok(!st.forms.includes(o), o);
      }
    }
    for (const task of allTasks('sjl-fakt-nazor')) {
      const kindOf = (t: string) => FAKTY_NAZORY.find((f) => f.text === t)!.kind;
      if (task.type === 'open') {
        const f = FAKTY_NAZORY.find((x) => task.prompt.endsWith(x.text))!;
        assert.equal(task.correct, f.kind === 'fakt' ? 'fakt' : 'názor', task.id);
      } else {
        const wanted = /názor/.test(task.prompt) ? 'nazor' : 'fakt';
        assert.equal(kindOf(task.correct), wanted, task.id);
        for (const o of optionsOf(task).filter((o) => o !== task.correct)) assert.notEqual(kindOf(o), wanted, o);
      }
    }
  });
});
