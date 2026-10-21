/**
 * SJL grammar generators in the style of the real test: comparing words in context, patterns of
 * noun forms, pomnožné and nesklonné nouns, osobné vs. privlastňovacie „jej/ich“, prisudzovací
 * sklad, prístavok, jednočlenné vety, slabikotvorné spoluhlásky, spodobovanie in pronunciation and
 * particles. They only combine the hand-written lists in grammar-lists.ts.
 */
import type { Rng } from '../math/rng';
import { variantsFor, type MathTemplate, type Variant } from '../math/template';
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
  type NounForm,
  type WordInContext,
} from './grammar-lists';
import { PATTERNS_BY_GENDER, WORD_CLASS_NAMES, type NounPattern } from './word-lists';

const pickN = <T>(rng: Rng, items: readonly T[], count: number) => rng.shuffle(items).slice(0, count);

// ── slovné druhy v kontexte ─────────────────────────────────────────────────

/** „domov“ – Po vyučovaní sme išli rovno domov. */
const showWord = (w: WordInContext) => `„${w.word}“ – ${w.sentence}`;

const DRUHY_VARIANTS: Variant[] = [
  { id: 'rovnaky', text: 'V ktorej možnosti je slovo v úvodzovkách rovnakým slovným druhom ako slovo „{word}“ vo vete: {sentence}', types: ['mc'] },
  { id: 'iny', text: 'V ktorej možnosti je slovo v úvodzovkách iným slovným druhom ako v ostatných troch?', types: ['mc'] },
  { id: 'urci', text: 'Urči slovný druh slova „{word}“ vo vete: {sentence} Napíš názov slovného druhu.', types: ['open'] },
];

export const slovneDruhyKontext: MathTemplate = {
  id: 'sjl-slovne-druhy-kontext',
  title: 'Slovný druh podľa vety',
  subject: 'sjl',
  topic: 'slovne-druhy',
  params: `${SLOVNE_DRUHY_KONTEXT.length} vlastných viet; mnohé slová sú v jednej vete jedným a v inej iným slovným druhom (domov, ráno, vďaka, naproti, profesorov)`,
  constraints: 'slovný druh každého slova je ručne určený vo vete; pri porovnávaní je práve jedna možnosť správna',
  mistakes: 'slovo určené podľa tvaru, nie podľa vety: ráno ako podstatné meno aj príslovka, domov ako príslovka aj tvar podstatného mena, vďaka ako predložka aj podstatné meno',
  variants: DRUHY_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(DRUHY_VARIANTS, type));
    const tip = 'Slovný druh neurčuj podľa tvaru slova, ale podľa toho, čo slovo robí vo vete: pomenúva (podstatné meno), vyjadruje okolnosť (príslovka), spája sa s podstatným menom (predložka)…';
    if (variant.id === 'iny') {
      // Three of one class, one of another – preferably the same word, so the form does not tell.
      const odd = rng.pick(SLOVNE_DRUHY_KONTEXT.filter((w) => SLOVNE_DRUHY_KONTEXT.some((x) => x.word.toLowerCase() === w.word.toLowerCase() && x.cls !== w.cls)));
      const twin = SLOVNE_DRUHY_KONTEXT.find((x) => x.word.toLowerCase() === odd.word.toLowerCase() && x.cls !== odd.cls)!;
      const same = SLOVNE_DRUHY_KONTEXT.filter((x) => x.cls === twin.cls && x !== twin);
      const three = [twin, ...pickN(rng, same, 2)];
      return {
        prompt: variant.text,
        correct: showWord(odd),
        distractors: three.map(showWord),
        explanation: `${odd.word}: ${odd.why} Ostatné tri slová sú vo svojich vetách iným slovným druhom (${WORD_CLASS_NAMES[twin.cls]}), napríklad: ${twin.why}`,
        commonMistake: tip,
        difficulty: 3,
        item: odd.sentence,
      };
    }
    // For „rovnaký slovný druh“ the class needs another word of the class.
    const comparable = SLOVNE_DRUHY_KONTEXT.filter((x) => SLOVNE_DRUHY_KONTEXT.some((y) => y.cls === x.cls && y.word.toLowerCase() !== x.word.toLowerCase()));
    const w = rng.pick(variant.id === 'urci' ? SLOVNE_DRUHY_KONTEXT : comparable);
    if (variant.id === 'urci') {
      return {
        prompt: variant.text.replace('{word}', w.word).replace('{sentence}', w.sentence),
        correct: WORD_CLASS_NAMES[w.cls],
        distractors: [],
        explanation: w.why,
        commonMistake: tip,
        difficulty: 2,
        answerKind: 'text',
        item: w.sentence,
      };
    }
    // Same class: another word of the class; wrong options from other classes, the twin first.
    const sameClass = SLOVNE_DRUHY_KONTEXT.filter((x) => x.cls === w.cls && x.word.toLowerCase() !== w.word.toLowerCase());
    const right = rng.pick(sameClass);
    const twins = SLOVNE_DRUHY_KONTEXT.filter((x) => x.cls !== w.cls && x.word.toLowerCase() === w.word.toLowerCase());
    const others = rng.shuffle(SLOVNE_DRUHY_KONTEXT.filter((x) => x.cls !== w.cls && !twins.includes(x)));
    return {
      prompt: variant.text.replace('{word}', w.word).replace('{sentence}', w.sentence),
      correct: showWord(right),
      distractors: [...twins, ...others].map(showWord),
      explanation: `${w.word} je vo vete ${WORD_CLASS_NAMES[w.cls]}: ${w.why} Rovnako ${right.word}: ${right.why}`,
      commonMistake: tip,
      difficulty: 3,
      item: w.sentence,
    };
  },
};

