/**
 * SJL generators for the tasks of the real test that ask for a form in context: several gaps in
 * one sentence, vykanie, a word in the right form, the infinitive. Like the other SJL generators
 * they only combine hand-written lists (forms-lists.ts); the only change the code makes is a
 * deliberate mistake – i ↔ y (í ↔ ý) or a capital ↔ small letter at a marked gap.
 */
import type { Rng } from '../math/rng';
import { variantsFor, type MathTemplate, type Variant } from '../math/template';
import { NEURCITKY, PRAVOPIS_VETY, TVARY, VYKANIE, VYKANIE_RULE, type FormTask, type GapSentence } from './forms-lists';

// ── several gaps in one sentence ────────────────────────────────────────────

/** `[y]` an i/y gap, `{V}` a capital-letter gap. */
const GAP = /\[([iíyý])\]|\{(\p{L})\}/gu;
const SWAP: Record<string, string> = { i: 'y', y: 'i', í: 'ý', ý: 'í' };

interface Gap {
  letter: string;
  kind: 'iy' | 'case';
}

export const gaps = (s: GapSentence): Gap[] =>
  [...s.text.matchAll(GAP)].map((m) => (m[1] ? { letter: m[1], kind: 'iy' } : { letter: m[2], kind: 'case' }));

/** The other choice at a gap: y for i, a small letter for a capital. */
const flip = (g: Gap) =>
  g.kind === 'iy' ? SWAP[g.letter] : g.letter === g.letter.toLocaleUpperCase('sk') ? g.letter.toLocaleLowerCase('sk') : g.letter.toLocaleUpperCase('sk');

/** The sentence with gap `i` filled by `fill(i)`; `null` leaves a "_". */
function render(s: GapSentence, fill: (i: number) => string | null): string {
  let i = 0;
  return s.text.replace(GAP, () => fill(i++) ?? '_');
}

export const correctText = (s: GapSentence) => {
  const g = gaps(s);
  return render(s, (i) => g[i].letter);
};

/** The words of the sentence that contain a gap, with the gap indexes in each. */
function gapWords(s: GapSentence): { word: string; indexes: number[] }[] {
  const out: { word: string; indexes: number[] }[] = [];
  let i = 0;
  for (const token of s.text.split(' ')) {
    const count = [...token.matchAll(GAP)].length;
    if (!count) continue;
    const indexes = Array.from({ length: count }, () => i++);
    out.push({ word: token.replace(GAP, (_, a: string, b: string) => a ?? b).replace(/[.,!?;:]+$/, ''), indexes });
  }
  return out;
}

/** „Napíš … so správne doplnenými písmenami“ for one, two or three words. */
const WORDS_TO_WRITE: Record<number, string> = { 1: 'vyznačené slovo', 2: 'obe vyznačené slová', 3: 'všetky tri vyznačené slová' };

/**
 * The reasons for the gaps, one sentence per word: „bicykla“ – reason for the 1st gap; reason for
 * the 2nd gap (a reason shared by both gaps once). Each list entry is „word – reason“, one per gap.
 */
export function explainGaps(why: string[]): string {
  const words: { word: string; reasons: string[] }[] = [];
  for (const entry of why) {
    const [word, ...rest] = entry.split(' – ');
    const reason = rest.join(' – ');
    const last = words[words.length - 1];
    if (last && last.word === word) {
      if (!last.reasons.includes(reason)) last.reasons.push(reason);
    }
    else words.push({ word, reasons: [reason] });
  }
  return words.map((w) => `„${w.word}“ – ${w.reasons.join('; ')}.`).join(' ');
}

/** "y, i, ý, U" – the letters of all gaps, as in the options of the real test. */
const sequence = (letters: string[]) => letters.join(', ');

