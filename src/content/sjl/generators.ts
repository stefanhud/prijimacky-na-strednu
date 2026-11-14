/**
 * SJL generators. They only combine the hand-written lists in word-lists.ts – no Slovak word
 * form is ever built by a rule. The only changes the code makes are deliberate mistakes:
 * swapping i↔y (í↔ý) at the marked letter, switching a capital letter in a name, and leaving
 * out a listed comma or adding one at a marked place.
 */
import type { Difficulty } from '../types';
import type { Rng } from '../math/rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../math/template';
import { FORM_GENERATORS } from './forms-generators';
import { GRAMMAR_GENERATORS } from './grammar-generators';
import { SNIPPET_GENERATORS } from './snippet-generators';
import { LITERATURE_GENERATORS } from './literature-generators';
import {
  ADJ_KINDS,
  ADJ_PATTERNS,
  ADVERBIALS,
  ATTRIBUTES,
  CASES,
  CIARKY,
  CISLOVKY,
  COMMA_RULES,
  DRUHY_VIET,
  FRAZEOLOGIZMY,
  GENDERS,
  INTENTS,
  KONCOVKY,
  LAYER_CONFUSIONS,
  LAYER_WORD_CONFUSIONS,
  LAYERS,
  NO_COMMA_RULES,
  NUMERAL_CONFUSIONS,
  NUMERAL_KINDS,
  ODVODENE_SLOVA,
  PATTERNS_BY_GENDER,
  PODSTATNE_MENA,
  PRIDAVNE_MENA,
  PRONOUN_CONFUSIONS,
  PRONOUN_KINDS,
  SENTENCE_PARTS,
  SKRATKY,
  SLOVESA,
  SLOVNA_ZASOBA,
  SPODOBOVANIE,
  STUPNOVANIE,
  VETNE_CLENY,
  VETY,
  VLASTNE_MENA,
  VYBRANE_SLOVA,
  VYZNAM_SLOV,
  WORD_CLASS_NAMES,
  ZAMENA,
  ZLOZENE_SLOVA,
  type AdjInSentence,
  type AdjKind,
  type AdjPattern,
  type AdverbialKind,
  type Case,
  type CommaRule,
  type CommaSentence,
  type Gender,
  type IySentence,
  type Mood,
  type NounInSentence,
  type PartInSentence,
  type Phrase,
  type SentenceIntent,
  type SentencePart,
  type Tense,
  type VerbForm,
  type WordClass,
  type WordLayer,
} from './word-lists';

const pickOthers = <T>(rng: Rng, items: T[], except: T, count: number): T[] =>
  rng.shuffle(items.filter((x) => x !== except)).slice(0, count);

// ── i/y ─────────────────────────────────────────────────────────────────────

const MARK = /\[([iíyý])\]/;
const SWAP: Record<string, string> = { i: 'y', y: 'i', í: 'ý', ý: 'í' };

export const iy = {
  letter: (s: IySentence) => MARK.exec(s.text)![1],
  gap: (s: IySentence) => s.text.replace(MARK, '_'),
  correct: (s: IySentence) => s.text.replace(MARK, '$1'),
  misspelled: (s: IySentence) => s.text.replace(MARK, (_, l: string) => SWAP[l]),
  /** The whole word with the marked letter, e.g. "býk". */
  word: (s: IySentence) => {
    const token = s.text.split(' ').find((w) => MARK.test(w))!;
    return token.replace(MARK, '$1').replace(/[.,!?;:]+$/, '');
  },
};

function iyGenerator(id: string, title: string, topic: string, list: IySentence[], difficulty: Difficulty): MathTemplate {
  const variants: Variant[] = [
    { id: 'dopln', text: 'Doplň i, í, y alebo ý: {gap}', types: ['open'] },
    { id: 'vyber', text: 'Ktoré písmeno patrí na vynechané miesto? {gap}', types: ['mc'] },
    { id: 'chyba', text: 'V ktorej vete je chyba v písaní i/y?', types: ['mc'] },
  ];
  return {
    id,
    title,
    subject: 'sjl',
    topic,
    params: `${list.length} vlastných viet s vyznačeným písmenom i/í/y/ý`,
    constraints: 'správny tvar je len z ručne napísanej vety; chybná veta vznikne iba zámenou i ↔ y (í ↔ ý) na vyznačenom mieste',
    mistakes: 'zámena i a y; zámena dlhého a krátkeho písmena; slová s podobným znením a iným významom (biť – byť, výr – vír)',
    variants,
    generate(rng, type) {
      const variant = rng.pick(variantsFor(variants, type));
      const s = rng.pick(list);
      if (variant.id === 'chyba') {
        const others = pickOthers(rng, list, s, 3);
        return {
          prompt: variant.text,
          correct: iy.misspelled(s),
          distractors: others.map(iy.correct),
          explanation: `Správne je: ${iy.correct(s)} ${s.why}`,
          commonMistake: 'Skontroluj každé slovo s i alebo y: je to vybrané slovo, slovo s ním príbuzné, alebo koncovka podľa vzoru?',
          difficulty: 2,
        };
      }
      const letter = iy.letter(s);
      return {
        prompt: variant.text.replace('{gap}', iy.gap(s)),
        correct: letter,
        distractors: ['i', 'í', 'y', 'ý'].filter((l) => l !== letter),
        explanation: `${iy.word(s)}: ${s.why}`,
        commonMistake: 'Rozlišuj aj dĺžku: i a í, y a ý sú rôzne písmená.',
        difficulty,
        answerKind: 'text',
        acceptedAnswers: [iy.word(s)],
      };
    },
  };
}

export const vybraneSlova = iyGenerator('sjl-vybrane-slova', 'Vybrané slová', 'vybrane-slova', VYBRANE_SLOVA, 1);
export const koncovky = iyGenerator('sjl-koncovky', 'i/y v koncovkách', 'koncovky', KONCOVKY, 2);

// ── spodobovanie, rytmické krátenie ─────────────────────────────────────────

const SPELLING_VARIANTS: Variant[] = [
  { id: 'nespravne', text: 'Ktoré slovo je napísané nesprávne?', types: ['mc'] },
  { id: 'chyba', text: 'V ktorom slove je pravopisná chyba?', types: ['mc'] },
  { id: 'oprav', text: 'Slovo „{wrong}“ je napísané nesprávne. Napíš ho správne.', types: ['open'] },
];

export const spodobovanie: MathTemplate = {
  id: 'sjl-spodobovanie',
  title: 'Spodobovanie a rytmické krátenie',
  subject: 'sjl',
  topic: 'spodobovanie',
  params: `${SPODOBOVANIE.length} dvojíc: správny a typicky chybný zápis s vysvetlením (aj výnimky z rytmického krátenia)`,
  constraints: 'chybný zápis je ručne zapísaný v zozname, kód ho nevytvára',
  mistakes: 'písanie podľa výslovnosti (chliep, fták); dlhá slabika za dlhou (krásný); skrátenie pri výnimke (vtáči)',
  variants: SPELLING_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(SPELLING_VARIANTS, type));
    const pair = rng.pick(SPODOBOVANIE);
    const explanation = `Správne je ${pair.correct}. ${pair.why}`;
    if (variant.id === 'oprav') {
      return {
        prompt: variant.text.replace('{wrong}', pair.wrong),
        correct: pair.correct,
        distractors: [],
        explanation,
        commonMistake: 'Nepíš podľa toho, ako slovo počuješ. Pomôže príbuzné slovo alebo iný tvar (chlieb – chleba).',
        difficulty: pair.why.startsWith('Výnimka') ? 2 : 1,
        answerKind: 'text',
      };
    }
    return {
      prompt: variant.text,
      correct: pair.wrong,
      distractors: pickOthers(rng, SPODOBOVANIE, pair, 3).map((p) => p.correct),
      explanation,
      commonMistake: 'Nepíš podľa toho, ako slovo počuješ. Pomôže príbuzné slovo alebo iný tvar (chlieb – chleba).',
      difficulty: pair.why.startsWith('Výnimka') ? 2 : 1,
    };
  },
};

// ── veľké písmená ───────────────────────────────────────────────────────────

const flipFirst = (word: string) => {
  const first = word.charAt(0);
  const flipped = first === first.toLocaleUpperCase('sk') ? first.toLocaleLowerCase('sk') : first.toLocaleUpperCase('sk');
  return flipped + word.slice(1);
};

/** The name with the capital letter of one word switched – always a wrong spelling. */
export function miscapitalize(name: string, rng: Rng): string {
  const words = name.split(' ');
  const i = rng.int(0, words.length - 1);
  return words.map((w, j) => (j === i ? flipFirst(w) : w)).join(' ');
}

const NAME_VARIANTS: Variant[] = [
  { id: 'spravne', text: 'Ktorý názov je napísaný správne?', types: ['mc'] },
  { id: 'chyba', text: 'V ktorom názve je chyba vo veľkých písmenách?', types: ['mc'] },
  { id: 'prepis', text: 'Napíš názov so správnymi veľkými písmenami: {lower}', types: ['open'] },
];