// ── vzory podstatných mien v tvaroch ────────────────────────────────────────

const genderOf = (p: NounPattern): 'm' | 'z' | 's' => (PATTERNS_BY_GENDER.m.includes(p) ? 'm' : PATTERNS_BY_GENDER.z.includes(p) ? 'z' : 's');
const explainForm = (f: NounForm) => `${f.form} – ${f.lemma}, vzor ${f.pattern}`;

const VZORY_VARIANTS: Variant[] = [
  { id: 'dvojica', text: 'V ktorej možnosti sa obe podstatné mená skloňujú podľa rovnakého vzoru?', types: ['mc'] },
  { id: 'tvar', text: 'Podľa ktorého vzoru sa skloňuje podstatné meno v tvare „{form}“?', types: ['mc'] },
  { id: 'napis', text: 'Napíš vzor, podľa ktorého sa skloňuje podstatné meno v tvare „{form}“.', types: ['open'] },
];

export const vzoryTvary: MathTemplate = {
  id: 'sjl-vzory-tvary',
  title: 'Vzor podstatného mena v tvare',
  subject: 'sjl',
  topic: 'podstatne-mena',
  params: `${TVARY_PODSTATNYCH_MIEN.length} tvarov podstatných mien (napr. v koši, púšte, s mačiatkom) so základným tvarom a vzorom`,
  constraints: 'vzor aj základný tvar sú ručne určené; nesprávne dvojice sa skladajú z dvoch rôznych vzorov, najčastejšie toho istého rodu',
  mistakes: 'dub – stroj, žena – ulica, dlaň – kosť, mesto – srdce, chlap – hrdina; zdrobneniny na -iatko patria k vzoru mesto, nie dievča',
  variants: VZORY_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VZORY_VARIANTS, type));
    const tip = 'Najprv urči základný tvar (1. pád jednotného čísla) a rod; potom sa pozri na zakončenie: tvrdé (dub, žena, mesto) alebo mäkké (stroj, ulica, srdce).';
    if (variant.id === 'dvojica') {
      const pattern = rng.pick([...new Set(TVARY_PODSTATNYCH_MIEN.map((f) => f.pattern))]);
      const [a, b] = pickN(rng, TVARY_PODSTATNYCH_MIEN.filter((f) => f.pattern === pattern), 2);
      // Wrong pairs: two different patterns, the closest confusions (same gender) first.
      const pairs: string[] = [];
      for (let tries = 0; pairs.length < 6 && tries < 80; tries++) {
        const x = rng.pick(TVARY_PODSTATNYCH_MIEN);
        const near = TVARY_PODSTATNYCH_MIEN.filter((f) => f.pattern !== x.pattern && genderOf(f.pattern) === genderOf(x.pattern));
        const y = rng.pick(near);
        const text = rng.chance(0.5) ? `${x.form}, ${y.form}` : `${y.form}, ${x.form}`;
        if (!pairs.includes(text)) pairs.push(text);
      }
      return {
        prompt: variant.text,
        correct: `${a.form}, ${b.form}`,
        distractors: pairs,
        explanation: `${explainForm(a)}; ${explainForm(b)}. Obe podstatné mená sa skloňujú podľa vzoru ${pattern}.`,
        commonMistake: tip,
        difficulty: 3,
        item: `${a.form} ${b.form}`,
      };
    }
    const f = rng.pick(TVARY_PODSTATNYCH_MIEN);
    const prompt = variant.text.replace('{form}', f.form);
    const base = { explanation: `${explainForm(f)}.`, commonMistake: tip, item: f.form };
    if (variant.id === 'napis') return { ...base, prompt, correct: f.pattern, distractors: [], difficulty: 2, answerKind: 'text' };
    return { ...base, prompt, correct: f.pattern, distractors: rng.shuffle(PATTERNS_BY_GENDER[genderOf(f.pattern)].filter((p) => p !== f.pattern)), difficulty: 2 };
  },
};

