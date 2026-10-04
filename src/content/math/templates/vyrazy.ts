import { fill, fmtNum } from '../../format';
import { noWrap, num, renderTerms } from '../expr';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

const VARIANTS: Variant[] = [
  { id: 'uprav', text: 'Ktorý výraz dostaneš po úprave výrazu {expr}?', types: ['mc'] },
  { id: 'rovna-sa', text: 'Ktorý výraz sa rovná výrazu {expr}?', types: ['mc'] },
  { id: 'hodnota', text: 'Uprav výraz {expr} a vypočítaj jeho hodnotu pre x = {v}.', types: ['open'] },
  { id: 'aka-hodnota', text: 'Aká je hodnota výrazu {expr} pre x = {v}?', types: ['open'] },
];

const nonZero = (rng: { int(a: number, b: number): number }, max: number) => {
  const v = rng.int(1, max);
  return rng.int(0, 1) ? v : -v;
};

/** "(2x − 5)" */
const bracket = (coef: number, constant: number) => `(${renderTerms([{ coef, x: true }, { coef: constant }])})`;

export const vyrazy: MathTemplate = {
  id: 'vyrazy',
  title: 'Úprava výrazov s premennou',
  topic: 'vyrazy',
  params: 'a · (bx + c) − d · (ex + f); a, d od 2 do 5, b, e od 1 do 4, c, f od −9 do 9 (nie 0); x pri výpočte hodnoty od −5 do 5',
  constraints: 'po úprave zostane člen s x aj číslo (px + q, p ≠ 0, q ≠ 0)',
  mistakes: 'mínus pred zátvorkou zmení znamienko len prvého člena; vynásobený len prvý člen zátvorky; zlé znamienko pri x',
  variants: VARIANTS,
  generate(rng, type) {
    const { a, b, c, d, e, f } = retry(() => {
      const a = rng.int(2, 5);
      const b = rng.int(1, 4);
      const c = nonZero(rng, 9);
      const d = rng.int(2, 5);
      const e = rng.int(1, 4);
      const f = nonZero(rng, 9);
      const p = a * b - d * e;
      const q = a * c - d * f;
      if (p === 0 || q === 0) return null;
      // The typical-mistake results must differ from the correct one.
      if (a * c + d * f === q || c - f === q || a * b + d * e === p) return null;
      return { a, b, c, d, e, f };
    });
    const p = a * b - d * e;
    const q = a * c - d * f;
    const expr = `${a} · ${bracket(b, c)} − ${d} · ${bracket(e, f)}`;
    const expanded = renderTerms([{ coef: a * b, x: true }, { coef: a * c }, { coef: -d * e, x: true }, { coef: -d * f }]);
    const result = renderTerms([{ coef: p, x: true }, { coef: q }]);
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const note = 'Mínus pred zátvorkou mení znamienko všetkých členov v zátvorke, nielen prvého. Číslom pred zátvorkou vynásob každý člen.';

    if (type === 'mc') {
      const wrong = [
        renderTerms([{ coef: p, x: true }, { coef: a * c + d * f }]),
        renderTerms([{ coef: p, x: true }, { coef: c - f }]),
        renderTerms([{ coef: a * b + d * e, x: true }, { coef: q }]),
        renderTerms([{ coef: p + q, x: true }]),
        renderTerms([{ coef: -p, x: true }, { coef: q }]),
      ];
      return {
        prompt: fill(variant.text, { expr: noWrap(expr) }),
        correct: noWrap(result),
        distractors: wrong.map(noWrap),
        explanation: `Roznásob zátvorky: ${expanded}. Spoj členy s x a čísla: ${result}.`,
        commonMistake: note,
        difficulty: 2,
      };
    }
    const v = nonZero(rng, 5);
    const valueAt = p * v + q;
    return {
      prompt: fill(variant.text, { expr: noWrap(expr), v: fmtNum(v) }),
      correct: fmtNum(valueAt),
      distractors: [],
      explanation: `Roznásob zátvorky: ${expanded} = ${result}. Pre x = ${fmtNum(v)}: ${fmtNum(p)} · ${num(v)} + ${num(q)} = ${fmtNum(valueAt)}.`,
      commonMistake: note,
      difficulty: 3,
    };
  },
};