function pravopisViac(topic: GapSentence['topic'], id: string, title: string): MathTemplate {
  const list = PRAVOPIS_VETY.filter((s) => s.topic === topic);
  const variants: Variant[] = [
    { id: 'doplnene', text: 'V ktorej možnosti sú správne doplnené chýbajúce písmená? {gapped}', types: ['mc'] },
    { id: 'chyba', text: 'V ktorej vete je pravopisná chyba?', types: ['mc'] },
    { id: 'napis', text: 'Napíš {words} so správne doplnenými písmenami. {gapped}', types: ['open'] },
  ];
  return {
    id,
    title,
    subject: 'sjl',
    topic,
    params: `${list.length} vlastných viet s 3 – 6 vynechanými písmenami (i/í/y/ý${topic === 'velke-pismena' ? ' a veľké či malé písmeno' : ''}), pri každom vysvetlenie`,
    constraints: 'nesprávne možnosti a chybné vety vznikajú len zámenou i ↔ y (í ↔ ý) alebo veľkého a malého písmena na vyznačenom mieste',
    mistakes: 'vybrané slová a slová, ktoré nimi nie sú (sivý, zízať, obilie); slová cudzieho pôvodu (tím, sirup, rytmus); koncovky podľa vzorov; minulý čas -li aj v ženskom rode; veľké písmená vo viacslovných názvoch',
    variants,
    generate(rng, type) {
      const variant = rng.pick(variantsFor(variants, type));
      const s = rng.pick(list);
      const g = gaps(s);
      const reasons = `Správne: ${correctText(s)} ${explainGaps(s.why)}`;
      if (variant.id === 'chyba') {
        const others = rng.shuffle(PRAVOPIS_VETY.filter((x) => x !== s)).slice(0, 3);
        const wrongAt = rng.int(0, g.length - 1);
        const wrongWord = gapWords(s).find((w) => w.indexes.includes(wrongAt))!.word;
        return {
          prompt: variant.text,
          correct: render(s, (i) => (i === wrongAt ? flip(g[i]) : g[i].letter)),
          distractors: others.map(correctText),
          explanation: `Chyba je v slove „${wrongWord}“: ${s.why[wrongAt].split(' – ').slice(1).join(' – ')}. ${reasons}`,
          commonMistake: 'Prejdi vetu slovo po slove: vybrané slovo alebo príbuzné? Koncovka podľa vzoru? Slovo cudzieho pôvodu? Vlastné meno?',
          difficulty: 3,
          item: s.text,
        };
      }
      if (variant.id === 'napis') {
        // Up to three words with a gap are left out, the rest of the sentence is filled in. Outside
        // veľké písmená only words with an i/y gap (a capital letter is not the point there).
        const all = gapWords(s);
        const iyOnly = all.filter((w) => w.indexes.every((i) => g[i].kind === 'iy'));
        const words = topic === 'velke-pismena' || !iyOnly.length ? all : iyOnly;
        const chosen = words.length > 3 ? rng.shuffle(words).slice(0, 3).sort((a, b) => a.indexes[0] - b.indexes[0]) : words;
        const blank = new Set(chosen.flatMap((w) => w.indexes));
        const answer = chosen.map((w) => w.word).join(', ');
        return {
          prompt: variant.text.replace('{words}', WORDS_TO_WRITE[chosen.length]).replace('{gapped}', render(s, (i) => (blank.has(i) ? null : g[i].letter))),
          correct: answer,
          distractors: [],
          explanation: reasons,
          commonMistake: 'Slovo musí byť napísané celé a správne – skontroluj aj ostatné písmená.',
          difficulty: chosen.length >= 3 ? 3 : 2,
          answerKind: 'text',
          caseSensitive: topic === 'velke-pismena',
          wordList: 'any',
          item: s.text,
        };
      }
      // Wrong sequences: one or two gaps flipped, never the right one.
      const right = g.map((x) => x.letter);
      const candidates = new Set<string>();
      for (let tries = 0; candidates.size < 6 && tries < 60; tries++) {
        const flips = new Set([rng.int(0, g.length - 1), ...(rng.chance(0.4) ? [rng.int(0, g.length - 1)] : [])]);
        candidates.add(sequence(right.map((l, i) => (flips.has(i) ? flip(g[i]) : l))));
      }
      return {
        prompt: variant.text.replace('{gapped}', render(s, () => null)),
        correct: sequence(right),
        distractors: [...candidates],
        explanation: reasons,
        commonMistake: 'Pri každom vynechanom mieste sa pýtaj zvlášť: vybrané slovo? koncovka podľa vzoru? cudzie slovo? vlastné meno?',
        difficulty: 3,
        item: s.text,
      };
    },
  };
}