// ── pomnožné a nesklonné podstatné mená ─────────────────────────────────────

const POMNOZNE_WHY = 'Pomnožné podstatné mená majú len tvary množného čísla, aj keď pomenúvajú jednu vec (nohavice, dvere, Piešťany).';
const NESKLONNE_WHY = 'Nesklonné podstatné mená majú vo všetkých pádoch rovnaký tvar (finále, menu, alibi) – nemenia koncovky.';

const POMNOZNE_VARIANTS: Variant[] = [
  { id: 'pomnozne', text: 'Ktoré podstatné meno je pomnožné?', types: ['mc'] },
  { id: 'nesklonne', text: 'Ktoré podstatné meno je nesklonné?', types: ['mc'] },
  { id: 'vypis', text: 'Vypíš z vety {kind} podstatné meno: {sentence}', types: ['open'] },
];

export const pomnozneNesklonne: MathTemplate = {
  id: 'sjl-pomnozne-nesklonne',
  title: 'Pomnožné a nesklonné podstatné mená',
  subject: 'sjl',
  topic: 'podstatne-mena',
  params: `${POMNOZNE_VETY.length + NESKLONNE_VETY.length} vlastných viet s jedným pomnožným alebo nesklonným podstatným menom a zoznamy slov`,
  constraints: 'vo vete je práve jedno pomnožné alebo nesklonné podstatné meno; nesprávne možnosti sú bežné tvary množného čísla (deti, oči) alebo sklonné cudzie slová (rádio, kino)',
  mistakes: 'množné číslo bežného podstatného mena pokladané za pomnožné (deti, ľudia); cudzie slovo pokladané za nesklonné (rádio – v rádiu)',
  variants: POMNOZNE_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(POMNOZNE_VARIANTS, type));
    if (variant.id === 'pomnozne') {
      const w = rng.pick(POMNOZNE_SLOVA);
      return {
        prompt: variant.text,
        correct: w,
        distractors: rng.shuffle(OBYCAJNE_MNOZNE),
        explanation: `${w} – ${POMNOZNE_WHY} Ostatné slová sú bežné tvary množného čísla (strom – stromy, dieťa – deti).`,
        commonMistake: 'Skús slovo dať do jednotného čísla: kniha – knihy ide, „jedna nohavica“ v tomto význame nie.',
        difficulty: 2,
        item: w,
      };
    }
    if (variant.id === 'nesklonne') {
      const w = rng.pick(NESKLONNE_SLOVA);
      return {
        prompt: variant.text,
        correct: w,
        distractors: rng.shuffle(SKLONNE_CUDZIE),
        explanation: `${w} – ${NESKLONNE_WHY} Ostatné slová sa skloňujú: rádio – v rádiu, kino – do kina.`,
        commonMistake: 'Daj slovo do iného pádu: v rádiu, do kina – mení sa; vo finále, z menu – nemení sa.',
        difficulty: 2,
        item: w,
      };
    }
    const pomnozne = rng.chance(0.6);
    const s = pomnozne ? rng.pick(POMNOZNE_VETY) : rng.pick(NESKLONNE_VETY);
    return {
      prompt: variant.text.replace('{kind}', pomnozne ? 'pomnožné' : 'nesklonné').replace('{sentence}', s.sentence),
      correct: s.word,
      distractors: [],
      explanation: pomnozne ? `${s.word} – ${POMNOZNE_WHY}` : `${s.word} – ${NESKLONNE_WHY}`,
      commonMistake: 'Pomnožné: len množné číslo (dvere, nohavice). Nesklonné: rovnaký tvar vo všetkých pádoch (finále, menu).',
      difficulty: 2,
      answerKind: 'text',
      item: s.sentence,
    };
  },
};