export const velkePismena: MathTemplate = {
  id: 'sjl-velke-pismena',
  title: 'Veľké písmená v názvoch',
  subject: 'sjl',
  topic: 'velke-pismena',
  params: `${VLASTNE_MENA.length} vlastných mien (pohoria, mestá, more a oceán, štáty, inštitúcie, udalosti, hrady, ulice, sviatky)`,
  constraints: 'správny zápis je zo zoznamu; chybný vznikne zmenou veľkého písmena na malé alebo naopak v jednom slove',
  mistakes: 'veľké písmeno vo všeobecnom slove (Tichý Oceán); malé písmeno vo vlastnom mene (Banská bystrica)',
  variants: NAME_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(NAME_VARIANTS, type));
    const n = rng.pick(VLASTNE_MENA);
    const explanation = `Správne: ${n.name}. ${n.rule}`;
    if (variant.id === 'prepis') {
      return {
        prompt: variant.text.replace('{lower}', n.name.toLocaleLowerCase('sk')),
        correct: n.name,
        distractors: [],
        explanation,
        commonMistake: 'Veľké písmeno patrí na začiatok názvu a do vlastných mien, nie do všeobecných slov ako more, hrad, ulica.',
        difficulty: 2,
        answerKind: 'text',
        caseSensitive: true,
      };
    }
    const others = pickOthers(rng, VLASTNE_MENA, n, 3);
    const spravne = variant.id === 'spravne';
    return {
      prompt: variant.text,
      correct: spravne ? n.name : miscapitalize(n.name, rng),
      distractors: others.map((o) => (spravne ? miscapitalize(o.name, rng) : o.name)),
      explanation,
      commonMistake: 'Veľké písmeno patrí na začiatok názvu a do vlastných mien, nie do všeobecných slov ako more, hrad, ulica.',
      difficulty: 2,
    };
  },
};

// ── synonymá, antonymá ──────────────────────────────────────────────────────

const MEANING_VARIANTS: Variant[] = [
  { id: 'synonymum', text: 'Ktoré slovo má rovnaký alebo podobný význam ako slovo „{word}“?', types: ['mc'] },
  { id: 'antonymum', text: 'Ktoré slovo má opačný význam ako slovo „{word}“?', types: ['mc'] },
  { id: 'napis-antonymum', text: 'Napíš slovo s opačným významom (antonymum) k slovu „{word}“.', types: ['open'] },
];

export const synonyma: MathTemplate = {
  id: 'sjl-synonyma',
  title: 'Synonymá a antonymá',
  subject: 'sjl',
  topic: 'synonyma',
  params: `${VYZNAM_SLOV.length} slov so synonymami a antonymami, rozdelených podľa slovného druhu`,
  constraints: 'nesprávne možnosti sú iné slová toho istého slovného druhu, ktoré nie sú synonymom ani antonymom; otvorená úloha len pri slovách s jednoznačným antonymom',
  mistakes: 'zámena synonyma a antonyma (pri synonyme je medzi možnosťami aj antonymum a naopak)',
  variants: MEANING_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(MEANING_VARIANTS, type));
    const eligible = VYZNAM_SLOV.filter((e) =>
      variant.id === 'synonymum' ? e.synonyms.length > 0 : variant.id === 'antonymum' ? e.antonyms.length > 0 : e.openAntonyms,
    );
    const e = rng.pick(eligible);
    const related = new Set([e.word, ...e.synonyms, ...e.antonyms]);
    const pool = rng.shuffle(
      VYZNAM_SLOV.filter((o) => o !== e && o.pos === e.pos)
        .flatMap((o) => [o.word, ...o.synonyms, ...o.antonyms])
        .filter((w) => !related.has(w)),
    );
    if (variant.id === 'napis-antonymum') {
      return {
        prompt: variant.text.replace('{word}', e.word),
        correct: e.antonyms[0],
        distractors: [],
        explanation: `„${e.word}“ a „${e.antonyms[0]}“ sú antonymá – majú opačný význam.`,
        commonMistake: 'Antonymum má opačný význam, synonymum podobný význam.',
        difficulty: 1,
        answerKind: 'text',
        acceptedAnswers: e.antonyms.slice(1),
      };
    }
    const synonymTask = variant.id === 'synonymum';
    const answer = rng.pick(synonymTask ? e.synonyms : e.antonyms);
    const opposite = synonymTask ? e.antonyms : e.synonyms;
    return {
      prompt: variant.text.replace('{word}', e.word),
      correct: answer,
      distractors: [...opposite, ...pool],
      explanation: synonymTask
        ? `„${e.word}“ a „${answer}“ sú synonymá – majú rovnaký alebo podobný význam.`
        : `„${e.word}“ a „${answer}“ sú antonymá – majú opačný význam.`,
      commonMistake: 'Nezameň synonymum (podobný význam) s antonymom (opačný význam).',
      difficulty: 1,
    };
  },
};

// ── tvorenie slov ───────────────────────────────────────────────────────────

const FORMATION_VARIANTS: Variant[] = [
  { id: 'skladanie', text: 'Ktoré slovo vzniklo skladaním (spojením dvoch slov)?', types: ['mc'] },
  { id: 'odvodzovanie', text: 'Ktoré slovo vzniklo odvodzovaním (pomocou predpony alebo prípony)?', types: ['mc'] },
  { id: 'skratka', text: 'Čo znamená skratka „{abbr}“?', types: ['mc'] },
  { id: 'napis-skratku', text: 'Napíš celé znenie skratky „{abbr}“', types: ['open'] },
];

export const tvorenieSlov: MathTemplate = {
  id: 'sjl-tvorenie-slov',
  title: 'Tvorenie slov',
  subject: 'sjl',
  topic: 'tvorenie-slov',
  params: `${ZLOZENE_SLOVA.length} zložených slov, ${ODVODENE_SLOVA.length} odvodených slov, ${SKRATKY.length} skratiek`,
  constraints: 'pri skladaní sú nesprávne možnosti odvodené slová a naopak',
  mistakes: 'zámena skladania a odvodzovania; nesprávny význam skratky',
  variants: FORMATION_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(FORMATION_VARIANTS, type));
    if (variant.id === 'skladanie') {
      const c = rng.pick(ZLOZENE_SLOVA);
      return {
        prompt: variant.text,
        correct: c.word,
        distractors: rng.shuffle(ODVODENE_SLOVA).map((d) => d.word),
        explanation: `Slovo ${c.word} vzniklo spojením dvoch slov: ${c.parts}. To je skladanie. Ostatné slová vznikli odvodzovaním.`,
        commonMistake: 'Pri odvodzovaní sa k slovu pridáva predpona alebo prípona, pri skladaní sa spájajú dve slová.',
        difficulty: 1,
      };
    }
    if (variant.id === 'odvodzovanie') {
      const d = rng.pick(ODVODENE_SLOVA);
      return {
        prompt: variant.text,
        correct: d.word,
        distractors: rng.shuffle(ZLOZENE_SLOVA).map((c) => c.word),
        explanation: `Slovo ${d.word} vzniklo ${d.how}. To je odvodzovanie. Ostatné slová vznikli skladaním dvoch slov.`,
        commonMistake: 'Pri odvodzovaní sa k slovu pridáva predpona alebo prípona, pri skladaní sa spájajú dve slová.',
        difficulty: 1,
      };
    }
    const a = rng.pick(SKRATKY);
    return {
      prompt: variant.text.replace('{abbr}', a.abbr),
      correct: a.full,
      distractors: pickOthers(rng, SKRATKY, a, 3).map((o) => o.full),
      explanation: `Skratka „${a.abbr}“ znamená ${a.full}.`,
      commonMistake: 'Skratka vzniká skrátením slova alebo spojením začiatočných písmen viacslovného názvu.',
      difficulty: 1,
      answerKind: 'text',
    };
  },
};

// ── slovné druhy ────────────────────────────────────────────────────────────

const CLASS_HINTS: Record<WordClass, string> = {
  pm: 'pomenúva osobu, zviera, vec alebo jav (kto? čo?)',
  prid: 'vyjadruje vlastnosť (aký? čí?)',
  zam: 'zastupuje podstatné alebo prídavné meno, alebo naň ukazuje',
  cisl: 'vyjadruje počet alebo poradie',
  slov: 'vyjadruje dej alebo stav',
  prisl: 'vyjadruje okolnosť deja, napríklad miesto, čas alebo spôsob (kde? kedy? ako?)',
  pred: 'stojí pred podstatným menom alebo zámenom',
  spoj: 'spája slová alebo vety',
  cast: 'vyjadruje postoj hovoriaceho',
  cit: 'vyjadruje city alebo napodobňuje zvuky',
};

/** Plausible confusions for each word class, used as wrong options. */
const CONFUSIONS: Record<WordClass, WordClass[]> = {
  pm: ['prid', 'zam', 'slov', 'prisl'],
  prid: ['prisl', 'zam', 'cisl', 'pm'],
  zam: ['prid', 'pm', 'cisl', 'prisl'],
  cisl: ['prid', 'zam', 'pm', 'prisl'],
  slov: ['pm', 'prisl', 'prid', 'cit'],
  prisl: ['prid', 'pred', 'cast', 'spoj'],
  pred: ['prisl', 'spoj', 'cast', 'zam'],
  spoj: ['pred', 'cast', 'prisl', 'zam'],
  cast: ['prisl', 'spoj', 'cit', 'pred'],
  cit: ['cast', 'prisl', 'spoj', 'slov'],
};