export const pravopisVybrane = pravopisViac('vybrane-slova', 'sjl-pravopis-vety-vybrane', 'Pravopis vo vete: vybrané slová a cudzie slová');
export const pravopisKoncovky = pravopisViac('koncovky', 'sjl-pravopis-vety-koncovky', 'Pravopis vo vete: koncovky');
export const pravopisVelke = pravopisViac('velke-pismena', 'sjl-pravopis-vety-velke', 'Pravopis vo vete: veľké písmená');

// ── vykanie ─────────────────────────────────────────────────────────────────

const VYKANIE_VARIANTS: Variant[] = [
  { id: 'spravne', text: 'V ktorej možnosti je správne zapísané vykanie?', types: ['mc'] },
  { id: 'chyba', text: 'V ktorej možnosti je chyba vo vykaní?', types: ['mc'] },
  { id: 'rozhovor', text: 'Ktorá otázka do rozhovoru je napísaná správne?', types: ['mc'] },
];

export const vykanie: MathTemplate = {
  id: 'sjl-vykanie',
  title: 'Vykanie',
  subject: 'sjl',
  topic: 'slovesa',
  types: ['mc'],
  params: `${VYKANIE.length} vlastných viet s vykaním, pri každej správny zápis a typické chybné zápisy`,
  constraints: 'správna aj chybné vety sú ručne napísané; v jednej úlohe je každá veta z inej dvojice',
  mistakes: 'sloveso v jednotnom čísle (bola ste); prídavné meno v množnom čísle (ste spokojní); druhé sloveso v jednotnom čísle (boli by ste taká láskavá a podpísala)',
  variants: VYKANIE_VARIANTS,
  generate(rng) {
    const variant = rng.pick(VYKANIE_VARIANTS);
    const [main, ...others] = rng.shuffle(VYKANIE).slice(0, 4);
    if (variant.id !== 'chyba') {
      return {
        prompt: variant.text,
        correct: main.correct,
        distractors: others.map((o) => rng.pick(o.wrong)),
        explanation: `${VYKANIE_RULE} Správne je: ${main.correct}`,
        commonMistake: 'Bola ste, ste spokojní – to sú chyby. Sloveso daj do množného čísla, prídavné meno nechaj v jednotnom.',
        difficulty: 2,
        item: main.correct,
      };
    }
    const wrong = rng.pick(main.wrong);
    return {
      prompt: variant.text,
      correct: wrong,
      distractors: others.map((o) => o.correct),
      explanation: `${VYKANIE_RULE} Správne by bolo: ${main.correct}`,
      commonMistake: 'Bola ste, ste spokojní – to sú chyby. Sloveso daj do množného čísla, prídavné meno nechaj v jednotnom.',
      difficulty: 2,
      item: main.correct,
    };
  },
};

// ── a word in the right form ────────────────────────────────────────────────

const FORM_VARIANTS: Variant[] = [
  { id: 'napis', text: '{instruction}: {sentence} ({base})', types: ['open'] },
  { id: 'vyber', text: 'Ktorý tvar patrí na vynechané miesto? {sentence} ({base})', types: ['mc'] },
  { id: 'vyber-2', text: 'Ktorá možnosť správne doplní vetu? {sentence} ({base})', types: ['mc'] },
];

const showForm = (t: FormTask) => t.sentence.replace('___', '_____');

function tvarySlov(topic: FormTask['topic'], id: string, title: string): MathTemplate {
  const list = TVARY.filter((t) => t.topic === topic);
  return {
    id,
    title,
    subject: 'sjl',
    topic,
    params: `${list.length} vlastných viet s vynechaným miestom; žiak píše slovo alebo spojenie v správnom tvare (všetky tvary sú vypísané v zozname)`,
    constraints: 'správny tvar aj nesprávne možnosti sú ručne napísané v zozname',
    mistakes: 'nesprávny pád alebo číslo; dlhé a krátke í (naším – našim); veľké písmeno v prídavnom mene od názvu krajiny; z – zo; nepravidelné stupňovanie; minulý čas -li',
    variants: FORM_VARIANTS,
    generate(rng, type) {
      const variant = rng.pick(variantsFor(FORM_VARIANTS, type));
      const t = rng.pick(list);
      const base = {
        explanation: `${t.sentence.replace('___', t.answer)} ${t.why}`,
        commonMistake: 'Polož si otázku z vety (koho? čoho? s kým? aký?) a podľa nej urči tvar. Skontroluj aj pravopis.',
        difficulty: 2 as const,
        item: `${t.sentence} ${t.base}`,
      };
      if (variant.id !== 'napis') {
        return { ...base, prompt: variant.text.replace('{sentence}', showForm(t)).replace('{base}', t.base), correct: t.answer, distractors: t.wrong };
      }
      return {
        ...base,
        prompt: variant.text.replace('{instruction}', t.instruction).replace('{sentence}', showForm(t)).replace('{base}', t.base),
        correct: t.answer,
        distractors: [],
        answerKind: 'text',
        acceptedAnswers: t.accepted,
        // Capital letters are the point there (z Nemecka, pražskú).
        caseSensitive: topic === 'velke-pismena',
      };
    },
  };
}