// ── jej / ich: osobné alebo privlastňovacie zámeno ──────────────────────────

const ZAMENO_WHY = {
  osobne: 'Osobné zámeno zastupuje osobu: poďakoval som jej (komu? – jej), videl som ich (koho? – ich).',
  privlastnovacie: 'Privlastňovacie zámeno vyjadruje, komu niečo patrí: jej brat (čí brat? – jej), ich dom (čí dom? – ich).',
};
const ZAMENO_LABEL = { osobne: 'osobné', privlastnovacie: 'privlastňovacie' };

const JEJ_VARIANTS: Variant[] = [
  { id: 'druh', text: 'V ktorej vete je zámeno „{word}“ {kind}?', types: ['mc'] },
  { id: 'rovnaky', text: 'V ktorej možnosti je zámeno „{word}“ rovnakým druhom zámena ako vo vete: {sentence}', types: ['mc'] },
  { id: 'napis', text: 'Urči druh zámena „{word}“ vo vete: {sentence} Napíš jedno slovo: osobné alebo privlastňovacie.', types: ['open'] },
];

export const zamenaJejIch: MathTemplate = {
  id: 'sjl-zamena-jej-ich',
  title: 'Zámená jej, ich: osobné alebo privlastňovacie',
  subject: 'sjl',
  topic: 'pridavne-mena',
  params: `${JEJ_ICH.length} vlastných viet so zámenom jej alebo ich`,
  constraints: 'druh zámena je ručne určený; v úlohe sú len vety s tým istým zámenom',
  mistakes: 'jej a ich vyzerajú vždy rovnako – rozhoduje otázka: komu? koho? (osobné) alebo čí? (privlastňovacie)',
  variants: JEJ_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(JEJ_VARIANTS, type));
    const s = rng.pick(JEJ_ICH);
    const same = JEJ_ICH.filter((x) => x.word === s.word && x.kind === s.kind && x !== s);
    const other = JEJ_ICH.filter((x) => x.word === s.word && x.kind !== s.kind);
    const tip = 'Opýtaj sa: čí? – privlastňovacie (jej brat, ich dom). Komu? Koho? – osobné (pomohol som jej, videl som ich).';
    if (variant.id === 'napis') {
      return {
        prompt: variant.text.replace('{word}', s.word).replace('{sentence}', s.sentence),
        correct: ZAMENO_LABEL[s.kind],
        distractors: [],
        explanation: ZAMENO_WHY[s.kind],
        commonMistake: tip,
        difficulty: 2,
        answerKind: 'text',
        acceptedAnswers: [`${ZAMENO_LABEL[s.kind]} zámeno`],
        item: s.sentence,
      };
    }
    if (variant.id === 'rovnaky') {
      return {
        prompt: variant.text.replace('{word}', s.word).replace('{sentence}', s.sentence),
        correct: rng.pick(same).sentence,
        distractors: rng.shuffle(other).map((x) => x.sentence),
        explanation: `Vo vete „${s.sentence}“ je ${s.word} ${ZAMENO_LABEL[s.kind]} zámeno. ${ZAMENO_WHY[s.kind]}`,
        commonMistake: tip,
        difficulty: 3,
        item: s.sentence,
      };
    }
    return {
      prompt: variant.text.replace('{word}', s.word).replace('{kind}', ZAMENO_LABEL[s.kind]),
      correct: s.sentence,
      distractors: rng.shuffle(other).map((x) => x.sentence),
      explanation: ZAMENO_WHY[s.kind],
      commonMistake: tip,
      difficulty: 2,
      item: s.sentence,
    };
  },
};