const CLASS_VARIANTS: Variant[] = [
  { id: 'urci', text: 'Ktorým slovným druhom je slovo „{word}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'napis', text: 'Urči slovný druh slova „{word}“ vo vete: {sentence} Napíš názov slovného druhu.', types: ['open'] },
  { id: 'ktore-slovo', text: 'Ktoré slovo vo vete je {class}? {sentence}', types: ['mc'] },
];

export const slovneDruhy: MathTemplate = {
  id: 'sjl-slovne-druhy',
  title: 'Slovné druhy',
  subject: 'sjl',
  topic: 'slovne-druhy',
  params: `${VETY.length} vlastných viet, každé slovo má ručne určený slovný druh (slová s nejednoznačným druhom sa nepýtame)`,
  constraints: 'pýtame sa len na slová s určeným slovným druhom',
  mistakes: 'zámena príslovky a prídavného mena, zámena a prídavného mena, číslovky a prídavného mena, predložky a príslovky',
  variants: CLASS_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(CLASS_VARIANTS, type));
    const annotatedOf = (s: (typeof VETY)[number]) => s.words.filter((w): w is [string, WordClass] => w[1] !== null);

    if (variant.id === 'ktore-slovo') {
      // A class that occurs exactly once in the sentence, so there is exactly one correct word.
      const { s, word, cls, others } = retry(() => {
        const s = rng.pick(VETY);
        const annotated = annotatedOf(s);
        const unique = annotated.filter(([, c]) => annotated.filter(([, d]) => d === c).length === 1);
        if (!unique.length) return null;
        const [word, cls] = rng.pick(unique);
        const others = annotated.filter(([, c]) => c !== cls).map(([w]) => w);
        return others.length >= 3 ? { s, word, cls, others } : null;
      });
      return {
        prompt: variant.text.replace('{class}', WORD_CLASS_NAMES[cls]).replace('{sentence}', s.text),
        correct: word,
        distractors: rng.shuffle(others),
        explanation: `Slovo „${word}“ je ${WORD_CLASS_NAMES[cls]} – ${CLASS_HINTS[cls]}.`,
        commonMistake: 'Pri určovaní slovného druhu sa pýtaj, čo slovo vo vete vyjadruje.',
        difficulty: 2,
      };
    }

    const s = rng.pick(VETY);
    const [word, cls] = rng.pick(annotatedOf(s));
    const prompt = variant.text.replace('{word}', word).replace('{sentence}', s.text);
    const explanation = `Slovo „${word}“ je ${WORD_CLASS_NAMES[cls]} – ${CLASS_HINTS[cls]}.`;
    if (variant.id === 'napis') {
      return {
        prompt,
        correct: WORD_CLASS_NAMES[cls],
        distractors: [],
        explanation,
        commonMistake: 'Pri určovaní slovného druhu sa pýtaj, čo slovo vo vete vyjadruje.',
        difficulty: 2,
        answerKind: 'text',
      };
    }
    return {
      prompt,
      correct: WORD_CLASS_NAMES[cls],
      distractors: CONFUSIONS[cls].map((c) => WORD_CLASS_NAMES[c]),
      explanation,
      commonMistake: 'Pri určovaní slovného druhu sa pýtaj, čo slovo vo vete vyjadruje.',
      difficulty: cls === 'prisl' || cls === 'zam' || cls === 'cisl' ? 2 : 1,
    };
  },
};

// ── vetné členy ─────────────────────────────────────────────────────────────

const UNEXPRESSED = 'Podmet je nevyjadrený.';

const PART_VARIANTS: Variant[] = [
  { id: 'podmet', text: 'Čo je podmetom vety: {sentence}', types: ['mc'] },
  { id: 'prisudok', text: 'Ktoré slovo je prísudkom vety: {sentence}', types: ['mc'] },
  { id: 'vypis-podmet', text: 'Vypíš z vety podmet: {sentence}', types: ['open'] },
  { id: 'vypis-prisudok', text: 'Vypíš z vety prísudok: {sentence}', types: ['open'] },
];

export const vetneCleny: MathTemplate = {
  id: 'sjl-vetne-cleny',
  title: 'Podmet a prísudok',
  subject: 'sjl',
  topic: 'vetne-cleny',
  params: 'vlastné jednoduché vety s ručne určeným podmetom (aj nevyjadreným) a slovesným prísudkom',
  constraints: 'súvetia a vety s menným prísudkom sa nepoužívajú',
  mistakes: 'za podmet sa považuje prvé podstatné meno vo vete; nevyjadrený podmet; za prísudok sa považuje iné slovo',
  variants: PART_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(PART_VARIANTS, type));
    const usable = VETY.filter((s) => s.prisudok && (variant.id !== 'vypis-podmet' || s.podmet));
    const s = rng.pick(usable);
    const subject = s.podmet;
    const verb = s.prisudok!;
    const nounsAndPronouns = s.words.filter(([w, c]) => (c === 'pm' || c === 'zam') && w !== subject).map(([w]) => w);
    const otherWords = s.words.filter(([w, c]) => c !== null && w !== verb && w !== subject).map(([w]) => w);
    const subjectText = subject
      ? `Podmet odpovedá na otázku kto? čo? – ${subject}.`
      : `Podmet je nevyjadrený – je ním „${s.podmetHint}“, čo poznáme z tvaru slovesa ${verb}.`;
    const explanation = `${subjectText} Prísudok vyjadruje, čo podmet robí alebo v akom je stave: ${verb}.`;
    const note = 'Podmet nemusí stáť na začiatku vety a niekedy vo vete vôbec nie je – vtedy je nevyjadrený.';

    if (variant.id === 'podmet') {
      return {
        prompt: variant.text.replace('{sentence}', s.text),
        correct: subject ?? UNEXPRESSED,
        distractors: [...(subject ? [UNEXPRESSED] : []), ...rng.shuffle(nounsAndPronouns), ...rng.shuffle(otherWords)],
        explanation,
        commonMistake: note,
        difficulty: subject ? 1 : 2,
      };
    }
    if (variant.id === 'prisudok') {
      return {
        prompt: variant.text.replace('{sentence}', s.text),
        correct: verb,
        distractors: rng.shuffle(otherWords),
        explanation,
        commonMistake: 'Prísudok vyjadruje dej alebo stav podmetu – najčastejšie je to sloveso v určitom tvare.',
        difficulty: 1,
      };
    }
    const asksSubject = variant.id === 'vypis-podmet';
    return {
      prompt: variant.text.replace('{sentence}', s.text),
      correct: asksSubject ? subject! : verb,
      distractors: [],
      explanation,
      commonMistake: asksSubject ? note : 'Prísudok vyjadruje dej alebo stav podmetu – najčastejšie je to sloveso v určitom tvare.',
      difficulty: 1,
      answerKind: 'text',
    };
  },
};

// ── interpunkcia ────────────────────────────────────────────────────────────

const TRAP = '^';
const uniq = <T>(xs: T[]) => [...new Set(xs)];
const trapsOf = (s: CommaSentence) => s.traps ?? [];

/**
 * A comma sentence as printed. `drop`: listed commas (by index) left out; `add`: `^` places
 * (by index) where a comma is put. Both are mistakes; without them the sentence is correct.
 */
export function renderCommas(s: CommaSentence, drop: number[] = [], add: number[] = []): string {
  let comma = 0;
  let trap = 0;
  let out = '';
  for (const ch of s.text) {
    if (ch === ',') {
      if (!drop.includes(comma)) out += ch;
      comma++;
    } else if (ch === TRAP) {
      if (add.includes(trap)) out += ',';
      trap++;
    } else out += ch;
  }
  return out;
}

/** The sentence with no commas at all. */
export const bareSentence = (s: CommaSentence) => renderCommas(s, s.commas.map((_, i) => i));

/** Every wrong version with one mistake: a listed comma left out, or a comma put at a `^`. */
export function commaMistakes(s: CommaSentence): { text: string; why: string }[] {
  return [
    ...s.commas.map((rule, i) => ({ text: renderCommas(s, [i]), why: COMMA_RULES[rule].why })),
    ...trapsOf(s).map((rule, j) => ({ text: renderCommas(s, [], [j]), why: NO_COMMA_RULES[rule] })),
  ];
}

/** Wrong versions with two mistakes, for "which version is right" when one mistake gives too few. */
export function doubleCommaMistakes(s: CommaSentence): string[] {
  const drops = s.commas.map((_, i) => i);
  const adds = trapsOf(s).map((_, j) => j);
  const out: string[] = [];
  for (const i of drops) for (const j of adds) out.push(renderCommas(s, [i], [j]));
  for (const i of drops) for (const k of drops) if (i < k) out.push(renderCommas(s, [i, k]));
  for (const j of adds) for (const k of adds) if (j < k) out.push(renderCommas(s, [], [j, k]));
  return out;
}

/** Why each comma is there and why there is none at the marked places. */
const commaReasons = (s: CommaSentence) =>
  uniq([...s.commas.map((r) => COMMA_RULES[r].why), ...trapsOf(s).map((r) => NO_COMMA_RULES[r])]).join(' ');

