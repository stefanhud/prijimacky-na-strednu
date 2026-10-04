/**
 * SJL generators. They only combine the hand-written lists in word-lists.ts – no Slovak word
 * form is ever built by a rule. The only changes the code makes are deliberate mistakes:
 * swapping i↔y (í↔ý) at the marked letter, and switching a capital letter in a name.
 */
import type { Difficulty } from '../types';
import type { Rng } from '../math/rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../math/template';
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
  type IySentence,
  type WordClass,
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
        difficulty: 2,
        answerKind: 'text',
      };
    }
    return {
      prompt: variant.text,
      correct: pair.wrong,
      distractors: pickOthers(rng, SPODOBOVANIE, pair, 3).map((p) => p.correct),
      explanation,
      commonMistake: 'Nepíš podľa toho, ako slovo počuješ. Pomôže príbuzné slovo alebo iný tvar (chlieb – chleba).',
      difficulty: 2,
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
        difficulty: 2,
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
        difficulty: 2,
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
        difficulty: subject ? 2 : 3,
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
      difficulty: asksSubject ? 2 : 1,
      answerKind: 'text',
    };
  },
};

export const SJL_GENERATORS: MathTemplate[] = [
  vybraneSlova,
  koncovky,
  spodobovanie,
  velkePismena,
  synonyma,
  tvorenieSlov,
  slovneDruhy,
  vetneCleny,
];