// ── prisudzovací sklad ──────────────────────────────────────────────────────

const SKLAD_WHY = 'Prisudzovací sklad tvorí podmet a prísudok. Menný prísudok má dve časti – sponu a meno (je kuchár, bolo daždivé); zvratné sloveso má aj sa (páčila sa).';

const SKLAD_VARIANTS: Variant[] = [
  { id: 'ktory', text: 'V ktorej možnosti je správne uvedený prisudzovací sklad vety? {sentence}', types: ['mc'] },
  { id: 'ktore-slova', text: 'Ktoré slová tvoria prisudzovací sklad vety? {sentence}', types: ['mc'] },
  { id: 'vypis', text: 'Vypíš z vety prisudzovací sklad: {sentence}', types: ['open'] },
];

export const prisudzovaciSklad: MathTemplate = {
  id: 'sjl-prisudzovaci-sklad',
  title: 'Prisudzovací sklad',
  subject: 'sjl',
  topic: 'vetne-cleny',
  params: `${PRISUDZOVACIE_SKLADY.length} vlastných viet, aj s menným prísudkom a so zvratným slovesom`,
  constraints: 'sklad aj nesprávne možnosti sú ručne napísané; pri písaní sa uzná ľubovoľné poradie slov',
  mistakes: 'menný prísudok bez mena (brat je); prívlastok pridaný k podmetu (starší brat); zabudnuté sa pri zvratnom slovese',
  variants: SKLAD_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(SKLAD_VARIANTS, type));
    const s = rng.pick(PRISUDZOVACIE_SKLADY);
    const base = {
      explanation: `Prisudzovací sklad: ${s.sklad}. ${s.note ? `${s.note} ` : ''}${SKLAD_WHY}`,
      commonMistake: 'Nájdi prísudok (čo sa deje? aký je?) a podmet (kto? čo?). K podmetu nepridávaj prívlastok, k mennému prísudku pridaj aj meno.',
      item: s.sentence,
    };
    if (variant.id === 'vypis') {
      return { ...base, prompt: variant.text.replace('{sentence}', s.sentence), correct: s.sklad, distractors: [], difficulty: s.note ? 3 : 2, answerKind: 'text', wordList: 'any' };
    }
    // Four typical wrong answers, three of them at random (the long ones with an attribute too).
    return { ...base, prompt: variant.text.replace('{sentence}', s.sentence), correct: s.sklad, distractors: rng.shuffle(s.wrong), difficulty: s.note ? 3 : 2 };
  },
};

// ── prístavok ───────────────────────────────────────────────────────────────

const PRISTAVOK_WHY = 'Prístavok je podstatné meno (alebo spojenie s ním), ktoré stojí hneď za iným podstatným menom, bližšie ho určuje a je v rovnakom páde: Bratislava, hlavné mesto Slovenska. Oddeľujeme ho čiarkami.';
const NOT_PRISTAVOK = {
  vedlajsia: 'časť medzi čiarkami je vedľajšia veta, má vlastný prísudok (ktorá je, ktorý hrá)',
  oslovenie: 'meno na začiatku je oslovenie – osoba, ktorej hovoríme',
  vymenuvanie: 'mená oddelené čiarkou sú vymenúvanie (viacnásobný vetný člen)',
};

const PRISTAVOK_VARIANTS: Variant[] = [
  { id: 'ktora', text: 'V ktorej vete je prístavok?', types: ['mc'] },
  { id: 'nie', text: 'V ktorej vete nie je prístavok?', types: ['mc'] },
  { id: 'vypis', text: 'Vypíš z vety prístavok: {sentence}', types: ['open'] },
];