/** The word right before the first comma: „Hneď som späť,“ → späť. */
export const wordBeforeComma = (s: CommaSentence) =>
  renderCommas(s).split(',')[0].split(' ').pop()!.replace(/^[„"]/, '');

/** Rules that can both describe the same comma (a súvetie with „ale“), so never wrong options for each other. */
const COMMA_RULE_OVERLAP: Partial<Record<CommaRule, CommaRule[]>> = {
  veta: ['ale'],
  vymenovanie: ['ale'],
  ale: ['veta', 'vymenovanie'],
};

const COMMA_VARIANTS: Variant[] = [
  { id: 'spravne', text: 'Ktorá veta je napísaná bez chyby v interpunkcii?', types: ['mc'] },
  { id: 'chyba', text: 'V ktorej vete je chyba v písaní čiarok?', types: ['mc'] },
  { id: 'zapis', text: 'Ktorý zápis vety je správny?', types: ['mc'] },
  { id: 'preco', text: 'Prečo je vo vete čiarka? {sentence}', types: ['mc'] },
  { id: 'kolko', text: 'Koľko čiarok treba doplniť do vety? {sentence} Ak žiadnu, napíš 0.', types: ['open'] },
  { id: 'za-ktorym', text: 'Za ktorým slovom treba vo vete napísať čiarku? {sentence} Napíš to slovo.', types: ['open'] },
];

const COMMA_TIP =
  'Čiarku píšeme medzi vetami v súvetí, pri oslovení a citoslovci, pri vymenúvaní bez spojky a pred ale. Pred a pri vymenúvaní a pred ako pri porovnávaní ju nepíšeme.';

const oneComma = CIARKY.filter((s) => s.commas.length === 1);

export const interpunkcia: MathTemplate = {
  id: 'sjl-interpunkcia',
  title: 'Čiarka vo vete a v súvetí',
  subject: 'sjl',
  topic: 'interpunkcia',
  params: `${CIARKY.length} vlastných viet; pri každej čiarke je pravidlo a vyznačené sú aj miesta, kde čiarka nepatrí`,
  constraints: 'chybná veta vznikne iba vynechaním čiarky zo zoznamu alebo pridaním čiarky na vyznačené miesto, kde nepatrí',
  mistakes:
    'chýbajúca čiarka v súvetí, pri oslovení alebo citoslovci; čiarka pred a pri vymenúvaní, pred ako pri porovnávaní, medzi podmetom a prísudkom, za otáznikom v priamej reči',
  variants: COMMA_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(COMMA_VARIANTS, type));
    if (variant.id === 'spravne' || variant.id === 'chyba') {
      const [s, ...others] = rng.shuffle(CIARKY).slice(0, 4);
      if (variant.id === 'spravne') {
        return {
          prompt: variant.text,
          correct: renderCommas(s),
          distractors: others.map((o) => rng.pick(commaMistakes(o)).text),
          explanation: `Bez chyby je veta: ${renderCommas(s)} ${commaReasons(s)}`,
          commonMistake: COMMA_TIP,
          difficulty: 2,
        };
      }
      const mistake = rng.pick(commaMistakes(s));
      return {
        prompt: variant.text,
        correct: mistake.text,
        distractors: others.map((o) => renderCommas(o)),
        explanation: `Správne je: ${renderCommas(s)} ${mistake.why}`,
        commonMistake: COMMA_TIP,
        difficulty: 2,
      };
    }
    if (variant.id === 'zapis') {
      const s = rng.pick(CIARKY.filter((x) => commaMistakes(x).length + doubleCommaMistakes(x).length >= 3));
      return {
        prompt: variant.text,
        correct: renderCommas(s),
        distractors: [...rng.shuffle(commaMistakes(s).map((m) => m.text)), ...rng.shuffle(doubleCommaMistakes(s))],
        explanation: `Správne je: ${renderCommas(s)} ${commaReasons(s)}`,
        commonMistake: COMMA_TIP,
        difficulty: 2,
      };
    }
    if (variant.id === 'preco') {
      const s = rng.pick(oneComma);
      const rule = s.commas[0];
      const excluded = [rule, ...(COMMA_RULE_OVERLAP[rule] ?? [])];
      const others = (Object.keys(COMMA_RULES) as CommaRule[]).filter((r) => !excluded.includes(r));
      return {
        prompt: variant.text.replace('{sentence}', renderCommas(s)),
        correct: COMMA_RULES[rule].label,
        distractors: rng.shuffle(others).map((r) => COMMA_RULES[r].label),
        explanation: COMMA_RULES[rule].why,
        commonMistake: COMMA_TIP,
        difficulty: 2,
      };
    }
    if (variant.id === 'za-ktorym') {
      const s = rng.pick(oneComma);
      return {
        prompt: variant.text.replace('{sentence}', bareSentence(s)),
        correct: wordBeforeComma(s),
        distractors: [],
        explanation: `Správne je: ${renderCommas(s)} ${COMMA_RULES[s.commas[0]].why}`,
        commonMistake: COMMA_TIP,
        difficulty: 1,
        answerKind: 'text',
      };
    }
    const s = rng.pick(CIARKY);
    return {
      prompt: variant.text.replace('{sentence}', bareSentence(s)),
      correct: String(s.commas.length),
      distractors: [],
      explanation: `${s.commas.length ? 'Správne je' : 'Čiarka do vety nepatrí'}: ${renderCommas(s)} ${commaReasons(s)}`,
      commonMistake: COMMA_TIP,
      difficulty: s.commas.length ? 2 : 3,
      answerKind: 'number',
    };
  },
};

// ── frazeologizmy a príslovia ───────────────────────────────────────────────

const GAP_WORD = /\[([^\]]+)\]/;

export const phrase = {
  text: (p: Phrase) => p.text.replace(GAP_WORD, '$1'),
  word: (p: Phrase) => GAP_WORD.exec(p.text)![1],
  gap: (p: Phrase) => p.text.replace(GAP_WORD, '___'),
};

/** Other phrases of the same kind whose meaning cannot be confused with this one. */
const unlike = (p: Phrase) =>
  FRAZEOLOGIZMY.filter((o) => o !== p && o.kind === p.kind && (!p.group || o.group !== p.group));

const explainPhrase = (p: Phrase) =>
  p.kind === 'frazeologizmus'
    ? `Frazeologizmus „${phrase.text(p)}“ znamená ${p.meaning}.`
    : `Príslovie „${phrase.text(p)}“ vyjadruje myšlienku: ${p.meaning}`;

const PHRASE_TIP: Record<Phrase['kind'], string> = {
  frazeologizmus: 'Frazeologizmus nechápeme doslovne – jeho význam nevyplýva z významov jednotlivých slov.',
  príslovie: 'Príslovie je celá veta, ktorá vyjadruje ľudovú múdrosť alebo ponaučenie. Nechápeme ho doslovne.',
};

const PHRASE_INTO: Record<Phrase['kind'], string> = { frazeologizmus: 'do frazeologizmu', príslovie: 'do príslovia' };

const PHRASE_VARIANTS: Variant[] = [
  { id: 'vyznam', text: 'Čo znamená {kind} „{phrase}“?', types: ['mc'] },
  { id: 'ktory', text: 'Ktorý frazeologizmus znamená „{meaning}“?', types: ['mc'] },
  { id: 'prislovie', text: 'Ktoré z týchto spojení je príslovie?', types: ['mc'] },
  { id: 'dopln', text: 'Doplň chýbajúce slovo {into}: „{gap}“ Význam: {meaning}', types: ['open'] },
];

const frazy = FRAZEOLOGIZMY.filter((p) => p.kind === 'frazeologizmus');
const prislovia = FRAZEOLOGIZMY.filter((p) => p.kind === 'príslovie');

export const frazeologizmy: MathTemplate = {
  id: 'sjl-frazeologizmy',
  title: 'Frazeologizmy a príslovia',
  subject: 'sjl',
  topic: 'frazeologizmy',
  params: `${frazy.length} frazeologizmov a ${prislovia.length} prísloví s vlastným vysvetlením významu`,
  constraints: 'nesprávne možnosti sú významy iných spojení toho istého druhu; spojenia s podobným významom (skupina) nikdy nestoja proti sebe',
  mistakes: 'doslovné chápanie frazeologizmu (pri niektorých je ručne napísaný doslovný výklad); zámena príslovia a frazeologizmu',
  variants: PHRASE_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(PHRASE_VARIANTS, type));
    if (variant.id === 'vyznam') {
      const p = rng.pick(FRAZEOLOGIZMY);
      return {
        prompt: variant.text.replace('{kind}', p.kind).replace('{phrase}', phrase.text(p)),
        correct: p.meaning,
        distractors: [...(p.literal ? [p.literal] : []), ...rng.shuffle(unlike(p)).map((o) => o.meaning)],
        explanation: explainPhrase(p),
        commonMistake: PHRASE_TIP[p.kind],
        difficulty: p.kind === 'frazeologizmus' ? 1 : 2,
      };
    }
    if (variant.id === 'ktory') {
      const p = rng.pick(frazy);
      return {
        prompt: variant.text.replace('{meaning}', p.meaning),
        correct: phrase.text(p),
        distractors: rng.shuffle(unlike(p)).map(phrase.text),
        explanation: explainPhrase(p),
        commonMistake: PHRASE_TIP.frazeologizmus,
        difficulty: 1,
      };
    }
    if (variant.id === 'prislovie') {
      const p = rng.pick(prislovia);
      return {
        prompt: variant.text,
        correct: phrase.text(p),
        distractors: rng.shuffle(frazy).map(phrase.text),
        explanation: `${explainPhrase(p)} Ostatné spojenia sú frazeologizmy – ustálené slovné spojenia s preneseným významom, nie celé vety.`,
        commonMistake: PHRASE_TIP.príslovie,
        difficulty: 2,
      };
    }
    const p = rng.pick(FRAZEOLOGIZMY);
    return {
      prompt: variant.text
        .replace('{into}', PHRASE_INTO[p.kind])
        .replace('{gap}', phrase.gap(p))
        .replace('{meaning}', p.meaning.endsWith('.') ? p.meaning : `${p.meaning}.`),
      correct: phrase.word(p),
      distractors: [],
      explanation: explainPhrase(p) + (p.accepted ? ` Uznáva sa aj: ${p.accepted.join(', ')}.` : ''),
      commonMistake: PHRASE_TIP[p.kind],
      difficulty: 1,
      answerKind: 'text',
      acceptedAnswers: p.accepted,
    };
  },
};

