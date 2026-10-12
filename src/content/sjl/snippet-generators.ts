/**
 * SJL literature and vocabulary generators in the style of the real test: the genre recognised
 * from a snippet (not defined), the proverb that fits a fable, the narrator (ich- or er-form) and
 * words in context (synonym, antonym, a word with a given meaning). They only combine the
 * hand-written lists in snippet-lists.ts and the proverbs in word-lists.ts.
 */
import { variantsFor, type MathTemplate, type Variant } from '../math/template';
import { BAJKY, GENRES, ROZPRAVAC_UKAZKY, SLOVA_VO_VETE, UKAZKY_ZANROV, type GenreKey } from './snippet-lists';
import { FRAZEOLOGIZMY } from './word-lists';

const keysOf = <K extends string>(r: Record<K, unknown>) => Object.keys(r) as K[];

// ── literárny žáner z ukážky ────────────────────────────────────────────────

const GENRE_KEYS = keysOf(GENRES);

/** Other genres, those of the same group (the real confusions) first. */
const otherGenres = (g: GenreKey, shuffle: <T>(items: readonly T[]) => T[]) => {
  const others = GENRE_KEYS.filter((k) => k !== g);
  return [...shuffle(others.filter((k) => GENRES[k].group === GENRES[g].group)), ...shuffle(others.filter((k) => GENRES[k].group !== GENRES[g].group))];
};

const ZANRE_VARIANTS: Variant[] = [
  { id: 'urci', text: 'Do ktorého literárneho žánru patrí ukážka? {text}', types: ['mc'] },
  { id: 'ktora', text: 'Ktorá ukážka je {name}?', types: ['mc'] },
  { id: 'znak', text: 'Podľa čoho poznáš, že ukážka je {name}? {text}', types: ['mc'] },
  { id: 'napis', text: 'Do ktorého literárneho žánru patrí ukážka? {text} Napíš názov žánru.', types: ['open'] },
];

export const zanreUkazky: MathTemplate = {
  id: 'sjl-zanre-ukazky',
  title: 'Literárny žáner podľa ukážky',
  subject: 'sjl',
  topic: 'literarne-zanre',
  params: `${UKAZKY_ZANROV.length} vlastných krátkych ukážok ${GENRE_KEYS.length} žánrov – aj báj, legenda, aforizmus, pranostika, porekadlo, detektívka, vedecko-fantastická a vedecko-populárna literatúra, životopis, cestopis, denník`,
  constraints: 'ukážka nikdy neobsahuje názov svojho žánru; nesprávne možnosti sú najprv žánre, ktoré sa zamieňajú (rozprávka – povesť – legenda – báj, príslovie – porekadlo – pranostika)',
  mistakes: 'zámena povesti a legendy, bájky a báje, príslovia a porekadla, aforizmu a príslovia, ódy a elégie, cestopisu a denníka',
  variants: ZANRE_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(ZANRE_VARIANTS, type));
    const u = rng.pick(UKAZKY_ZANROV);
    const g = GENRES[u.genre];
    const others = otherGenres(u.genre, rng.shuffle);
    const base = {
      explanation: `Je to ${g.name}. ${g.feature}`,
      commonMistake: 'Pýtaj sa: O kom ukážka rozpráva (bohovia, svätec, zvieratá, skutočné miesto)? Má pointu, ponaučenie, dátum? Je oslavná alebo smutná?',
      item: u.text,
    };
    if (variant.id === 'ktora') {
      // Wrong options: snippets of the confusable genres.
      const wrong = others.flatMap((k) => rng.shuffle(UKAZKY_ZANROV.filter((x) => x.genre === k)).slice(0, 1)).map((x) => x.text);
      return { ...base, prompt: variant.text.replace('{name}', g.name), correct: u.text, distractors: wrong, difficulty: 2 };
    }
    if (variant.id === 'znak') {
      return {
        ...base,
        prompt: variant.text.replace('{name}', g.name).replace('{text}', u.text),
        correct: g.feature,
        distractors: others.map((k) => GENRES[k].feature),
        difficulty: 3,
      };
    }
    if (variant.id === 'napis') {
      return { ...base, prompt: variant.text.replace('{text}', u.text), correct: g.name, distractors: [], difficulty: 3, answerKind: 'text', acceptedAnswers: g.also };
    }
    return { ...base, prompt: variant.text.replace('{text}', u.text), correct: g.name, distractors: others.map((k) => GENRES[k].name), difficulty: 2 };
  },
};

