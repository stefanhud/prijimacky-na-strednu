import { fill, fmtNum, MINUS } from '../../format';
import { NOUNS, withCount } from '../../forms';
import type { Difficulty } from '../../types';
import { noWrap, sup } from '../expr';
import type { Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface MocninyVariant extends Variant {
  form: 'sum' | 'signs' | 'scientific';
}

const VARIANTS: MocninyVariant[] = [
  { id: 'vypocitaj', text: 'Vypočítaj: {expr}', types: ['open'], form: 'sum' },
  { id: 'hodnota', text: 'Aká je hodnota výrazu {expr}?', types: ['mc'], form: 'sum' },
  { id: 'znamienka', text: 'Vypočítaj: {expr}', form: 'signs' },
  { id: 'bez-mocniny', text: 'Zapíš číslo {expr} bez použitia mocniny.', types: ['open'], form: 'scientific' },
  { id: 'rovna-sa', text: 'Ktoré číslo sa rovná {expr}?', types: ['mc'], form: 'scientific' },
];

interface Power {
  text: string;
  value: number;
  steps: string;
  mistakes: number[];
  mistakeNote: string;
  difficulty: Difficulty;
}

/** a² + b³ − √c */
function sum(rng: Rng): Power {
  const a = rng.int(2, 12);
  const b = rng.int(2, 5);
  const r = rng.int(2, 12);
  const c = r * r;
  const value = a * a + b ** 3 - r;
  return {
    text: `${a}² + ${b}³ ${MINUS} √${c}`,
    value,
    steps: `${a}² = ${a} · ${a} = ${a * a}, ${b}³ = ${b} · ${b} · ${b} = ${b ** 3}, √${c} = ${r} (lebo ${r} · ${r} = ${c}). Spolu ${a * a} + ${b ** 3} ${MINUS} ${r} = ${fmtNum(value)}.`,
    mistakes: [2 * a + 3 * b - r, a * a + b * b - r, a * a + b ** 3 - c / 2],
    mistakeNote: `Mocnina nie je násobenie exponentom: ${a}² = ${a} · ${a}, nie ${a} · 2.`,
    difficulty: 1,
  };
}

/** (−a)² + (−b)³ */
function signs(rng: Rng): Power {
  const a = rng.int(2, 9);
  const b = rng.int(2, 5);
  const value = a * a - b ** 3;
  return {
    text: `(${MINUS}${a})² + (${MINUS}${b})³`,
    value,
    steps:
      `Párna mocnina záporného čísla je kladná: (${MINUS}${a})² = ${a * a}. Nepárna mocnina záporného čísla je záporná: ` +
      `(${MINUS}${b})³ = ${fmtNum(-(b ** 3))}. Spolu ${a * a} + (${fmtNum(-(b ** 3))}) = ${fmtNum(value)}.`,
    mistakes: [-(a * a) - b ** 3, a * a + b ** 3, -2 * a - 3 * b],
    mistakeNote: `(${MINUS}${a})² nie je ${fmtNum(-(a * a))}: záporné číslo umocnené na druhú dáva kladný výsledok.`,
    difficulty: 2,
  };
}

/** k · 10ⁿ with k = m/10 */
function scientific(rng: Rng): Power {
  return retry(() => {
    const m = rng.int(11, 99);
    const n = rng.int(2, 5);
    if (m % 10 === 0) return null;
    const value = m * 10 ** (n - 1);
    const k = m / 10;
    return {
      text: `${fmtNum(k)} · 10${sup(n)}`,
      value,
      steps: `10${sup(n)} = ${fmtNum(10 ** n)}. Násobiť číslom ${fmtNum(10 ** n)} znamená posunúť desatinnú čiarku o ${withCount(n, NOUNS.miesto)} doprava: ${fmtNum(k)} · ${fmtNum(10 ** n)} = ${fmtNum(value)}.`,
      mistakes: [m * 10 ** n, m * 10 ** (n - 2), k * 10 * n],
      mistakeNote: `Desatinnú čiarku posuň o ${withCount(n, NOUNS.miesto)} doprava. Ak k číslu ${m} pripíšeš nuly podľa exponentu, zabudneš, že ${fmtNum(k)} má jedno desatinné miesto.`,
      difficulty: 2,
    };
  });
}

export const mocniny: MathTemplate = {
  id: 'mocniny',
  title: 'Mocniny a odmocniny',
  topic: 'mocniny',
  params: 'a² + b³ − √c (a 2–12, b 2–5, c štvorec 4–144); (−a)² + (−b)³; k · 10ⁿ (k s jedným desatinným miestom, n 2–5)',
  constraints: 'výsledok je celé číslo',
  mistakes: 'násobenie exponentom; zlé znamienko pri mocnine záporného čísla; posun desatinnej čiarky o zlý počet miest',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const p = variant.form === 'sum' ? sum(rng) : variant.form === 'signs' ? signs(rng) : scientific(rng);
    const fallbacks = [p.value + 1, p.value - 1, p.value * 10, -p.value];
    return {
      prompt: fill(variant.text, { expr: noWrap(p.text) }),
      correct: fmtNum(p.value),
      distractors: [...p.mistakes.filter(Number.isInteger), ...fallbacks].map((v) => fmtNum(v)),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
    };
  },
};