export const pristavok: MathTemplate = {
  id: 'sjl-pristavok',
  title: 'Prístavok',
  subject: 'sjl',
  topic: 'vetne-cleny',
  params: `${PRISTAVKY.filter((p) => p.kind === 'pristavok').length} viet s prístavkom a ${PRISTAVKY.filter((p) => p.kind !== 'pristavok').length} podobných viet (vedľajšia veta, oslovenie, vymenúvanie)`,
  constraints: 'druh každej vety je ručne určený',
  mistakes: 'vložená vedľajšia veta (ktorá je…) pokladaná za prístavok; oslovenie na začiatku vety pokladané za prístavok',
  variants: PRISTAVOK_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(PRISTAVOK_VARIANTS, type));
    const withP = PRISTAVKY.filter((p) => p.kind === 'pristavok');
    const without = PRISTAVKY.filter((p) => p.kind !== 'pristavok');
    const tip = 'Prístavok nemá prísudok (to by bola vedľajšia veta) a nie je to oslovenie. Je to iné pomenovanie toho istého v rovnakom páde.';
    if (variant.id === 'vypis') {
      const s = rng.pick(withP);
      return { prompt: variant.text.replace('{sentence}', s.sentence), correct: s.part!, distractors: [], explanation: `Prístavok: ${s.part}. ${PRISTAVOK_WHY}`, commonMistake: tip, difficulty: 2, answerKind: 'text', item: s.sentence };
    }
    if (variant.id === 'nie') {
      const s = rng.pick(without);
      return {
        prompt: variant.text,
        correct: s.sentence,
        distractors: pickN(rng, withP, 3).map((p) => p.sentence),
        explanation: `V tejto vete nie je prístavok – ${NOT_PRISTAVOK[s.kind as keyof typeof NOT_PRISTAVOK]}. ${PRISTAVOK_WHY}`,
        commonMistake: tip,
        difficulty: 3,
        item: s.sentence,
      };
    }
    const s = rng.pick(withP);
    // The most tempting wrong option: the same sentence with a vedľajšia veta, if there is one.
    const similar = without.filter((o) => o.sentence.split(',')[0] === s.sentence.split(',')[0]);
    const rest = rng.shuffle(without.filter((o) => !similar.includes(o)));
    return {
      prompt: variant.text,
      correct: s.sentence,
      distractors: [...similar, ...rest].map((o) => o.sentence),
      explanation: `Prístavok: ${s.part}. ${PRISTAVOK_WHY}`,
      commonMistake: tip,
      difficulty: 3,
      item: s.sentence,
    };
  },
};

// ── jednočlenné a dvojčlenné vety ───────────────────────────────────────────

const CLENNOST_WHY = 'Jednočlenná veta nemá podmet a ani ho nemôže mať (snežilo, zotmelo sa, Pozor!). Dvojčlenná veta má podmet a prísudok – podmet môže byť aj nevyjadrený (sme sa sánkovali – my).';

const CLENNOST_VARIANTS: Variant[] = [
  { id: 'jednoclenna', text: 'V ktorej možnosti je jednočlenná veta?', types: ['mc'] },
  { id: 'dvojclenna', text: 'Ktorá veta je dvojčlenná?', types: ['mc'] },
  { id: 'napis', text: 'Je veta jednočlenná, alebo dvojčlenná? {sentence} Napíš jedno slovo.', types: ['open'] },
];

