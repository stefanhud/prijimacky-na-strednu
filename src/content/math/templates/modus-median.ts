import { fill, fmtNum, joinList } from '../../format';
import { retry, type MathTemplate, type Variant } from '../template';

interface DataVariant extends Variant {
  ask: 'median' | 'modus';
  min: number;
  max: number;
  /** How many values (odd and even counts for the median). */
  counts: number[];
}

/** Lists of values in a sentence; the student finds the median or the mode. */
const VARIANTS: DataVariant[] = [
  {
    id: 'znamky',
    text: 'Žiaci dostali z písomky tieto známky: {list}. Aký je medián známok?',
    ask: 'median',
    min: 1,
    max: 5,
    counts: [7, 9, 11],
  },
  {
    id: 'teploty',
    text: 'Ranné teploty v °C počas niekoľkých dní boli: {list}. Aký je medián ranných teplôt v °C?',
    ask: 'median',
    min: -6,
    max: 8,
    counts: [6, 7, 8],
  },
  {
    id: 'goly',
    text: 'Hokejový tím strelil v jednotlivých zápasoch sezóny takéto počty gólov: {list}. Aký je modus týchto počtov?',
    ask: 'modus',
    min: 0,
    max: 7,
    counts: [8, 9, 10],
  },
  {
    id: 'topanky',
    text: 'Žiaci jednej triedy nosia topánky týchto veľkostí: {list}. Ktorá veľkosť je modus?',
    ask: 'modus',
    min: 35,
    max: 44,
    counts: [10, 12],
  },
];

export function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** The single most frequent value, or null if two values tie. */
export function mode(values: number[]): number | null {
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return sorted.length > 1 && sorted[0][1] === sorted[1][1] ? null : sorted[0][0];
}

export const modusMedian: MathTemplate = {
  id: 'modus-median',
  title: 'Modus a medián',
  topic: 'statistika',
  params: 'známky 1–5 (7, 9 alebo 11 hodnôt), teploty −6 až 8 °C (6–8 hodnôt), góly 0–7 (8–10 hodnôt), veľkosti topánok 35–44 (10 alebo 12 hodnôt)',
  constraints: 'modus je jediný (žiadna iná hodnota nie je rovnako častá); hodnoty sú v zadaní neusporiadané; pri mediáne sa medián líši od prostrednej hodnoty neusporiadaného zoznamu',
  mistakes:
    'prostredná hodnota bez usporiadania; aritmetický priemer; zámena modusu a mediánu; pri moduse počet výskytov namiesto hodnoty',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const values = retry(() => {
      const n = rng.pick(variant.counts);
      const vs = Array.from({ length: n }, () => rng.int(variant.min, variant.max));
      const unsortedMiddle = vs[Math.floor(n / 2)];
      if (variant.ask === 'modus') {
        const m = mode(vs);
        const count = vs.filter((v) => v === m).length;
        return m !== null && count >= 3 && m !== median(vs) ? vs : null;
      }
      return unsortedMiddle !== median(vs) && mode(vs) !== median(vs) ? vs : null;
    });
    const sorted = [...values].sort((a, b) => a - b);
    const med = median(values);
    const mo = mode(values);
    const mean = Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10;
    const unsortedMiddle = values[Math.floor(values.length / 2)];
    const correct = variant.ask === 'median' ? med : (mo as number);
    const occurrences = values.filter((v) => v === mo).length;
    const list = joinList(values.map((v) => fmtNum(v)));
    const n = values.length;

    const explanation =
      variant.ask === 'median'
        ? `Hodnoty usporiadame podľa veľkosti: ${sorted.map((v) => fmtNum(v)).join('; ')}. ` +
          (n % 2
            ? `Prostredná (${(n + 1) / 2}.) hodnota je ${fmtNum(med)}.`
            : `Počet hodnôt je párny, medián je priemer dvoch prostredných: (${fmtNum(sorted[n / 2 - 1])} + ${fmtNum(sorted[n / 2])}) : 2 = ${fmtNum(med)}.`)
        : `Najčastejšia hodnota je ${fmtNum(mo as number)} – vyskytuje sa ${occurrences}-krát, žiadna iná hodnota nie je taká častá.`;

    return {
      prompt: fill(variant.text, { list }),
      correct: fmtNum(correct),
      // Typical mistakes first, then other values from the data, then neighbours of the answer.
      distractors: [
        ...(variant.ask === 'median'
          ? [unsortedMiddle, mean, mo ?? sorted[0], sorted[Math.floor(n / 2) + 1]]
          : [occurrences, med, mean, sorted[n - 1]]),
        ...[...new Set(sorted)],
        correct + 1,
        correct - 1,
        correct + 2,
      ].map((v) => fmtNum(v)),
      explanation,
      commonMistake:
        variant.ask === 'median'
          ? `Medián je prostredná hodnota až po usporiadaní podľa veľkosti. Prostredné číslo neusporiadaného zoznamu (${fmtNum(unsortedMiddle)}) nie je medián.`
          : `Modus je hodnota, ktorá sa vyskytuje najčastejšie, nie počet jej výskytov (${occurrences}).`,
      difficulty: variant.ask === 'median' && n % 2 === 0 ? 3 : 2,
    };
  },
};