// ── vrstvy slovnej zásoby ───────────────────────────────────────────────────

const ALL_LAYERS = Object.keys(LAYERS) as WordLayer[];
const wordsOf = (layer: WordLayer) => SLOVNA_ZASOBA.filter((w) => w.layer === layer);

const explainLayer = (w: (typeof SLOVNA_ZASOBA)[number]) =>
  `Slovo „${w.word}“ je ${LAYERS[w.layer].label}. ${LAYERS[w.layer].why}` +
  (w.neutral ? ` ${LAYERS[w.layer].equivalent} s rovnakým významom: ${w.neutral.join(', ')}.` : '');

const LAYER_VARIANTS: Variant[] = [
  { id: 'skupina', text: 'Do ktorej skupiny slov patrí slovo „{word}“?', types: ['mc'] },
  { id: 'ktore', text: 'Ktoré z týchto slov je {adj}?', types: ['mc'] },
  { id: 'nespisovne', text: 'Ktoré z týchto slov je nespisovné?', types: ['mc'] },
  { id: 'nahrad', text: 'Nahraď {short} slovo „{word}“ {replaceWith}.', types: ['open'] },
];

const LAYER_TIP = 'Pýtaj sa: patrí slovo do spisovného jazyka? Vyjadruje city? Prišlo z iného jazyka? Používa sa len v istom kraji alebo v istej skupine ľudí?';

export const slovnaZasoba: MathTemplate = {
  id: 'sjl-slovna-zasoba',
  title: 'Spisovné, citovo zafarbené, cudzie, odborné, nárečové a slangové slová',
  subject: 'sjl',
  topic: 'slovna-zasoba',
  params: `${SLOVNA_ZASOBA.length} slov zaradených do 6 skupín; pri citovo zafarbených, cudzích, nárečových a slangových aj spisovné neutrálne slovo`,
  constraints: 'nesprávne možnosti sú len zo skupín, ktoré pre dané slovo nemôžu platiť (napr. pri cudzom slove sa neponúka „spisovné neutrálne“, lebo aj to by bola pravda)',
  mistakes: 'zámena citovo zafarbeného a neutrálneho slova; zámena nárečového a slangového slova s cudzím',
  variants: LAYER_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(LAYER_VARIANTS, type));
    if (variant.id === 'skupina') {
      const w = rng.pick(SLOVNA_ZASOBA);
      return {
        prompt: variant.text.replace('{word}', w.word),
        correct: LAYERS[w.layer].label,
        distractors: rng.shuffle(LAYER_CONFUSIONS[w.layer]).map((l) => LAYERS[l].label),
        explanation: explainLayer(w),
        commonMistake: LAYER_TIP,
        difficulty: 2,
      };
    }
    if (variant.id === 'ktore') {
      const layer = rng.pick(ALL_LAYERS);
      const w = rng.pick(wordsOf(layer));
      return {
        prompt: variant.text.replace('{adj}', LAYERS[layer].adj),
        correct: w.word,
        distractors: rng.shuffle(LAYER_WORD_CONFUSIONS[layer]).map((l) => rng.pick(wordsOf(l)).word),
        explanation: explainLayer(w),
        commonMistake: LAYER_TIP,
        difficulty: 2,
      };
    }
    if (variant.id === 'nespisovne') {
      const w = rng.pick(SLOVNA_ZASOBA.filter((x) => x.layer === 'narecove' || x.layer === 'slangove'));
      const spisovne = SLOVNA_ZASOBA.filter((x) => x.layer === 'neutralne' || x.layer === 'cudzie' || x.layer === 'odborne');
      return {
        prompt: variant.text,
        correct: w.word,
        distractors: rng.shuffle(spisovne).map((x) => x.word),
        explanation: `${explainLayer(w)} Ostatné slová sú spisovné.`,
        commonMistake: 'Nespisovné sú nárečové a slangové slová. Cudzie a odborné slová môžu byť spisovné.',
        difficulty: 1,
      };
    }
    const w = rng.pick(SLOVNA_ZASOBA.filter((x) => x.neutral));
    const layer = LAYERS[w.layer];
    return {
      prompt: variant.text.replace('{short}', layer.short).replace('{word}', w.word).replace('{replaceWith}', layer.replaceWith!),
      correct: w.neutral![0],
      distractors: [],
      explanation: explainLayer(w),
      commonMistake: LAYER_TIP,
      difficulty: 1,
      answerKind: 'text',
      acceptedAnswers: w.neutral!.slice(1),
    };
  },
};

// ── slovesá ─────────────────────────────────────────────────────────────────

type MoodTense = `ozn-${Tense}` | 'rozk' | 'podm';

const MOOD_TENSE: Record<MoodTense, string> = {
  'ozn-pritomny': 'oznamovací spôsob, prítomný čas',
  'ozn-minuly': 'oznamovací spôsob, minulý čas',
  'ozn-buduci': 'oznamovací spôsob, budúci čas',
  rozk: 'rozkazovací spôsob',
  podm: 'podmieňovací spôsob',
};

const moodTense = (v: VerbForm): MoodTense => (v.mood === 'ozn' ? `ozn-${v.tense!}` : v.mood);

const MOOD_IN: Record<Mood, string> = { ozn: 'oznamovacom', rozk: 'rozkazovacom', podm: 'podmieňovacom' };

const MOOD_WHY: Record<Mood, string> = {
  ozn: 'Oznamovací spôsob oznamuje skutočný dej v prítomnosti, minulosti alebo budúcnosti.',
  rozk: 'Rozkazovací spôsob vyjadruje rozkaz, výzvu alebo prosbu.',
  podm: 'Podmieňovací spôsob vyjadruje dej, ktorý by sa mohol uskutočniť; poznáš ho podľa slova by.',
};

const PERSONS = [1, 2, 3] as const;
const NUMBERS = ['j', 'm'] as const;
const personLabel = (person: number, number: 'j' | 'm') => `${person}. osoba, ${number === 'j' ? 'jednotné' : 'množné'} číslo`;
const PERSON_PRONOUNS: Record<'j' | 'm', string[]> = { j: ['ja', 'ty', 'on, ona, ono'], m: ['my', 'vy', 'oni, ony'] };

const explainVerb = (v: VerbForm) =>
  `„${v.form}“ – ${MOOD_TENSE[moodTense(v)]}, ${personLabel(v.person, v.number)} (${PERSON_PRONOUNS[v.number][v.person - 1]}). ${MOOD_WHY[v.mood]}`;

const VERB_VARIANTS: Variant[] = [
  { id: 'tvar', text: 'Ktoré určenie platí pre sloveso „{form}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'osoba-cislo', text: 'Urči osobu a číslo slovesa „{form}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'veta', text: 'V ktorej vete je sloveso v {mood} spôsobe?', types: ['mc'] },
  { id: 'osoba', text: 'Urči osobu slovesa „{form}“ vo vete: {sentence} Napíš len číslo.', types: ['open'] },
  { id: 'neurcitok', text: 'Napíš neurčitok slovesa „{form}“ z vety: {sentence}', types: ['open'] },
];

const VERB_TIP = 'Osobu a číslo zistíš, ak si k slovesu doplníš zámeno (ja, ty, on, my, vy, oni). Tvar s by je vždy podmieňovací spôsob.';