export const clennostViet: MathTemplate = {
  id: 'sjl-clennost-viet',
  title: 'Jednočlenné a dvojčlenné vety',
  subject: 'sjl',
  topic: 'druhy-viet',
  params: `${CLENNOST_VIET.length} vlastných viet, aj dvojčlenné s nevyjadreným podmetom a o počasí s podmetom (sneh padal)`,
  constraints: 'členitosť každej vety je ručne určená',
  mistakes: 'nevyjadrený podmet pokladaný za jednočlennú vetu; veta o počasí s podmetom (mráz štípal) pokladaná za jednočlennú',
  variants: CLENNOST_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(CLENNOST_VARIANTS, type));
    const tip = 'Skús sa opýtať kto? čo? Ak sa podmet dá doplniť (my, ty, on), veta je dvojčlenná; ak nie (snežilo), je jednočlenná.';
    if (variant.id === 'napis') {
      const s = rng.pick(CLENNOST_VIET);
      const answer = s.jednoclenna ? 'jednočlenná' : 'dvojčlenná';
      return { prompt: variant.text.replace('{sentence}', s.sentence), correct: answer, distractors: [], explanation: `${s.note} ${CLENNOST_WHY}`, commonMistake: tip, difficulty: 2, answerKind: 'text', acceptedAnswers: [`${answer} veta`], item: s.sentence };
    }
    const wantOne = variant.id === 'jednoclenna';
    const s = rng.pick(CLENNOST_VIET.filter((x) => x.jednoclenna === wantOne));
    return {
      prompt: variant.text,
      correct: s.sentence,
      distractors: pickN(rng, CLENNOST_VIET.filter((x) => x.jednoclenna !== wantOne), 3).map((x) => x.sentence),
      explanation: `${s.note} ${CLENNOST_WHY}`,
      commonMistake: tip,
      difficulty: 3,
      item: s.sentence,
    };
  },
};

// ── zvuková rovina: slabikotvorné spoluhlásky, spodobovanie vo výslovnosti ──

const ZVUK_VARIANTS: Variant[] = [
  { id: 'slabikotvorna', text: 'V ktorom slove je slabikotvorná spoluhláska?', types: ['mc'] },
  { id: 'spodobovanie', text: 'V ktorom slove vyslovujeme inú spoluhlásku, ako píšeme (nastáva spodobovanie)?', types: ['mc'] },
  { id: 'dve-slabiky', text: 'Vypíš z vety slovo, ktoré má dve slabiky, hoci obsahuje len jednu samohlásku: {sentence}', types: ['open'] },
];

export const zvukovaRovina: MathTemplate = {
  id: 'sjl-zvukova-rovina',
  title: 'Slabikotvorné spoluhlásky a spodobovanie vo výslovnosti',
  subject: 'sjl',
  topic: 'spodobovanie',
  params: `${SLABIKOTVORNE.length} slov so slabikotvornou spoluhláskou a ${BEZ_SLABIKOTVORNEJ.length} bez nej; ${SPODOBOVANIE_VYSLOVNOST.length} slov so spodobovaním (aj s výslovnosťou) a ${BEZ_SPODOBOVANIA.length} bez neho`,
  constraints: 'výslovnosť je ručne zapísaná; vety majú práve jedno slovo so slabikotvornou spoluhláskou',
  mistakes: 'r alebo l vedľa samohlásky pokladané za slabikotvorné (kruh, vlak); spodobovanie hľadané v slovách bez párovej spoluhlásky',
  variants: ZVUK_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(ZVUK_VARIANTS, type));
    const slabikaWhy = 'Slabikotvorné spoluhlásky r, l, ŕ, ĺ tvoria jadro slabiky namiesto samohlásky: vlk, sr-dce, dl-hý.';
    if (variant.id === 'dve-slabiky') {
      const s = rng.pick(DVE_SLABIKY_JEDNA_SAMOHLASKA);
      return {
        prompt: variant.text.replace('{sentence}', s.sentence),
        correct: s.word,
        distractors: [],
        explanation: `${s.word}: ${s.split}. ${slabikaWhy}`,
        commonMistake: 'Hľadaj r alebo l medzi dvoma spoluhláskami – vtedy tvoria slabiku samy.',
        difficulty: 2,
        answerKind: 'text',
        item: s.sentence,
      };
    }
    if (variant.id === 'spodobovanie') {
      const w = rng.pick(SPODOBOVANIE_VYSLOVNOST);
      return {
        prompt: variant.text,
        correct: w.word,
        distractors: rng.shuffle(BEZ_SPODOBOVANIA),
        explanation: `Slovo ${w.word} vyslovujeme ako „${w.heard}“. Pri spodobovaní sa znelá spoluhláska vyslovuje ako neznelá (alebo naopak) – na konci slova a pred inou párovou spoluhláskou.`,
        commonMistake: 'Vyslov slovo nahlas a pomaly. Spodobujú sa len párové spoluhlásky (b – p, d – t, z – s, ž – š, h – ch, v – f, g – k).',
        difficulty: 2,
        item: w.word,
      };
    }
    const w = rng.pick(SLABIKOTVORNE);
    return {
      prompt: variant.text,
      correct: w,
      distractors: rng.shuffle(BEZ_SLABIKOTVORNEJ),
      explanation: `${w} – ${slabikaWhy} V ostatných slovách stojí r alebo l pri samohláske (kruh, vla-k).`,
      commonMistake: 'Slabikotvorné r alebo l stojí medzi spoluhláskami (vlk, prst) – nie vedľa samohlásky (kruh, brat).',
      difficulty: 2,
      item: w,
    };
  },
};

