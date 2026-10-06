import { fill, fmtNum, fmtUnit, joinList } from '../../format';
import type { Difficulty } from '../../types';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface Form extends Variant {
  form: 'oteplenie' | 'ochladenie' | 'vyska' | 'najmensie';
}

/** Negative numbers in practice: temperature differences and changes, heights above and below sea level, ordering. */
const VARIANTS: Form[] = [
  { id: 'oteplenie', text: 'Ráno bola teplota {t1}, na obed {t2}. O koľko stupňov sa oteplilo?', form: 'oteplenie' },
  {
    id: 'ochladenie',
    text: 'Večer bola teplota {t1}. Do rána klesla o {d}. Aká teplota bola ráno?',
    form: 'ochladenie',
  },
  {
    id: 'vyska',
    text: 'Potápač je v hĺbke {h1} pod hladinou mora. Priamo nad ním letí vrtuľník vo výške {h2} nad hladinou mora. Aká je vzdialenosť medzi potápačom a vrtuľníkom v metroch?',
    form: 'vyska',
  },
  { id: 'najmensie', text: 'Ktoré z čísel {list} je najmenšie?', form: 'najmensie', types: ['mc'] },
];

interface Problem {
  vars: Record<string, string>;
  answer: number;
  unit?: string;
  wrong: number[];
  steps: string;
  mistakeNote: string;
  difficulty: Difficulty;
}

/** Negative numbers after an operator go in parentheses: 5 − (−3). */
const op = (x: number) => (x < 0 ? `(${fmtNum(x)})` : fmtNum(x));

export const zaporneCisla: MathTemplate = {
  id: 'zaporne-cisla',
  title: 'Záporné čísla v praxi',
  topic: 'cele-cisla',
  params:
    'oteplenie: ráno −12 až −1 °C, na obed 1–14 °C; ochladenie: večer −5 až 8 °C, pokles 3–15 °C (ráno pod nulou); výška: hĺbka 5–60 m, výška 80–600 m; najmenšie: 4 celé čísla od −20 do 20, aspoň dve záporné',
  constraints: 'pri ochladení je výsledok záporný; pri najmenšom čísle je najmenšie číslo jediné',
  mistakes:
    'odčítanie absolútnych hodnôt (8 − 5 namiesto 8 − (−5)); pri ochladení pripočítanie; výška: rozdiel namiesto súčtu; najmenšie číslo: záporné číslo najbližšie k nule alebo číslo s najmenšou absolútnou hodnotou',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const temp = (x: number) => fmtUnit(x, '°C');
    const p = retry((): Problem | null => {
      switch (variant.form) {
        case 'oteplenie': {
          const t1 = rng.int(-12, -1);
          const t2 = rng.int(1, 14);
          return {
            vars: { t1: temp(t1), t2: temp(t2) },
            answer: t2 - t1,
            unit: '°C',
            wrong: [t2 + t1, Math.abs(t2 + t1), t2, t1 - t2].filter((x) => x !== t2 - t1),
            steps: `Rozdiel teplôt: ${fmtNum(t2)} − ${op(t1)} = ${fmtNum(t2)} + ${fmtNum(-t1)} = ${fmtNum(t2 - t1)} °C. Na teplomere: z ${temp(t1)} na 0 °C je rozdiel ${temp(-t1)}, z 0 °C na ${temp(t2)} je rozdiel ${temp(t2)}, spolu ${temp(t2 - t1)}.`,
            mistakeNote: `Odčítať záporné číslo znamená pripočítať. ${fmtNum(t2)} − ${fmtNum(-t1)} = ${fmtNum(t2 + t1)} by platilo, keby bolo ráno ${fmtNum(-t1)} °C nad nulou.`,
            difficulty: 2,
          };
        }
        case 'ochladenie': {
          const t1 = rng.int(-5, 8);
          const d = rng.int(3, 15);
          if (t1 - d >= 0) return null;
          return {
            vars: { t1: temp(t1), d: fmtUnit(d, '°C') },
            answer: t1 - d,
            unit: '°C',
            wrong: [t1 + d, d - t1, -(t1 + d), t1 - d + 2],
            steps: `${op(t1)} − ${d} = ${fmtNum(t1 - d)} °C.`,
            mistakeNote: 'Pokles teploty znamená odčítanie. Na teplomere sa posúvaš nadol – pod nulou teploty ďalej klesajú do mínusu.',
            difficulty: 2,
          };
        }
        case 'vyska': {
          const h1 = rng.int(5, 60);
          const h2 = rng.int(80, 600);
          return {
            vars: { h1: fmtUnit(h1, 'm'), h2: fmtUnit(h2, 'm') },
            answer: h2 + h1,
            unit: 'm',
            wrong: [h2 - h1, h1 - h2, h2, h2 + 2 * h1],
            steps: `Potápač je vo výške −${h1} m, vrtuľník vo výške ${h2} m. Vzdialenosť: ${h2} − (−${h1}) = ${h2} + ${h1} = ${h2 + h1} m.`,
            mistakeNote: `Potápač je pod hladinou, teda v zápornej výške. Vzdialenosť je súčet ${h2} + ${h1}, nie rozdiel.`,
            difficulty: 2,
          };
        }
        default: {
          const values = [rng.int(-20, -1), rng.int(-20, -1), rng.int(-20, 20), rng.int(-20, 20)];
          if (new Set(values).size !== 4) return null;
          const min = Math.min(...values);
          const negatives = values.filter((v) => v < 0).sort((a, b) => b - a);
          return {
            vars: { list: joinList(rng.shuffle(values).map((v) => fmtNum(v))) },
            answer: min,
            wrong: [negatives[0], Math.max(...values), ...values],
            steps: `Na číselnej osi je najviac vľavo ${fmtNum(min)}. Zo záporných čísel je najmenšie to, ktoré je najďalej od nuly.`,
            mistakeNote: `Pri záporných číslach platí opak ako pri kladných: ${fmtNum(negatives[0])} je väčšie ako ${fmtNum(min)}, lebo je bližšie k nule.`,
            difficulty: 1,
          };
        }
      }
    });
    const show = (x: number) => (p.unit ? fmtUnit(x, p.unit) : fmtNum(x));
    return {
      prompt: fill(variant.text, p.vars),
      correct: show(p.answer),
      // Typical mistakes first; neighbours of the answer when several mistakes give the same number.
      distractors: [...p.wrong, p.answer + 2, p.answer - 2, p.answer + 5].map(show),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: p.unit,
    };
  },
};