export const slovesa: MathTemplate = {
  id: 'sjl-slovesa',
  title: 'Slovesá: osoba, číslo, čas, spôsob',
  subject: 'sjl',
  topic: 'slovesa',
  params: `${SLOVESA.length} vlastných viet; pri každom slovesnom tvare je ručne určená osoba, číslo, čas, spôsob a neurčitok`,
  constraints: 'slovesný tvar je vždy celý z vety (aj so som, by, budem); v každej vete sú všetky slovesá v tom istom spôsobe',
  mistakes: 'tvar s by považovaný za minulý čas; rozkazovací spôsob zamenený s prítomným časom; zámena osoby v rovnakom čísle',
  variants: VERB_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VERB_VARIANTS, type));
    if (variant.id === 'veta') {
      const mood = rng.pick(['ozn', 'rozk', 'podm'] as Mood[]);
      const v = rng.pick(SLOVESA.filter((x) => x.mood === mood));
      return {
        prompt: variant.text.replace('{mood}', MOOD_IN[mood]),
        correct: v.sentence,
        distractors: rng.shuffle(SLOVESA.filter((x) => x.mood !== mood)).map((x) => x.sentence),
        explanation: explainVerb(v),
        commonMistake: VERB_TIP,
        difficulty: 1,
      };
    }
    const v = rng.pick(SLOVESA);
    const fill = (text: string) => text.replace('{form}', v.form).replace('{sentence}', v.sentence);
    if (variant.id === 'tvar') {
      const key = moodTense(v);
      return {
        prompt: fill(variant.text),
        correct: MOOD_TENSE[key],
        distractors: rng.shuffle((Object.keys(MOOD_TENSE) as MoodTense[]).filter((k) => k !== key)).map((k) => MOOD_TENSE[k]),
        explanation: explainVerb(v),
        commonMistake: VERB_TIP,
        difficulty: 2,
      };
    }
    if (variant.id === 'osoba-cislo') {
      const all = PERSONS.flatMap((p) => NUMBERS.map((n) => ({ p, n })));
      const close = all.filter(({ p, n }) => (p === v.person) !== (n === v.number));
      const far = all.filter(({ p, n }) => p !== v.person && n !== v.number);
      return {
        prompt: fill(variant.text),
        correct: personLabel(v.person, v.number),
        distractors: [...rng.shuffle(close), ...rng.shuffle(far)].map(({ p, n }) => personLabel(p, n)),
        explanation: explainVerb(v),
        commonMistake: VERB_TIP,
        difficulty: 1,
      };
    }
    if (variant.id === 'osoba') {
      return {
        prompt: fill(variant.text),
        correct: String(v.person),
        distractors: [],
        explanation: explainVerb(v),
        commonMistake: VERB_TIP,
        difficulty: 1,
        answerKind: 'number',
      };
    }
    return {
      prompt: fill(variant.text),
      correct: v.infinitive,
      distractors: [],
      explanation: `Neurčitok je základný tvar slovesa: ${[v.infinitive, ...(v.alsoInfinitive ?? [])].join(' alebo ')}. ${explainVerb(v)}`,
      commonMistake: 'Neurčitok sa končí na -ť alebo -cť (písať, piecť). Zvratné sloveso má v neurčitku aj sa alebo si (smiať sa).',
      difficulty: 2,
      answerKind: 'text',
      acceptedAnswers: v.alsoInfinitive,
    };
  },
};

// ── zámená a číslovky ───────────────────────────────────────────────────────

const lower = (w: string) => w.toLocaleLowerCase('sk');

const PRONOUN_VARIANTS: Variant[] = [
  { id: 'druh-zamena', text: 'Aké je zámeno „{word}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'ktore-zameno', text: 'Ktoré z týchto slov je {kind}?', types: ['mc'] },
  { id: 'druh-cislovky', text: 'Aká je číslovka „{word}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'napis-cislovku', text: 'Urči druh číslovky „{word}“ vo vete: {sentence} Napíš jedno slovo: základná, radová, násobná alebo druhová.', types: ['open'] },
];

export const zamenaCislovky: MathTemplate = {
  id: 'sjl-zamena-cislovky',
  title: 'Druhy zámen a čísloviek',
  subject: 'sjl',
  topic: 'pridavne-mena',
  params: `${ZAMENA.length} zámen a ${CISLOVKY.length} čísloviek vo vlastných vetách, pri každom ručne určený druh`,
  constraints:
    'osobné a privlastňovacie zámená sa nikdy neponúkajú proti sebe (niektoré učebnice ich spájajú); pri neurčitých číslovkách sa neponúka „základná“; otvorená úloha len pri určitých číslovkách',
  mistakes: 'zámena ukazovacieho a opytovacieho zámena; radová a základná číslovka; násobná a druhová číslovka',
  variants: PRONOUN_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(PRONOUN_VARIANTS, type));
    if (variant.id === 'druh-zamena') {
      const z = rng.pick(ZAMENA);
      return {
        prompt: variant.text.replace('{word}', z.word).replace('{sentence}', z.sentence),
        correct: PRONOUN_KINDS[z.kind].label,
        distractors: rng.shuffle(PRONOUN_CONFUSIONS[z.kind]).map((k) => PRONOUN_KINDS[k].label),
        explanation: `„${z.word}“ je ${PRONOUN_KINDS[z.kind].label}. ${PRONOUN_KINDS[z.kind].why}`,
        commonMistake: 'Pýtaj sa, čo zámeno robí: zastupuje osobu, vyjadruje vlastníka, ukazuje, pýta sa, alebo označuje niekoho neurčitého?',
        difficulty: 2,
      };
    }
    if (variant.id === 'ktore-zameno') {
      const z = rng.pick(ZAMENA);
      return {
        prompt: variant.text.replace('{kind}', PRONOUN_KINDS[z.kind].label),
        correct: lower(z.word),
        distractors: rng.shuffle(PRONOUN_CONFUSIONS[z.kind]).map((k) => lower(rng.pick(ZAMENA.filter((x) => x.kind === k)).word)),
        explanation: `„${lower(z.word)}“ je ${PRONOUN_KINDS[z.kind].label}. ${PRONOUN_KINDS[z.kind].why}`,
        commonMistake: 'Pýtaj sa, čo zámeno robí: zastupuje osobu, vyjadruje vlastníka, ukazuje, pýta sa, alebo označuje niekoho neurčitého?',
        difficulty: 2,
      };
    }
    const c = rng.pick(variant.id === 'napis-cislovku' ? CISLOVKY.filter((x) => x.kind !== 'neurcita') : CISLOVKY);
    const prompt = variant.text.replace('{word}', c.word).replace('{sentence}', c.sentence);
    const explanation = `„${c.word}“ je ${NUMERAL_KINDS[c.kind].label}. ${NUMERAL_KINDS[c.kind].why}`;
    const commonMistake = 'Pýtaj sa: koľko? (základná), koľký? (radová), koľkokrát? (násobná), koľkoraký? (druhová).';
    if (variant.id === 'napis-cislovku') {
      return {
        prompt,
        correct: NUMERAL_KINDS[c.kind].short,
        distractors: [],
        explanation,
        commonMistake,
        difficulty: c.kind === 'zakladna' || c.kind === 'radova' ? 1 : 2,
        answerKind: 'text',
        acceptedAnswers: [NUMERAL_KINDS[c.kind].label],
      };
    }
    return {
      prompt,
      correct: NUMERAL_KINDS[c.kind].label,
      distractors: rng.shuffle(NUMERAL_CONFUSIONS[c.kind]).map((k) => NUMERAL_KINDS[k].label),
      explanation,
      commonMistake,
      difficulty: c.kind === 'zakladna' || c.kind === 'radova' ? 1 : 2,
    };
  },
};

// ── druhy viet ──────────────────────────────────────────────────────────────

const simple = DRUHY_VIET.filter((s) => s.intent);
const compound = DRUHY_VIET.filter((s) => s.clauses);
const ALL_INTENTS = Object.keys(INTENTS) as SentenceIntent[];

const LINK_WHY: Record<'priraďovacie' | 'podraďovacie', string> = {
  priraďovacie: 'V priraďovacom súvetí sú vety rovnocenné – ani jedna nezávisí od druhej (spája ich a, ale, preto, alebo aj len čiarka).',
  podraďovacie: 'V podraďovacom súvetí je jedna veta hlavná a druhá vedľajšia – vedľajšia veta závisí od hlavnej a uvádza ju spojka alebo vzťažné slovo (že, lebo, keď, ktorý, kde).',
};

const clauseList = (s: (typeof DRUHY_VIET)[number]) => s.clauses!.map((c) => `„${c}“`).join(', ');

const SENTENCE_VARIANTS: Variant[] = [
  { id: 'zamer', text: 'Aká je veta podľa zámeru hovoriaceho? {sentence}', types: ['mc'] },
  { id: 'zamer-napis', text: 'Urči druh vety podľa zámeru hovoriaceho: {sentence} Napíš názov druhu vety.', types: ['open'] },
  { id: 'suvetie', text: 'Ktorá z viet je súvetie?', types: ['mc'] },
  { id: 'jednoducha', text: 'Ktorá z viet je jednoduchá veta?', types: ['mc'] },
  { id: 'pocet', text: 'Z koľkých jednoduchých viet sa skladá súvetie? {sentence} Odpoveď napíš číslom.', types: ['open'] },
  { id: 'typ', text: 'Urči druh súvetia (priraďovacie – podraďovacie): {sentence} Napíš jedno slovo.', types: ['open'] },
];

const SENTENCE_TIP = 'Spojka a ešte neznamená súvetie. Súvetie má aspoň dva vetné základy – rozhoduje, či sa spájajú celé vety, alebo len viac prísudkov či podmetov jednej vety.';