// ── častice ─────────────────────────────────────────────────────────────────

const CASTICE_WHY = 'Častice vyjadrujú postoj hovoriaceho k tomu, čo hovorí: istotu (určite, iste, samozrejme, naozaj) alebo pochybnosť (možno, azda, hádam).';

const CASTICE_VARIANTS: Variant[] = [
  { id: 'pochybnost', text: 'Ktorú časticu treba doplniť na vynechané miesto, aby veta vyjadrovala pochybnosť? {sentence}', types: ['mc'] },
  { id: 'istota', text: 'Ktorú časticu treba doplniť na vynechané miesto, aby veta vyjadrovala istotu? {sentence}', types: ['mc'] },
  { id: 'ktore-slovo', text: 'Ktoré slovo vo vete je častica? {sentence}', types: ['mc'] },
];

export const castice: MathTemplate = {
  id: 'sjl-castice',
  title: 'Častice: istota a pochybnosť',
  subject: 'sjl',
  topic: 'slovne-druhy',
  types: ['mc'],
  params: `${CASTICE_VETY.length} vlastných viet a ${CASTICE.pochybnost.length + CASTICE.istota.length} častíc istoty a pochybnosti`,
  constraints: 'do každej vety sa hodí ktorákoľvek z častíc; rozhoduje len význam',
  mistakes: 'zámena častíc istoty a pochybnosti; častica pokladaná za príslovku',
  variants: CASTICE_VARIANTS,
  generate(rng) {
    const variant = rng.pick(CASTICE_VARIANTS);
    const sentence = rng.pick(CASTICE_VETY);
    if (variant.id === 'ktore-slovo') {
      const particle = rng.pick([...CASTICE.pochybnost, ...CASTICE.istota]);
      const filled = sentence.replace('___', particle);
      // The other words of the sentence, without short function words.
      const words = filled.replace(/[.!?]$/, '').split(' ').filter((w) => w !== particle && w.length > 3);
      return {
        prompt: variant.text.replace('{sentence}', filled),
        correct: particle,
        distractors: rng.shuffle(words),
        explanation: `${particle} – ${CASTICE_WHY}`,
        commonMistake: 'Častica nepomenúva nič vo vete, len vyjadruje postoj hovoriaceho. Keď ju vynecháš, veta ostane úplná.',
        difficulty: 2,
        item: filled,
      };
    }
    const wanted = variant.id === 'pochybnost' ? CASTICE.pochybnost : CASTICE.istota;
    const other = variant.id === 'pochybnost' ? CASTICE.istota : CASTICE.pochybnost;
    const right = rng.pick(wanted);
    return {
      prompt: variant.text.replace('{sentence}', sentence.replace('___', '_____')),
      correct: right,
      distractors: rng.shuffle(other),
      explanation: `${sentence.replace('___', right)} ${CASTICE_WHY}`,
      commonMistake: 'Dosaď každú možnosť do vety a pýtaj sa: je si hovoriaci istý, alebo pochybuje?',
      difficulty: 2,
      item: `${variant.id} ${sentence}`,
    };
  },
};

export const GRAMMAR_GENERATORS: MathTemplate[] = [
  slovneDruhyKontext,
  vzoryTvary,
  pomnozneNesklonne,
  zamenaJejIch,
  prisudzovaciSklad,
  pristavok,
  clennostViet,
  zvukovaRovina,
  castice,
];