export const tvaryPodstatne = tvarySlov('podstatne-mena', 'sjl-tvary-podstatne', 'Slovné spojenia v správnom tvare');
export const tvaryPridavne = tvarySlov('pridavne-mena', 'sjl-tvary-pridavne', 'Číslovky a prídavné mená v správnom tvare');
export const tvarySlovesa = tvarySlov('slovesa', 'sjl-tvary-slovesa', 'Slovesá v správnom tvare');
export const tvaryPrislovky = tvarySlov('slovne-druhy', 'sjl-tvary-prislovky', 'Príslovky z prídavných mien');
export const tvaryNazvy = tvarySlov('velke-pismena', 'sjl-tvary-nazvy', 'Názvy krajín a prídavné mená od nich');

// ── neurčitok ───────────────────────────────────────────────────────────────

const pair = (form: string, infinitive: string) => `${form} – ${infinitive}`;

const NEURCITOK_VARIANTS: Variant[] = [
  { id: 'nespravny', text: 'Pri ktorom slovese je nesprávne uvedený neurčitok?', types: ['mc'] },
  { id: 'spravny', text: 'Pri ktorom slovese je správne uvedený neurčitok?', types: ['mc'] },
  { id: 'napis', text: 'Napíš neurčitok slovesa „{form}“.', types: ['open'] },
];

const NEURCITOK_TIP = 'Pýtaj sa rovnako: čo robí? → čo robiť? (oslavuje – oslavovať); čo urobil? → čo urobiť? (vyhral – vyhrať).';

export const neurcitok: MathTemplate = {
  id: 'sjl-neurcitok',
  title: 'Neurčitok slovesa',
  subject: 'sjl',
  topic: 'slovesa',
  params: `${NEURCITKY.length} tvarov slovies so správnym neurčitkom a s lákavým nesprávnym (spravidla iný vid)`,
  constraints: 'správne aj nesprávne neurčitky sú ručne napísané',
  mistakes: 'neurčitok iného vidu: oslavuje – osláviť (správne oslavovať); kupuje – kúpiť (kupovať)',
  variants: NEURCITOK_VARIANTS,
  generate(rng: Rng, type) {
    const variant = rng.pick(variantsFor(NEURCITOK_VARIANTS, type));
    const [main, ...others] = rng.shuffle(NEURCITKY).slice(0, 4);
    const explanation = `Tvar „${main.form}“ má neurčitok ${main.infinitive}, nie ${main.wrong}. Neurčitok má rovnaký vid ako tvar slovesa: ${main.form} – ${main.infinitive}.`;
    const base = { explanation, commonMistake: NEURCITOK_TIP, difficulty: 2 as const, item: main.form };
    if (variant.id === 'napis') {
      return { ...base, prompt: variant.text.replace('{form}', main.form), correct: main.infinitive, distractors: [], answerKind: 'text', difficulty: 2 };
    }
    if (variant.id === 'spravny') {
      return { ...base, prompt: variant.text, correct: pair(main.form, main.infinitive), distractors: others.map((o) => pair(o.form, o.wrong)) };
    }
    return { ...base, prompt: variant.text, correct: pair(main.form, main.wrong), distractors: others.map((o) => pair(o.form, o.infinitive)) };
  },
};

export const FORM_GENERATORS: MathTemplate[] = [
  pravopisVybrane,
  pravopisKoncovky,
  pravopisVelke,
  vykanie,
  tvaryPodstatne,
  tvaryPridavne,
  tvarySlovesa,
  tvaryPrislovky,
  tvaryNazvy,
  neurcitok,
];