// ── ponaučenie bájky ────────────────────────────────────────────────────────

const PRISLOVIA = FRAZEOLOGIZMY.filter((p) => p.kind === 'príslovie');
const plain = (text: string) => text.replace(/[[\]]/g, '');

const BAJKY_VARIANTS: Variant[] = [
  { id: 'prislovie', text: 'Ktoré príslovie najlepšie vystihuje ponaučenie z bájky? {text}', types: ['mc'] },
  { id: 'koniec', text: 'Ktoré príslovie by sa hodilo ako ponaučenie na koniec bájky? {text}', types: ['mc'] },
  { id: 'dopln', text: 'Ponaučenie z bájky vystihuje príslovie. Doplň do neho chýbajúce slovo. {text} Príslovie: „{gap}“', types: ['open'] },
];

export const bajkyPrislovia: MathTemplate = {
  id: 'sjl-bajky-prislovia',
  title: 'Ponaučenie z bájky a príslovie',
  subject: 'sjl',
  topic: 'frazeologizmy',
  params: `${BAJKY.length} vlastných krátkych bájok (motívy ľudových a Ezopových bájok), ku každej príslovie zo zoznamu`,
  constraints: 'nesprávne možnosti sú príslovia, ktoré k bájke nepasujú – príslovia s podobným významom (pole alsoFits a skupina príslovia) sa nikdy neponúkajú',
  mistakes: 'príslovie vybrané podľa jedného slova z bájky (jama, med), nie podľa ponaučenia',
  variants: BAJKY_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(BAJKY_VARIANTS, type));
    const b = rng.pick(BAJKY);
    const right = PRISLOVIA.find((p) => plain(p.text) === b.proverb)!;
    const excluded = new Set([b.proverb, ...(b.alsoFits ?? [])]);
    const wrong = rng.shuffle(PRISLOVIA.filter((p) => !excluded.has(plain(p.text)) && (!right.group || p.group !== right.group))).map((p) => plain(p.text));
    const base = {
      explanation: `Príslovie „${b.proverb}“ znamená: ${right.meaning}`,
      commonMistake: 'Najprv si povedz vlastnými slovami, čo sa postava naučila, a potom hľadaj príslovie s rovnakým významom.',
      item: b.text,
    };
    if (variant.id === 'dopln') {
      const missing = /\[([^\]]+)\]/.exec(right.text)![1];
      return {
        ...base,
        prompt: variant.text.replace('{text}', b.text).replace('{gap}', right.text.replace(/\[[^\]]+\]/, '___')),
        correct: missing,
        distractors: [],
        difficulty: 2,
        answerKind: 'text',
        acceptedAnswers: right.accepted,
      };
    }
    return { ...base, prompt: variant.text.replace('{text}', b.text), correct: b.proverb, distractors: wrong, difficulty: 2 };
  },
};

// ── rozprávač: ich-forma a er-forma ─────────────────────────────────────────

