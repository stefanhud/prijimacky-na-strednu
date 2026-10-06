import { fill, fmtNum } from '../../format';
import { noWrap } from '../expr';
import type { Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * A formula from the school curriculum. `correct` is the formula solved for `target`; `wrong` are
 * typical wrong rearrangements. `values` picks values for every letter so that the formula holds
 * (computed forward from the formula). Tests check every option by substituting numbers, so a
 * wrong option can never be right by accident.
 */
export interface Formula {
  formula: string;
  target: string;
  correct: string;
  wrong: string[];
  values: (rng: Rng) => Record<string, number> | null;
  /** What the letters mean, for the explanation. */
  meaning: string;
}

export const FORMULAS: Formula[] = [
  {
    formula: 'v = s : t',
    target: 't',
    correct: 't = s : v',
    wrong: ['t = v : s', 't = s · v', 't = s − v'],
    values: (rng) => {
      const v = rng.pick([20, 30, 40, 50, 60, 80, 90]);
      const t = rng.int(2, 6);
      return { v, t, s: v * t };
    },
    meaning: 'v je rýchlosť, s dráha a t čas',
  },
  {
    formula: 'S = a · b',
    target: 'b',
    correct: 'b = S : a',
    wrong: ['b = a : S', 'b = S · a', 'b = S − a'],
    values: (rng) => {
      const a = rng.int(3, 15);
      const b = rng.int(3, 15);
      return a === b ? null : { a, b, S: a * b };
    },
    meaning: 'S je obsah obdĺžnika, a a b sú dĺžky jeho strán',
  },
  {
    formula: 'o = 2 · (a + b)',
    target: 'b',
    correct: 'b = o : 2 − a',
    wrong: ['b = o − 2 · a', 'b = (o − a) : 2', 'b = o : 2 + a'],
    values: (rng) => {
      const a = rng.int(3, 20);
      const b = rng.int(3, 20);
      return a === b ? null : { a, b, o: 2 * (a + b) };
    },
    meaning: 'o je obvod obdĺžnika, a a b sú dĺžky jeho strán',
  },
  {
    formula: 'S = a · v : 2',
    target: 'v',
    correct: 'v = 2 · S : a',
    wrong: ['v = S : (2 · a)', 'v = S · a : 2', 'v = 2 · a : S'],
    values: (rng) => {
      const a = rng.int(4, 20);
      const v = rng.int(3, 15);
      return (a * v) % 2 ? null : { a, v, S: (a * v) / 2 };
    },
    meaning: 'S je obsah trojuholníka, a strana a v výška na túto stranu',
  },
  {
    formula: 'V = a · b · c',
    target: 'c',
    correct: 'c = V : (a · b)',
    wrong: ['c = V : a · b', 'c = V − a · b', 'c = a · b : V'],
    values: (rng) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const c = rng.int(2, 9);
      return a * b === c * c || a === b ? null : { a, b, c, V: a * b * c };
    },
    meaning: 'V je objem kvádra, a, b a c sú dĺžky jeho hrán',
  },
  {
    formula: 'p = z · s : 100',
    target: 'z',
    correct: 'z = 100 · p : s',
    wrong: ['z = p · s : 100', 'z = 100 · s : p', 'z = p : (100 · s)'],
    values: (rng) => {
      const z = rng.int(2, 40) * 20;
      const s = rng.pick([5, 10, 15, 20, 25, 40, 50]);
      return { z, s, p: (z * s) / 100 };
    },
    meaning: 'p je časť (percentová časť), z základ a s počet percent',
  },
  {
    formula: 'y = 3 · x − 5',
    target: 'x',
    correct: 'x = (y + 5) : 3',
    wrong: ['x = (y − 5) : 3', 'x = y : 3 + 5', 'x = 3 · y + 5'],
    values: (rng) => {
      const x = rng.int(-5, 12);
      return x === 0 ? null : { x, y: 3 * x - 5 };
    },
    meaning: 'x a y sú čísla',
  },
];

const VARIANTS: Variant[] = [
  { id: 'vyjadri', text: 'Ktorý vzťah dostaneš, keď zo vzorca {formula} vyjadríš {target}?', types: ['mc'] },
  { id: 'vyjadri-2', text: 'Zo vzorca {formula} treba vyjadriť {target}. Ktorý zápis je správny?', types: ['mc'] },
  { id: 'vypocitaj', text: 'Platí {formula}. Vypočítaj {target}, ak {given}.', types: ['open'] },
  { id: 'vypocitaj-2', text: 'Zo vzorca {formula} vypočítaj {target} pre {given}.', types: ['open'] },
];

/** The letters of a formula other than the target, in the order they appear. */
const givenLetters = (f: Formula) =>
  [...new Set(f.formula.match(/[A-Za-z]/g) ?? [])].filter((l) => l !== f.target);

export const vzorec: MathTemplate = {
  id: 'vzorec',
  title: 'Vyjadrenie neznámej zo vzorca',
  topic: 'rovnice',
  params: `${FORMULAS.length} vzorcov (rýchlosť, obsah a obvod obdĺžnika, obsah trojuholníka, objem kvádra, percentá, lineárny vzťah); hodnoty celé čísla`,
  constraints: 'hodnoty sa vyberajú tak, aby vzorec platil a hľadaná veličina bola celé číslo; každá možnosť je v testoch overená dosadením čísel',
  mistakes: 'obrátené delenie; násobenie namiesto delenia; odčítanie namiesto delenia; pri zložitejších vzorcoch zlé poradie krokov (zátvorky)',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const f = rng.pick(FORMULAS);
    const vals = retry(() => f.values(rng));
    const formula = noWrap(f.formula);
    if (type === 'mc') {
      return {
        prompt: fill(variant.text, { formula, target: f.target }),
        correct: noWrap(f.correct),
        distractors: f.wrong.map(noWrap),
        explanation: `Vzorec ${formula}: ${f.meaning}. Vyjadriť ${f.target} znamená upraviť vzorec tak, aby ${f.target} zostalo samo na jednej strane – rovnakými krokmi ako pri rovnici: ${noWrap(f.correct)}.`,
        commonMistake: 'Over si zápis dosadením: vymysli si čísla, pre ktoré vzorec platí, a skontroluj, či z tvojho zápisu vyjde správna hodnota.',
        difficulty: 2,
      };
    }
    const letters = givenLetters(f);
    const given = letters.map((l) => noWrap(`${l} = ${fmtNum(vals[l])}`));
    const answer = vals[f.target];
    // The solved formula with the numbers put in: "t = 120 : 40". Negative numbers go in parentheses.
    const rhs = f.correct.split(' = ')[1].replace(/[A-Za-z]/g, (l) => (vals[l] < 0 ? `(${fmtNum(vals[l])})` : fmtNum(vals[l])));
    return {
      prompt: fill(variant.text, { formula, target: f.target, given: given.length > 1 ? `${given.slice(0, -1).join(', ')} a ${given[given.length - 1]}` : given[0] }),
      correct: fmtNum(answer),
      distractors: [],
      explanation: `Vyjadríme ${f.target}: ${noWrap(f.correct)}. Dosadíme: ${noWrap(`${f.target} = ${rhs} = ${fmtNum(answer)}`)}.`,
      commonMistake: `Najprv vyjadri ${f.target} zo vzorca, až potom dosaď čísla. Výsledok over dosadením do pôvodného vzorca.`,
      difficulty: 2,
    };
  },
};