export const druhyViet: MathTemplate = {
  id: 'sjl-druhy-viet',
  title: 'Druhy viet, jednoduchá veta a súvetie',
  subject: 'sjl',
  topic: 'druhy-viet',
  params: `${simple.length} jednoduchých viet s ručne určeným zámerom hovoriaceho (pri niektorých vysvetlenie, prečo nie sú súvetím) a ${compound.length} súvetí rozpísaných na vety`,
  constraints: 'zámer hovoriaceho len pri jednoduchých vetách; priraďovacie a podraďovacie len pri súvetiach z dvoch viet',
  mistakes: 'viacnásobný prísudok alebo podmet považovaný za súvetie; zámena rozkazovacej a zvolacej vety (obe môžu mať výkričník)',
  variants: SENTENCE_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(SENTENCE_VARIANTS, type));
    if (variant.id === 'zamer' || variant.id === 'zamer-napis') {
      const s = rng.pick(simple);
      const intent = INTENTS[s.intent!];
      const base = {
        prompt: variant.text.replace('{sentence}', s.text),
        correct: intent.label,
        explanation: `Je to ${intent.label} veta. ${intent.why}`,
        commonMistake: 'Výkričník majú zvolacie, rozkazovacie aj želacie vety – rozhoduje, či veta vyjadruje cit, výzvu, alebo želanie.',
        difficulty: 1 as const,
      };
      if (variant.id === 'zamer-napis') {
        return { ...base, distractors: [], answerKind: 'text', acceptedAnswers: [`${intent.label} veta`] };
      }
      return { ...base, distractors: rng.shuffle(ALL_INTENTS.filter((i) => i !== s.intent)).map((i) => INTENTS[i].label) };
    }
    if (variant.id === 'suvetie') {
      const s = rng.pick(compound);
      const tricky = simple.filter((x) => x.note);
      return {
        prompt: variant.text,
        correct: s.text,
        distractors: [...rng.shuffle(tricky), ...rng.shuffle(simple.filter((x) => !x.note))].map((x) => x.text),
        explanation: `Súvetie sa skladá z viet: ${clauseList(s)}. Ostatné sú jednoduché vety.`,
        commonMistake: SENTENCE_TIP,
        // A trap (simple sentences with commas), not several steps.
        difficulty: 2,
      };
    }
    if (variant.id === 'jednoducha') {
      const s = rng.pick(simple);
      return {
        prompt: variant.text,
        correct: s.text,
        distractors: rng.shuffle(compound).map((x) => x.text),
        explanation: `${s.note ?? 'Má jeden vetný základ, preto je to jednoduchá veta.'} Ostatné vety sú súvetia – skladajú sa z dvoch alebo viacerých viet.`,
        commonMistake: SENTENCE_TIP,
        difficulty: 2,
      };
    }
    if (variant.id === 'pocet') {
      const s = rng.pick(compound);
      return {
        prompt: variant.text.replace('{sentence}', s.text),
        correct: String(s.clauses!.length),
        distractors: [],
        explanation: `Počet jednoduchých viet: ${s.clauses!.length} – ${clauseList(s)}.`,
        commonMistake: 'Súvetie má toľko viet, koľko má vetných základov. Viac prísudkov toho istého podmetu je stále jedna veta.',
        difficulty: 2,
        answerKind: 'number',
      };
    }
    const s = rng.pick(compound.filter((x) => x.link));
    return {
      prompt: variant.text.replace('{sentence}', s.text),
      correct: s.link!,
      distractors: [],
      explanation: `Súvetie je ${s.link} – vety: ${clauseList(s)}. ${LINK_WHY[s.link!]}`,
      commonMistake: 'Ak sa na jednu vetu dá opýtať z druhej (Čo myslím? – že zajtra bude pršať), ide o podraďovacie súvetie.',
      difficulty: 2,
      answerKind: 'text',
      acceptedAnswers: [`${s.link} súvetie`],
    };
  },
};

// ── podstatné mená ──────────────────────────────────────────────────────────

const ALL_CASES = Object.keys(CASES) as Case[];
const ALL_GENDERS = Object.keys(GENDERS) as Gender[];
const genderGroup = (g: Gender) => (g === 'z' || g === 's' ? g : 'm');

const explainNoun = (n: NounInSentence) =>
  `${n.ask}. Podstatné meno „${n.word}“ je v ${CASES[n.case].number}. páde – ${CASES[n.case].name} (${CASES[n.case].question}). ` +
  `Základný tvar: ${n.lemma}, ${GENDERS[n.gender]}, vzor ${n.pattern}.`;

const NOUN_VARIANTS: Variant[] = [
  { id: 'pad', text: 'V akom páde je podstatné meno „{word}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'pad-napis', text: 'Urči pád podstatného mena „{word}“ vo vete: {sentence} Napíš názov pádu.', types: ['open'] },
  { id: 'rod', text: 'Aký rod má podstatné meno „{lemma}“?', types: ['mc'] },
  { id: 'vzor', text: 'Podľa ktorého vzoru sa skloňuje podstatné meno „{lemma}“?', types: ['mc'] },
  { id: 'vzor-napis', text: 'Podľa ktorého vzoru sa skloňuje podstatné meno „{lemma}“? Napíš názov vzoru.', types: ['open'] },
];

const NOUN_TIP = 'Pád zistíš pádovou otázkou položenou z vety. Vzor určíš podľa rodu a zakončenia v 1. páde.';

export const podstatneMena: MathTemplate = {
  id: 'sjl-podstatne-mena',
  title: 'Podstatné mená: rod, pád, vzor',
  subject: 'sjl',
  topic: 'podstatne-mena',
  params: `${PODSTATNE_MENA.length} podstatných mien vo vlastných vetách; pri každom ručne určený rod, číslo, pád, vzor a pádová otázka`,
  constraints: 'pri vzore sú nesprávne možnosti najprv vzory toho istého rodu',
  mistakes: 'zámena nominatívu a akuzatívu; zámena vzorov toho istého rodu (dub – stroj, žena – ulica, mesto – srdce); životné a neživotné',
  variants: NOUN_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(NOUN_VARIANTS, type));
    const n = rng.pick(PODSTATNE_MENA);
    const prompt = variant.text.replace('{word}', n.word).replace('{sentence}', n.sentence).replace('{lemma}', n.lemma);
    const base = { prompt, explanation: explainNoun(n), commonMistake: NOUN_TIP };
    if (variant.id === 'pad') {
      return { ...base, correct: CASES[n.case].name, distractors: rng.shuffle(ALL_CASES.filter((c) => c !== n.case)).map((c) => CASES[c].name), difficulty: 2 };
    }
    if (variant.id === 'pad-napis') {
      const c = CASES[n.case];
      return {
        ...base,
        correct: c.name,
        distractors: [],
        difficulty: 2,
        answerKind: 'text',
        acceptedAnswers: [`${c.number}. pád`, `${c.number} pád`, `${c.ordinal} pád`],
      };
    }
    if (variant.id === 'rod') {
      return {
        ...base,
        correct: GENDERS[n.gender],
        distractors: rng.shuffle(ALL_GENDERS.filter((g) => g !== n.gender)).map((g) => GENDERS[g]),
        explanation: `${n.lemma}: ${GENDERS[n.gender]} (vzor ${n.pattern}).`,
        difficulty: 1,
      };
    }
    const sameGender = PATTERNS_BY_GENDER[genderGroup(n.gender)].filter((p) => p !== n.pattern);
    const explanation = `${n.lemma}: ${GENDERS[n.gender]}, vzor ${n.pattern}.`;
    if (variant.id === 'vzor') {
      return { ...base, correct: n.pattern, distractors: rng.shuffle(sameGender), explanation, difficulty: 2 };
    }
    return { ...base, correct: n.pattern, distractors: [], explanation, difficulty: 2, answerKind: 'text' };
  },
};

// ── prídavné mená ───────────────────────────────────────────────────────────

const ALL_ADJ_KINDS = Object.keys(ADJ_KINDS) as AdjKind[];
const ALL_ADJ_PATTERNS = Object.keys(ADJ_PATTERNS) as AdjPattern[];
const graded = PRIDAVNE_MENA.filter((a) => a.degree);
/** The adjective out of its sentence: lower case, unless it comes from a name (Petrova). */
const adjWord = (a: AdjInSentence) => (a.fromName ? a.word : lower(a.word));

const explainAdj = (a: AdjInSentence) =>
  `„${a.word}“ je ${ADJ_KINDS[a.kind].label} prídavné meno${a.degree ? ` v ${a.degree}. stupni` : ''}, vzor ${a.pattern}. ${ADJ_KINDS[a.kind].why}`;

