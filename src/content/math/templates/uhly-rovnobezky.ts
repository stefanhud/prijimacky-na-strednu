import { fill } from '../../format';
import { POLYGONS_GEN } from '../../forms';
import type { Difficulty } from '../../types';
import { retry, type MathTemplate, type Variant } from '../template';

interface UhlyVariant extends Variant {
  form: 'striedave' | 'suhlasne-vedlajsi' | 'vonkajsi' | 'stvoruholnik' | 'pravidelny';
}

/** Angles beyond one triangle: parallel lines and a transversal, exterior angle, quadrilateral, regular polygon. */
const VARIANTS: UhlyVariant[] = [
  {
    id: 'striedave',
    text: 'Rovnobežné priamky p a q pretína priamka r. Pri priamke p vznikol uhol α s veľkosťou {a}. Aký veľký je uhol β pri priamke q, ktorý je s uhlom α striedavý?',
    form: 'striedave',
  },
  {
    id: 'suhlasne-vedlajsi',
    text: 'Rovnobežné priamky p a q pretína priamka r. Uhol α pri priamke p má veľkosť {a}. Uhol β pri priamke q je s uhlom α súhlasný. Aký veľký je uhol γ, ktorý je vedľajší k uhlu β?',
    form: 'suhlasne-vedlajsi',
  },
  {
    id: 'vonkajsi',
    text: 'V trojuholníku ABC má vnútorný uhol α veľkosť {a} a vnútorný uhol β veľkosť {b}. Aký veľký je vonkajší uhol pri vrchole C?',
    form: 'vonkajsi',
  },
  {
    id: 'stvoruholnik',
    text: 'Štvoruholník ABCD má vnútorné uhly α = {a}, β = {b} a γ = {c}. Aký veľký je uhol δ?',
    form: 'stvoruholnik',
  },
  { id: 'pravidelny', text: 'Aký veľký je vnútorný uhol pravidelného {shape}?', form: 'pravidelny' },
];

/** Angles are written without a space: 63° (Slovak typography for degrees of an angle). */
const deg = (x: number) => `${x}°`;

interface Problem {
  vars: Record<string, string>;
  answer: number;
  wrong: number[];
  steps: string;
  mistakeNote: string;
  difficulty: Difficulty;
}

export const uhlyRovnobezky: MathTemplate = {
  id: 'uhly-rovnobezky',
  title: 'Uhly pri rovnobežkách, v štvoruholníku a mnohouholníku',
  topic: 'uhly',
  params:
    'striedavé a súhlasné uhly 25°–155° (nie 90°); vonkajší uhol trojuholníka (α, β 25°–100°, γ ≥ 15°); štvoruholník (tri uhly 40°–150°, štvrtý 30°–170°); pravidelný 5-, 6-, 8-, 9-, 10- a 12-uholník',
  constraints: 'všetky uhly sú celé stupne',
  mistakes:
    'striedavé uhly počítané ako vedľajšie (180° − α); vonkajší uhol zamenený s vnútorným; súčet uhlov štvoruholníka 180° namiesto 360°; pri mnohouholníku súčet uhlov nevydelený počtom alebo stredový uhol 360° : n',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const p = retry((): Problem | null => {
      switch (variant.form) {
        case 'striedave':
        case 'suhlasne-vedlajsi': {
          const a = rng.int(25, 155);
          if (a === 90) return null;
          const answer = variant.form === 'striedave' ? a : 180 - a;
          return {
            vars: { a: deg(a) },
            answer,
            wrong: [180 - answer, Math.abs(90 - a), 360 - a, answer / 2, answer + 10],
            steps:
              variant.form === 'striedave'
                ? `Striedavé uhly pri rovnobežkách sú zhodné, preto β = α = ${deg(a)}.`
                : `Súhlasné uhly pri rovnobežkách sú zhodné: β = α = ${deg(a)}. Vedľajšie uhly majú spolu 180°: γ = 180° − ${deg(a)} = ${deg(180 - a)}.`,
            mistakeNote: 'Súhlasné aj striedavé uhly pri rovnobežkách majú rovnakú veľkosť. Súčet 180° majú až vedľajšie uhly.',
            difficulty: variant.form === 'striedave' ? 1 : 2,
          };
        }
        case 'vonkajsi': {
          const a = rng.int(25, 100);
          const b = rng.int(25, 100);
          const g = 180 - a - b;
          if (g < 15) return null;
          return {
            vars: { a: deg(a), b: deg(b) },
            answer: a + b,
            wrong: [g, 360 - a - b, 180 - a, 180 - b],
            steps: `Vnútorný uhol γ = 180° − ${deg(a)} − ${deg(b)} = ${deg(g)}. Vonkajší uhol je k nemu vedľajší: 180° − ${deg(g)} = ${deg(a + b)} (je to aj súčet α + β).`,
            mistakeNote: `Vonkajší uhol pri vrchole C je vedľajší k vnútornému uhlu γ, nie samotný uhol γ (${deg(g)}).`,
            difficulty: 2,
          };
        }
        case 'stvoruholnik': {
          const a = rng.int(40, 150);
          const b = rng.int(40, 150);
          const c = rng.int(40, 150);
          const d = 360 - a - b - c;
          if (d < 30 || d > 170) return null;
          return {
            vars: { a: deg(a), b: deg(b), c: deg(c) },
            answer: d,
            wrong: [Math.abs(180 - a - b - c), a + b + c - 180, 180 - d, d + 10].filter((x) => x > 0 && x < 360),
            steps: `Súčet vnútorných uhlov štvoruholníka je 360°. δ = 360° − ${deg(a)} − ${deg(b)} − ${deg(c)} = ${deg(d)}.`,
            mistakeNote: 'Súčet uhlov v štvoruholníku je 360° (štvoruholník sa dá uhlopriečkou rozdeliť na dva trojuholníky), nie 180°.',
            difficulty: 2,
          };
        }
        default: {
          const n = rng.pick([5, 6, 8, 9, 10, 12]);
          const sum = (n - 2) * 180;
          return {
            vars: { shape: POLYGONS_GEN[n] },
            answer: sum / n,
            wrong: [sum, 360 / n, 180 - 360 / n + 10, 180],
            steps: `Uhlopriečky z jedného vrcholu rozdelia mnohouholník na trojuholníky – je ich o 2 menej ako vrcholov, teda ${n - 2}. Súčet vnútorných uhlov je preto ${n - 2} · 180° = ${deg(sum)}. Pravidelný má všetky uhly rovnaké: ${deg(sum)} : ${n} = ${deg(sum / n)}.`,
            mistakeNote: `${deg(sum)} je súčet všetkých uhlov, ešte ho treba vydeliť počtom uhlov. ${deg(360 / n)} je stredový uhol, nie vnútorný.`,
            difficulty: 3,
          };
        }
      }
    });
    return {
      prompt: fill(variant.text, p.vars),
      correct: deg(p.answer),
      // Typical mistakes first; neighbours of the answer when several mistakes give the same number.
      distractors: [...p.wrong, p.answer + 10, p.answer - 10, p.answer + 20]
        .filter((x) => Number.isInteger(x) && x > 0 && x < 360)
        .map((x) => deg(x)),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: '°',
    };
  },
};
