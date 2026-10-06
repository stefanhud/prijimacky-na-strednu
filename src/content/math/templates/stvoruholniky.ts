import { fill, fmtNum, fmtUnit } from '../../format';
import type { Difficulty } from '../../types';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

interface Form extends Variant {
  form: 'rovnobeznik' | 'kosostvorec' | 'pravouhly' | 'strana-z-obsahu' | 'lichobeznik-obvod';
}

/** Further shapes: parallelogram, rhombus, right triangle, a side from the area, an isosceles trapezoid. */
const VARIANTS: Form[] = [
  {
    id: 'rovnobeznik',
    text: 'Rovnobežník má stranu a = {a} a výšku na túto stranu vₐ = {v}. Vypočítaj obsah rovnobežníka.',
    form: 'rovnobeznik',
  },
  { id: 'kosostvorec', text: 'Kosoštvorec má uhlopriečky dlhé {e} a {f}. Vypočítaj obsah kosoštvorca.', form: 'kosostvorec' },
  {
    id: 'pravouhly',
    text: 'Pravouhlý trojuholník má odvesny dlhé {a} a {b}. Vypočítaj obsah trojuholníka.',
    form: 'pravouhly',
  },
  {
    id: 'strana-z-obsahu',
    text: 'Pozemok tvaru obdĺžnika má obsah {s}. Jedna jeho strana je dlhá {a}. Aká dlhá je druhá strana?',
    form: 'strana-z-obsahu',
  },
  {
    id: 'lichobeznik-obvod',
    text: 'Rovnoramenný lichobežník má základne dlhé {a} a {c} a ramená dlhé {b}. Vypočítaj obvod lichobežníka.',
    form: 'lichobeznik-obvod',
  },
];

interface Problem {
  vars: Record<string, string>;
  answer: number;
  unit: string;
  wrong: number[];
  steps: string;
  mistakeNote: string;
  difficulty: Difficulty;
}

export const stvoruholniky: MathTemplate = {
  id: 'stvoruholniky',
  title: 'Rovnobežník, kosoštvorec, pravouhlý trojuholník',
  topic: 'trojuholniky',
  params:
    'rovnobežník a 5–25 cm, vₐ 3–15 cm; kosoštvorec uhlopriečky 4–24 cm (párne, rôzne); pravouhlý trojuholník odvesny 3–20 cm; obdĺžnik obsah do 1 200 m², strany 8–60 m; lichobežník a 8–24 cm, c < a, ramená 4–15 cm',
  constraints: 'výsledok je celé číslo alebo má jedno desatinné miesto',
  mistakes:
    'pri rovnobežníku delenie dvomi alebo súčin dvoch strán; pri kosoštvorci a pravouhlom trojuholníku zabudnuté delenie dvomi; strana z obsahu: odčítanie namiesto delenia; obvod lichobežníka s jedným ramenom alebo obsah namiesto obvodu',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const cm = (x: number) => fmtUnit(x, 'cm');
    const p = retry((): Problem | null => {
      switch (variant.form) {
        case 'rovnobeznik': {
          const a = rng.int(5, 25);
          const v = rng.int(3, 15);
          if (v >= a) return null;
          return {
            vars: { a: cm(a), v: cm(v) },
            answer: a * v,
            unit: 'cm²',
            wrong: [(a * v) / 2, 2 * (a + v), a + v, a * v + v],
            steps: `S = a · vₐ = ${a} · ${v} = ${a * v} cm².`,
            mistakeNote: 'Obsah rovnobežníka je strana krát výška na túto stranu – bez delenia dvomi (to patrí k trojuholníku).',
            difficulty: 1,
          };
        }
        case 'kosostvorec': {
          const e = rng.pick(range(4, 24, 2));
          const f = rng.pick(range(4, 24, 2));
          if (e === f) return null;
          return {
            vars: { e: cm(e), f: cm(f) },
            answer: (e * f) / 2,
            unit: 'cm²',
            wrong: [e * f, e + f, 2 * (e + f), (e * f) / 4],
            steps: `Uhlopriečky kosoštvorca sú na seba kolmé a delia ho na štyri pravouhlé trojuholníky. S = e · f : 2 = ${e} · ${f} : 2 = ${(e * f) / 2} cm².`,
            mistakeNote: `Súčin uhlopriečok (${e * f} cm²) je obsah obdĺžnika okolo kosoštvorca – kosoštvorec má presne polovicu.`,
            difficulty: 2,
          };
        }
        case 'pravouhly': {
          const a = rng.int(3, 20);
          const b = rng.int(3, 20);
          if (a === b) return null;
          return {
            vars: { a: cm(a), b: cm(b) },
            answer: (a * b) / 2,
            unit: 'cm²',
            wrong: [a * b, a + b, 2 * (a + b), (a * b) / 2 + a].map((x) => Math.round(x * 10) / 10),
            steps: `Odvesny sú na seba kolmé, jedna je výškou na druhú. S = a · b : 2 = ${a} · ${b} : 2 = ${fmtNum((a * b) / 2)} cm².`,
            mistakeNote: `${a} · ${b} = ${a * b} cm² je obsah obdĺžnika. Pravouhlý trojuholník je jeho polovica.`,
            difficulty: 1,
          };
        }
        case 'strana-z-obsahu': {
          const a = rng.int(8, 60);
          const b = rng.int(8, 60);
          if (a === b || a * b > 1200) return null;
          const s = a * b;
          return {
            vars: { s: fmtUnit(s, 'm²'), a: fmtUnit(a, 'm') },
            answer: b,
            unit: 'm',
            wrong: [s - a, s / 2 - a, 2 * b, s / (2 * a)].map((x) => Math.round(x * 10) / 10).filter((x) => x > 0),
            steps: `Obsah obdĺžnika je S = a · b, preto b = S : a = ${fmtNum(s)} : ${a} = ${b} m.`,
            mistakeNote: `Obsah sa nedá „odčítať“ od strany. ${fmtNum(s)} − ${a} nemá zmysel – m² a m sú rôzne jednotky.`,
            difficulty: 2,
          };
        }
        default: {
          const a = rng.int(8, 24);
          const c = rng.int(4, 20);
          const b = rng.int(4, 15);
          // Isosceles: the legs must be longer than half the difference of the bases.
          if (c >= a || 2 * b <= a - c) return null;
          return {
            vars: { a: cm(a), c: cm(c), b: cm(b) },
            answer: a + c + 2 * b,
            unit: 'cm',
            wrong: [a + c + b, 2 * (a + b), ((a + c) * b) / 2, 2 * (a + c) + b].map((x) => Math.round(x * 10) / 10),
            steps: `Obvod je súčet všetkých štyroch strán; rovnoramenný lichobežník má dve rovnaké ramená. o = ${a} + ${c} + 2 · ${b} = ${a + c + 2 * b} cm.`,
            mistakeNote: 'Lichobežník má dve ramená – v rovnoramennom sú rovnako dlhé, ale treba ich započítať obe.',
            difficulty: 1,
          };
        }
      }
    });
    return {
      prompt: fill(variant.text, p.vars),
      correct: fmtUnit(p.answer, p.unit),
      // Typical mistakes first; neighbours of the answer when several mistakes give the same number.
      distractors: [...p.wrong, p.answer + 4, p.answer + 10, p.answer - 2].filter((x) => x > 0).map((x) => fmtUnit(x, p.unit)),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: p.unit,
    };
  },
};