const FORM_OPTIONS = {
  ich: 'Rozpráva ho jedna z postáv v 1. osobe (ich-forma, ja-rozprávanie).',
  er: 'Rozpráva ho rozprávač mimo deja v 3. osobe (er-forma, on-rozprávanie).',
};
const FORM_WRONG = [
  'Rozprávač je jednou z postáv, ale o sebe hovorí v 3. osobe (er-forma).',
  'Príbeh nemá rozprávača, tvoria ho len repliky postáv ako v dráme.',
];
const FORM_WHY =
  'Spôsob rozprávania určíš podľa rozprávača, nie podľa priamej reči: aj v er-forme môže postava povedať „ja“. Ich-forma: rozprávač je postavou a hovorí o sebe (som dobehol). Er-forma: rozprávač stojí mimo príbehu (Tomáš otvoril).';

const ROZPRAVAC_VARIANTS: Variant[] = [
  { id: 'kto', text: 'Kto rozpráva príbeh v ukážke? {text}', types: ['mc'] },
  { id: 'podla', text: 'Na základe ktorej časti ukážky sa dá určiť spôsob rozprávania (ich-forma alebo er-forma)? {text}', types: ['mc'] },
  { id: 'napis', text: 'Je ukážka napísaná v ich-forme, alebo v er-forme? {text} Napíš ich-forma alebo er-forma.', types: ['open'] },
];

export const rozpravac: MathTemplate = {
  id: 'sjl-rozpravac',
  title: 'Rozprávač: ich-forma a er-forma',
  subject: 'sjl',
  topic: 'struktura-diela',
  params: `${ROZPRAVAC_UKAZKY.length} vlastných krátkych ukážok, polovica v ich-forme, polovica v er-forme (aj s priamou rečou v 1. osobe)`,
  constraints: 'forma aj časť, podľa ktorej sa dá určiť, sú ručne určené; nesprávne časti sú z tej istej ukážky',
  mistakes: 'forma určená podľa priamej reči („Ja som tu chytal ryby“) namiesto podľa rozprávača',
  variants: ROZPRAVAC_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(ROZPRAVAC_VARIANTS, type));
    const u = rng.pick(ROZPRAVAC_UKAZKY);
    const label = u.form === 'ich' ? 'ich-forma' : 'er-forma';
    const base = {
      explanation: `Ukážka je napísaná v ${u.form === 'ich' ? 'ich-forme' : 'er-forme'} – prezrádza to „${u.clue}“. ${FORM_WHY}`,
      commonMistake: 'Priamu reč (v úvodzovkách) pri určovaní rozprávača vynechaj – rozhoduje, ako sa rozpráva mimo nej.',
      item: u.text,
    };
    if (variant.id === 'napis') {
      return {
        ...base,
        prompt: variant.text.replace('{text}', u.text),
        correct: label,
        distractors: [],
        difficulty: 2,
        answerKind: 'text',
        acceptedAnswers: u.form === 'ich' ? ['ich forma', 'v ich-forme', 'ja-rozprávanie', 'ja rozprávanie'] : ['er forma', 'v er-forme', 'on-rozprávanie', 'on rozprávanie'],
      };
    }
    if (variant.id === 'podla') {
      return { ...base, prompt: variant.text.replace('{text}', u.text), correct: u.clue, distractors: rng.shuffle(u.others), difficulty: 3 };
    }
    return {
      ...base,
      prompt: variant.text.replace('{text}', u.text),
      correct: FORM_OPTIONS[u.form],
      distractors: [FORM_OPTIONS[u.form === 'ich' ? 'er' : 'ich'], ...FORM_WRONG],
      difficulty: 2,
    };
  },
};

// ── slová v kontexte ────────────────────────────────────────────────────────

/** Short or very common words are not offered as wrong options. */
const STOP = new Set(['bola', 'bolo', 'mala', 'pred', 'počas', 'hneď', 'vždy', 'veľa', 'veľmi', 'nášho', 'svojho', 'ktorý', 'ktorá', 'celou']);
const contentWords = (sentence: string, except: string) =>
  sentence
    .replace(/[.,!?;:„“]/g, '')
    .split(' ')
    .filter((w) => w.length > 3 && w !== except && !STOP.has(w.toLowerCase()));

