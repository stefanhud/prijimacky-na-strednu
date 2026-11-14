import { fill, fmtNum, fmtUnit } from '../../format';
import type { GridCell, GridFigure } from '../../types';
import type { Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Buildings made of cubes (T9 2023, 2025, 2026): the plan of a building – how many cubes stand on
 * each square – and the number of cubes, the views from the front, the right and above, the cubes
 * to add for a cuboid; and a building rebuilt from smaller cubes of the same total volume.
 */
interface BuildingVariant extends Variant {
  kind: 'pocet' | 'pohlad' | 'vysky' | 'doplnit' | 'prestavba';
}

const PLAN = 'Na obrázku je plán stavby z rovnakých kociek. Číslo v štvorčeku udáva, koľko kociek stojí na tom mieste na sebe.';
/** The arrow next to the plan shows where we look from. */
const ARROW = 'Pozeráme sa v smere šípky.';

const VARIANTS: BuildingVariant[] = [
  { id: 'pocet', kind: 'pocet', text: `${PLAN} Z koľkých kociek je stavba postavená?` },
  { id: 'pohlad', kind: 'pohlad', text: `${PLAN} Koľko štvorčekov bude mať pohľad na stavbu {side}?{arrow}` },
  {
    id: 'vysky',
    kind: 'vysky',
    text: `${PLAN} Ako bude vyzerať pohľad spredu? ${ARROW} Vyber, koľko štvorčekov bude mať pohľad v jednotlivých stĺpcoch zľava doprava.`,
    types: ['mc'],
  },
  { id: 'doplnit', kind: 'doplnit', text: `${PLAN} Najmenej koľko kociek treba k stavbe pridať, aby vznikol kváder? Žiadnu kocku zo stavby neodoberáme.` },
  { id: 'prestavba', kind: 'prestavba', text: 'Stavba je postavená z {n} kociek s hranou {a}. {rest}' },
];

const REBUILD_SAME = 'Chceme postaviť stavbu s rovnakým objemom z kociek s hranou {b}. Koľko kociek budeme potrebovať?';
const REBUILD_MIXED = 'Rovnaký objem chceme poskladať z {p} kociek s hranou {b}, z {q} kociek s hranou {c} a zo zvyšných kociek s hranou 1 cm. Koľko kociek s hranou 1 cm budeme potrebovať?';

const cm = (x: number) => fmtUnit(x, 'cm');

/** Heights by row (from the back, the top of the plan) and column; 0 = no cube. */
export function randomPlan(rng: Rng, minCols: number): number[][] {
  return retry(() => {
    const w = rng.int(minCols, 4);
    const d = rng.int(2, 3);
    const h = Array.from({ length: d }, () => Array.from({ length: w }, () => (rng.chance(0.2) ? 0 : rng.int(1, 4))));
    const total = h.flat().reduce((s, x) => s + x, 0);
    const fullRows = h.every((row) => row.some((x) => x > 0));
    const fullCols = h[0].every((_, x) => h.some((row) => row[x] > 0));
    return fullRows && fullCols && total >= 6 && total <= 30 && Math.max(...h.flat()) >= 2 && h.flat().filter((x) => x > 0).length >= 4 ? h : null;
  });
}

/**
 * The plan with an empty square around it, and an arrow for the view asked about: below the plan
 * pointing up (from the front), or right of it pointing left (from the right).
 */
export function planGrid(h: number[][], view?: 'spredu' | 'sprava'): GridFigure {
  const w = h[0].length;
  const d = h.length;
  const cells: GridCell[] = h.flatMap((row, y) => row.flatMap((n, x) => (n > 0 ? [[x + 1, y + 1] as GridCell] : [])));
  const labels = cells.map(([x, y]) => ({ cell: [x, y] as GridCell, text: String(h[y - 1][x - 1]) }));
  if (view === 'spredu') labels.push({ cell: [1 + Math.floor((w - 1) / 2), d + 1], text: '↑' });
  if (view === 'sprava') labels.push({ cell: [w + 1, 1 + Math.floor((d - 1) / 2)], text: '←' });
  return { cols: w + 2, rows: d + 2, cells, outlined: true, labels };
}

export const front = (h: number[][]) => h[0].map((_, x) => Math.max(...h.map((row) => row[x])));
const right = (h: number[][]) => h.map((row) => Math.max(...row));
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const list = (xs: number[]) => xs.join(', ');

export const stavbyZKociek: MathTemplate = {
  id: 'stavby-z-kociek',
  title: 'Stavby z kociek: plán stavby, pohľady, doplnenie na kváder, prestavba z menších kociek',
  topic: 'telesa',
  params:
    'plán 2–4 × 2–3 štvorčeky, na každom 0–4 kocky (spolu 6–30); prestavba: 2–8 kociek s hranou 2–5 cm, menšie kocky s hranou 1–3 cm',
  constraints:
    'v každom riadku aj stĺpci plánu stojí aspoň jedna kocka; pohľady a doplnenie počíta kód z plánu; pri prestavbe zostane na kocky s hranou 1 cm kladný objem',
  mistakes:
    'počet štvorčekov plánu namiesto kociek; pohľad spredu len z prednej rady alebo súčtom stĺpca; celý kváder namiesto kociek, ktoré chýbajú; pri prestavbe pomer hrán namiesto pomeru objemov',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));

    if (variant.kind === 'prestavba') {
      if (rng.chance(0.5)) {
        const b = rng.int(1, 2);
        const k = rng.int(2, 3);
        const a = b * k;
        const n = rng.int(2, 8);
        const answer = n * k ** 3;
        return {
          prompt: fill(variant.text, { n, a: cm(a), rest: fill(REBUILD_SAME, { b: cm(b) }) }),
          correct: fmtNum(answer),
          distractors: [n * k, n * k * k, k ** 3, n * k * 3, answer + n, answer / 2].filter((x) => x !== answer && Number.isInteger(x)).map((x) => fmtNum(x)),
          explanation: `Kocka s hranou ${a} cm má objem ${a}³ = ${a ** 3} cm³, kocka s hranou ${b} cm ${b}³ = ${b ** 3} cm³. Jedna veľká kocka sa teda dá nahradiť ${a ** 3} : ${b ** 3} = ${k ** 3} malými. Spolu ${n} · ${k ** 3} = ${fmtNum(answer)}.`,
          commonMistake: `Hrana je ${k}-krát kratšia, ale objem malej kocky je ${k} · ${k} · ${k} = ${k ** 3}-krát menší – na jednu veľkú kocku treba ${k ** 3} malých, nie ${k}.`,
          difficulty: 2,
        };
      }
      const { a, n, b, c, p, q } = retry(() => {
        const a = rng.int(3, 5);
        const n = rng.int(2, 6);
        const [b, c] = rng.shuffle([2, 3, 4].filter((x) => x < a)).slice(0, 2).sort((x, y) => y - x);
        if (!c) return null;
        const p = rng.int(1, 4);
        const q = rng.int(1, 5);
        return n * a ** 3 - p * b ** 3 - q * c ** 3 > 0 ? { a, n, b, c, p, q } : null;
      });
      const total = n * a ** 3;
      const answer = total - p * b ** 3 - q * c ** 3;
      return {
        prompt: fill(variant.text, { n, a: cm(a), rest: fill(REBUILD_MIXED, { p, b: cm(b), q, c: cm(c) }) }),
        correct: fmtNum(answer),
        distractors: [a ** 3 - p * b ** 3 - q * c ** 3, total - p * b - q * c, total, total - (p + q), answer + q * c ** 3, total - p * b ** 2 - q * c ** 2]
          .filter((x) => x > 0 && x !== answer)
          .map((x) => fmtNum(x)),
        explanation: `Objem stavby: ${n} · ${a}³ = ${n} · ${a ** 3} = ${fmtNum(total)} cm³. Kocky s hranou ${b} cm: ${p} · ${b ** 3} = ${p * b ** 3} cm³, s hranou ${c} cm: ${q} · ${c ** 3} = ${q * c ** 3} cm³. Zvyšok ${fmtNum(total)} − ${p * b ** 3} − ${q * c ** 3} = ${fmtNum(answer)} cm³ vyplnia kocky s hranou 1 cm (každá má 1 cm³).`,
        commonMistake: 'Porovnávaj objemy, nie počty kociek ani dĺžky hrán: kocka s hranou 2 cm má objem 8 cm³, s hranou 3 cm až 27 cm³.',
        difficulty: 3,
      };
    }

    const h = randomPlan(rng, variant.kind === 'vysky' ? 3 : 2);
    const w = h[0].length;
    const d = h.length;
    const side = variant.kind === 'vysky' ? 'spredu' : rng.pick(['spredu', 'sprava', 'zhora'] as const);
    const grid = planGrid(h, variant.kind === 'vysky' || variant.kind === 'pohlad' ? (side === 'zhora' ? undefined : side) : undefined);
    const total = sum(h.flat());
    const cells = grid.cells.length;
    const plan = list(h.flat().filter((x) => x > 0));

    if (variant.kind === 'pocet') {
      return {
        prompt: variant.text,
        correct: fmtNum(total),
        distractors: [cells, total + 1, total - 1, Math.max(...h.flat()) * cells, sum(front(h))].filter((x) => x !== total).map((x) => fmtNum(x)),
        explanation: `Sčítame čísla vo všetkých štvorčekoch: ${plan.replace(/, /g, ' + ')} = ${total}.`,
        commonMistake: 'Číslo v štvorčeku je počet kociek na sebe – nestačí spočítať štvorčeky plánu.',
        difficulty: 1,
        grid,
      };
    }

    if (variant.kind === 'pohlad') {
      const view = side === 'spredu' ? front(h) : side === 'sprava' ? right(h) : [];
      const answer = side === 'zhora' ? cells : sum(view);
      const explanation =
        side === 'zhora'
          ? `Zhora vidíme každé miesto, kde stojí aspoň jedna kocka, ako jeden štvorček – vyzerá to ako plán: ${cells}.`
          : `${side === 'spredu' ? 'Spredu' : 'Sprava'} vidíme v každom ${side === 'spredu' ? 'stĺpci' : 'riadku'} plánu toľko štvorčekov, koľko kociek má najvyššia veža v ňom: ${list(view)}. Spolu ${view.join(' + ')} = ${answer}.`;
      return {
        prompt: variant.text.replace('{side}', side).replace('{arrow}', side === 'zhora' ? '' : ` ${ARROW}`),
        correct: fmtNum(answer),
        // The last two only fill up: on a small plan the views and the plan often have the same number of squares.
        distractors: [total, cells, sum(front(h)), sum(right(h)), sum(h[d - 1]), w * Math.max(...h.flat()), answer + 1, answer - 1, answer + 2]
          .filter((x) => x > 0 && x !== answer)
          .map((x) => fmtNum(x)),
        explanation,
        commonMistake:
          side === 'zhora'
            ? 'Zhora nevidno, koľko kociek stojí na sebe – každé miesto s kockami je jeden štvorček.'
            : 'Kocky za sebou sa prekrývajú: v jednom smere pohľadu vidíme len najvyššiu vežu, nie súčet všetkých kociek.',
        difficulty: side === 'zhora' ? 1 : 2,
        grid,
      };
    }

    if (variant.kind === 'vysky') {
      const answer = front(h);
      const columnSums = h[0].map((_, x) => sum(h.map((row) => row[x])));
      const changed = answer.map((v, i) => (i === answer.length - 1 ? (v > 1 ? v - 1 : v + 1) : v));
      return {
        prompt: variant.text,
        correct: list(answer),
        // The last three only fill up: on a small plan the typical mistakes often give the same row of numbers.
        distractors: [h[d - 1], columnSums, [...answer].reverse(), h[0], changed, answer.map((v, i) => (i === 0 ? (v > 1 ? v - 1 : v + 1) : v)), answer.map((v) => v + 1), [...changed].reverse()]
          .map(list)
          .filter((x) => x !== list(answer)),
        explanation: `V každom stĺpci plánu rozhoduje najvyššia veža, nižšie kocky za ňou nevidno: ${h[0].map((_, x) => `${x + 1}. stĺpec – najviac ${answer[x]}`).join(', ')}. Pohľad spredu má zľava doprava ${list(answer)}.`,
        commonMistake: 'Nepíš len prednú radu plánu ani súčet stĺpca. Spredu vidíme v každom stĺpci najvyššiu vežu, aj keď stojí vzadu.',
        difficulty: 2,
        grid,
      };
    }

    const top = Math.max(...h.flat());
    const box = w * d * top;
    const answer = box - total;
    return {
      prompt: variant.text,
      correct: fmtNum(answer),
      distractors: [box, box - cells, top * cells - total, w * d - cells, answer + 1, answer - 1].filter((x) => x > 0 && x !== answer).map((x) => fmtNum(x)),
      explanation: `Najmenší kváder, ktorý stavbu obsiahne, má podstavu ako celý plán (${w} × ${d}) a výšku ako najvyššia veža (${top}): ${w} · ${d} · ${top} = ${box} kociek. Stavba ich už má ${total} (súčet čísel v pláne), preto treba pridať ${box} − ${total} = ${answer}.`,
      commonMistake: 'Výsledný kváder musí byť vysoký ako najvyššia veža – kocky z nej neodoberáme. Od jeho počtu kociek odčítaj tie, ktoré už v stavbe sú.',
      difficulty: 3,
      grid,
    };
  },
};