const ADJ_VARIANTS: Variant[] = [
  { id: 'druh', text: 'Ktoré z týchto prídavných mien je {kind}?', types: ['mc'] },
  { id: 'druh-napis', text: 'Urči druh prídavného mena „{word}“ vo vete: {sentence} Napíš jedno slovo: akostné, vzťahové alebo privlastňovacie.', types: ['open'] },
  { id: 'vzor', text: 'Podľa ktorého vzoru sa skloňuje prídavné meno „{word}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'stupen-veta', text: 'V ktorej vete je prídavné meno v {degree}. stupni?', types: ['mc'] },
  { id: 'stupen-tvar', text: 'Ktorý tvar je 2. stupeň prídavného mena „{base}“?', types: ['mc'] },
  { id: 'stupen-napis', text: 'Napíš {degree}. stupeň prídavného mena „{base}“.', types: ['open'] },
];

export const pridavneMena: MathTemplate = {
  id: 'sjl-pridavne-mena',
  title: 'Prídavné mená: druh, vzor, stupňovanie',
  subject: 'sjl',
  topic: 'pridavne-mena',
  params: `${PRIDAVNE_MENA.length} prídavných mien vo vlastných vetách (druh, vzor, stupeň) a ${STUPNOVANIE.length} prídavných mien so všetkými stupňami a typickým chybným tvarom`,
  constraints: 'všetky stupne aj chybné tvary sú ručne vypísané v tabuľke; vo vetách s akostným prídavným menom nie je iné prídavné meno',
  mistakes: '2. a 3. stupeň sa skloňuje podľa vzoru cudzí, nie pekný; nepravidelné stupňovanie (dobrý – lepší); zámena akostného a vzťahového prídavného mena',
  variants: ADJ_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(ADJ_VARIANTS, type));
    if (variant.id === 'druh') {
      const kind = rng.pick(ALL_ADJ_KINDS);
      const a = rng.pick(PRIDAVNE_MENA.filter((x) => x.kind === kind));
      return {
        prompt: variant.text.replace('{kind}', ADJ_KINDS[kind].label),
        correct: adjWord(a),
        distractors: rng.shuffle(PRIDAVNE_MENA.filter((x) => x.kind !== kind)).map(adjWord),
        explanation: explainAdj(a),
        commonMistake: 'Akostné prídavné meno sa dá stupňovať (vysoký – vyšší), vzťahové nie (drevený). Privlastňovacie odpovedá na otázku čí?',
        difficulty: 2,
      };
    }
    if (variant.id === 'stupen-veta') {
      const a = rng.pick(graded);
      return {
        prompt: variant.text.replace('{degree}', String(a.degree)),
        correct: a.sentence,
        distractors: rng.shuffle(graded.filter((x) => x.degree !== a.degree)).map((x) => x.sentence),
        explanation: explainAdj(a),
        commonMistake: '1. stupeň je základný tvar (vysoký), 2. stupeň vyjadruje viac (vyšší), 3. stupeň najviac (najvyšší).',
        difficulty: 1,
      };
    }
    if (variant.id === 'stupen-tvar' || variant.id === 'stupen-napis') {
      const c = rng.pick(STUPNOVANIE);
      const degree = variant.id === 'stupen-tvar' ? 2 : rng.pick([2, 3]);
      const correct = degree === 2 ? c.comparative : c.superlative;
      const explanation = `${c.base} – ${c.comparative} – ${c.superlative}.`;
      const commonMistake = 'Niektoré prídavné mená sa stupňujú nepravidelne: dobrý – lepší, zlý – horší, veľký – väčší, malý – menší.';
      if (variant.id === 'stupen-napis') {
        return {
          prompt: variant.text.replace('{degree}', String(degree)).replace('{base}', c.base),
          correct,
          distractors: [],
          explanation,
          commonMistake,
          difficulty: 1,
          answerKind: 'text',
        };
      }
      return {
        prompt: variant.text.replace('{base}', c.base),
        correct,
        distractors: [c.wrong, c.superlative, c.base],
        explanation: `${explanation} Tvar „${c.wrong}“ neexistuje.`,
        commonMistake,
        difficulty: 2,
      };
    }
    const a = rng.pick(PRIDAVNE_MENA);
    const prompt = variant.text.replace('{word}', a.word).replace('{sentence}', a.sentence);
    if (variant.id === 'druh-napis') {
      return {
        prompt,
        correct: ADJ_KINDS[a.kind].label,
        distractors: [],
        explanation: explainAdj(a),
        commonMistake: 'Akostné prídavné meno sa dá stupňovať (vysoký – vyšší), vzťahové nie (drevený). Privlastňovacie odpovedá na otázku čí?',
        difficulty: 2,
        answerKind: 'text',
      };
    }
    return {
      prompt,
      correct: a.pattern,
      distractors: rng.shuffle(ALL_ADJ_PATTERNS.filter((p) => p !== a.pattern)),
      explanation: `„${a.word}“ – vzor ${a.pattern}. ${ADJ_PATTERNS[a.pattern]}`,
      commonMistake: 'Pozor: 2. a 3. stupeň (vyšší, najlepší) sa skloňuje podľa vzoru cudzí, aj keď 1. stupeň (vysoký) má vzor pekný.',
      difficulty: a.degree && a.degree > 1 ? 3 : 2,
    };
  },
};

// ── vetné členy: predmet, príslovkové určenie, prívlastok ───────────────────

const ALL_PARTS = Object.keys(SENTENCE_PARTS) as SentencePart[];
const ALL_ADVERBIALS = Object.keys(ADVERBIALS) as AdverbialKind[];

const explainPart = (p: PartInSentence) => {
  const what = p.adverbial
    ? `${ADVERBIALS[p.adverbial].label} (${ADVERBIALS[p.adverbial].questions}).`
    : p.attribute
      ? `${ATTRIBUTES[p.attribute].label}. ${ATTRIBUTES[p.attribute].why}`
      : `${SENTENCE_PARTS[p.member].label}. ${SENTENCE_PARTS[p.member].why}`;
  return `${p.ask}. „${p.part}“ je ${what}`;
};

/** Members that occur exactly once among the marked parts of a sentence. */
const uniqueParts = (sentence: string) => {
  const parts = VETNE_CLENY.filter((p) => p.sentence === sentence);
  return parts.filter((p) => parts.filter((q) => q.member === p.member).length === 1);
};

const PART_TIP = 'Pýtaj sa z vety: predmet odpovedá na pádové otázky (koho? čo? komu? s kým?), príslovkové určenie na okolnosti (kde? kedy? ako? prečo?), prívlastok na otázky aký? ktorý? čí?';

const MEMBER_VARIANTS: Variant[] = [
  { id: 'clen', text: 'Ktorým vetným členom je „{part}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'ktora-cast', text: 'Ktorá časť vety je {member}? {sentence}', types: ['mc'] },
  { id: 'pu', text: 'Aké príslovkové určenie je „{part}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'pu-napis', text: 'Urči druh príslovkového určenia „{part}“ vo vete: {sentence} Napíš jedno slovo (miesta, času, spôsobu alebo príčiny).', types: ['open'] },
  { id: 'privlastok', text: 'Urči druh prívlastku „{part}“ vo vete: {sentence} Napíš jedno slovo (zhodný alebo nezhodný).', types: ['open'] },
];

export const vetneClenyRozvite: MathTemplate = {
  id: 'sjl-vetne-cleny-rozvite',
  title: 'Predmet, príslovkové určenie, prívlastok',
  subject: 'sjl',
  topic: 'vetne-cleny',
  params: `${VETNE_CLENY.length} vyznačených častí vlastných viet; pri každej ručne určený vetný člen, druh príslovkového určenia alebo prívlastku a otázka`,
  constraints: '„Ktorá časť vety je …“ len pri vetných členoch, ktoré sú medzi vyznačenými časťami vety jediné',
  mistakes: 'predmet s predložkou považovaný za príslovkové určenie (pomohli s úlohou); nezhodný prívlastok považovaný za predmet; podmet za slovesom',
  variants: MEMBER_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(MEMBER_VARIANTS, type));
    if (variant.id === 'ktora-cast') {
      const { p, others } = retry(() => {
        const unique = uniqueParts(rng.pick(VETNE_CLENY).sentence);
        const p = unique.length ? rng.pick(unique) : null;
        const others = p ? VETNE_CLENY.filter((q) => q.sentence === p.sentence && q.member !== p.member) : [];
        return p && others.length >= 3 ? { p, others } : null;
      });
      return {
        prompt: variant.text.replace('{member}', SENTENCE_PARTS[p.member].label).replace('{sentence}', p.sentence),
        correct: p.part,
        distractors: rng.shuffle(others).map((q) => q.part),
        explanation: explainPart(p),
        commonMistake: PART_TIP,
        difficulty: 2,
      };
    }
    const pool =
      variant.id === 'pu' || variant.id === 'pu-napis'
        ? VETNE_CLENY.filter((p) => p.adverbial)
        : variant.id === 'privlastok'
          ? VETNE_CLENY.filter((p) => p.attribute)
          : VETNE_CLENY;
    const p = rng.pick(pool);
    const prompt = variant.text.replace('{part}', p.part).replace('{sentence}', p.sentence);
    const base = { prompt, explanation: explainPart(p), commonMistake: PART_TIP };
    if (variant.id === 'clen') {
      return { ...base, correct: SENTENCE_PARTS[p.member].label, distractors: rng.shuffle(ALL_PARTS.filter((m) => m !== p.member)).map((m) => SENTENCE_PARTS[m].label), difficulty: 2 };
    }
    if (variant.id === 'pu') {
      return {
        ...base,
        correct: ADVERBIALS[p.adverbial!].label,
        distractors: rng.shuffle(ALL_ADVERBIALS.filter((k) => k !== p.adverbial)).map((k) => ADVERBIALS[k].label),
        difficulty: 2,
      };
    }
    if (variant.id === 'pu-napis') {
      const a = ADVERBIALS[p.adverbial!];
      return { ...base, correct: a.short, distractors: [], difficulty: 2, answerKind: 'text', acceptedAnswers: [a.label] };
    }
    const at = ATTRIBUTES[p.attribute!];
    return { ...base, correct: at.short, distractors: [], difficulty: 2, answerKind: 'text', acceptedAnswers: [at.label] };
  },
};

export const SJL_GENERATORS: MathTemplate[] = [
  vybraneSlova,
  koncovky,
  spodobovanie,
  velkePismena,
  interpunkcia,
  synonyma,
  frazeologizmy,
  slovnaZasoba,
  tvorenieSlov,
  slovneDruhy,
  podstatneMena,
  pridavneMena,
  zamenaCislovky,
  slovesa,
  vetneCleny,
  vetneClenyRozvite,
  druhyViet,
  ...FORM_GENERATORS,
  ...GRAMMAR_GENERATORS,
  ...SNIPPET_GENERATORS,
  ...LITERATURE_GENERATORS,
];