const SLOVA_VARIANTS: Variant[] = [
  { id: 'vypis', text: 'Vypíš z vety {what}: {sentence}', types: ['open'] },
  { id: 'vyber', text: 'Ktoré slovo z vety je {which}? {sentence}', types: ['mc'] },
  { id: 'nahrad', text: 'Ktorým slovom možno nahradiť slovo „{answer}“ vo vete tak, aby sa nezmenil jej význam? {sentence}', types: ['mc'] },
];

const what = (w: (typeof SLOVA_VO_VETE)[number]) =>
  w.kind === 'synonymum' ? `synonymum slova „${w.of}“` : w.kind === 'antonymum' ? `antonymum slova „${w.of}“` : `slovo s významom „${w.of}“`;
const which = (w: (typeof SLOVA_VO_VETE)[number]) =>
  w.kind === 'synonymum' ? `synonymom slova „${w.of}“` : w.kind === 'antonymum' ? `antonymom slova „${w.of}“` : `slovom s významom „${w.of}“`;

export const slovaVoVete: MathTemplate = {
  id: 'sjl-slova-vo-vete',
  title: 'Synonymá, antonymá a význam slov vo vete',
  subject: 'sjl',
  topic: 'synonyma',
  params: `${SLOVA_VO_VETE.length} vlastných viet; žiak hľadá synonymum, antonymum alebo slovo s daným významom (často cudzie slovo: kolekcia, experiment, atmosféra)`,
  constraints: 'hľadané slovo je vo vete ručne vyznačené; nesprávne možnosti sú ostatné plnovýznamové slová vety alebo slová, ktoré menia význam vety',
  mistakes: 'zámena synonyma a antonyma; slovo príbuzné tematicky, ale s iným významom',
  variants: SLOVA_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(SLOVA_VARIANTS, type));
    const pool = variant.id === 'nahrad' ? SLOVA_VO_VETE.filter((w) => w.replace) : SLOVA_VO_VETE;
    const w = rng.pick(pool);
    const kindWhy = { synonymum: 'Synonymá majú rovnaký alebo podobný význam', antonymum: 'Antonymá majú opačný význam', vyznam: 'Slovo vo vete má práve tento význam' }[w.kind];
    const base = {
      explanation: `${kindWhy}: ${w.kind === 'vyznam' ? `${w.answer} – ${w.of}` : `${w.of} – ${w.answer}`}.`,
      commonMistake: 'Dosaď slovo do vety namiesto pôvodného a over, či veta znamená to isté (synonymum), alebo opak (antonymum).',
      item: w.sentence,
    };
    if (variant.id === 'nahrad') {
      return {
        ...base,
        explanation: `${w.answer} – ${w.replace}: majú rovnaký význam, veta sa nezmení. Ostatné slová by zmenili význam vety.`,
        prompt: variant.text.replace('{answer}', w.answer).replace('{sentence}', w.sentence),
        correct: w.replace!,
        distractors: rng.shuffle(w.wrong!),
        difficulty: 2,
      };
    }
    if (variant.id === 'vyber') {
      // The longest other words of the sentence, so the answer (often a long foreign word) doesn't stand out.
      const others = contentWords(w.sentence, w.answer).sort((a, b) => b.length - a.length).slice(0, 3);
      return { ...base, prompt: variant.text.replace('{which}', which(w)).replace('{sentence}', w.sentence), correct: w.answer, distractors: rng.shuffle(others), difficulty: 2 };
    }
    return {
      ...base,
      prompt: variant.text.replace('{what}', what(w)).replace('{sentence}', w.sentence),
      correct: w.answer,
      distractors: [],
      difficulty: 3,
      answerKind: 'text',
      acceptedAnswers: w.accepted,
    };
  },
};

export const SNIPPET_GENERATORS: MathTemplate[] = [zanreUkazky, bajkyPrislovia, rozpravac, slovaVoVete];
