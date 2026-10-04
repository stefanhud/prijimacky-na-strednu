import { fill, fmtNum, fmtUnit, NBSP } from '../../format';
import { NOUNS, QUADRANTS, QUADRANTS_IN, withCount } from '../../forms';
import type { Difficulty, TaskType } from '../../types';
import { num } from '../expr';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

type Form = 'kvadrant' | 'os' | 'stred' | 'posun' | 'vzdialenost-os' | 'vzdialenost';

interface SuradniceVariant extends Variant {
  form: Form;
}

const UNIT_CM = 'Jednotka na oboch osiach má dĺžku 1 cm.';

const VARIANTS: SuradniceVariant[] = [
  { id: 'kvadrant', text: 'V ktorom kvadrante pravouhlej súradnicovej sústavy leží bod A{a}?', form: 'kvadrant', types: ['mc'] },
  { id: 'os', text: 'Bod B je obrazom bodu A{a} v osovej súmernosti podľa osi {axis}. {question}', form: 'os' },
  {
    id: 'stred',
    text: `Bod B je obrazom bodu A{a} v stredovej súmernosti so stredom v začiatku súradnicovej sústavy O[0;${NBSP}0]. {question}`,
    form: 'stred',
  },
  { id: 'posun', text: 'Bod A{a} posunieme o {dx} {horizontal} a o {dy} {vertical}. Tak vznikne bod B. {question}', form: 'posun' },
  { id: 'vzdialenost-os', text: `Body A{a} a B{b} ležia na priamke rovnobežnej s osou {axis}. ${UNIT_CM} Akú dĺžku má úsečka AB?`, form: 'vzdialenost-os' },
  { id: 'vzdialenost', text: `Aká je vzdialenosť bodov A{a} a B{b}? ${UNIT_CM}`, form: 'vzdialenost' },
];

/** [3; −2] (kept on one line) */
const pt = (x: number, y: number) => `[${fmtNum(x)};${NBSP}${fmtNum(y)}]`;
const quadrant = (x: number, y: number) => (x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2);
const QUESTION_POINT = 'Aké súradnice má bod B?';
const QUESTION_COORD = { x: 'Akú x-ovú súradnicu má bod B?', y: 'Akú y-ovú súradnicu má bod B?' };

/** Pythagorean triples that fit on a small grid. */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
  [8, 6, 10],
];

/** A whole number from −8 to 8, not 0. */
const coord = (int: (a: number, b: number) => number) => {
  const v = int(1, 8);
  return int(0, 1) ? v : -v;
};

interface Problem {
  vars: Record<string, string>;
  /** Point answer [x, y] (MC, or one coordinate asked in the open task) or a number. */
  point?: [number, number];
  wrongPoints?: [number, number][];
  answer?: number;
  wrong?: number[];
  steps: string;
  mistakeNote: string;
  difficulty: Difficulty;
}

/** For point answers: MC asks for the whole point, the open task for one coordinate. */
function pointQuestion(type: TaskType, asked: 'x' | 'y'): string {
  return type === 'mc' ? QUESTION_POINT : QUESTION_COORD[asked];
}

export const suradnice: MathTemplate = {
  id: 'suradnice',
  title: 'Pravouhlá súradnicová sústava',
  topic: 'suradnice',
  params:
    'súradnice celé čísla od −8 po 8 (nie 0); posun o 1–6 jednotiek; vzdialenosť na priamke rovnobežnej s osou (body na opačných stranách osi) a vzdialenosť podľa Pytagorovej vety (3-4-5, 6-8-10)',
  constraints: 'pri súmernostiach |x| ≠ |y|, aby sa zámena súradníc líšila od správneho obrazu; body v úlohe o vzdialenosti ležia v rozsahu −9 až 9',
  mistakes:
    'zámena osi x a y; zmena znamienka oboch súradníc pri osovej súmernosti; posun opačným smerom; sčítanie súradníc s rôznymi znamienkami bez absolútnej hodnoty; dx + dy namiesto Pytagorovej vety',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const asked: 'x' | 'y' = rng.pick(['x', 'y'] as const);
    const p = retry((): Problem | null => {
      const x = coord(rng.int);
      const y = coord(rng.int);
      if (Math.abs(x) === Math.abs(y)) return null;
      const a = pt(x, y);

      if (variant.form === 'kvadrant') {
        const q = quadrant(x, y);
        return {
          vars: { a },
          answer: q,
          wrong: [quadrant(y, x), quadrant(-x, y), quadrant(x, -y), quadrant(-x, -y)],
          steps: `Prvá súradnica (x = ${fmtNum(x)}) je ${x > 0 ? 'kladná' : 'záporná'}, druhá (y = ${fmtNum(y)}) je ${y > 0 ? 'kladná' : 'záporná'}. Bod preto leží ${QUADRANTS_IN[q]}.`,
          mistakeNote: 'Kvadranty sa číslujú proti smeru hodinových ručičiek: I. vpravo hore, II. vľavo hore, III. vľavo dole, IV. vpravo dole. Prvá súradnica je vždy x.',
          difficulty: 1,
        };
      }

      if (variant.form === 'os') {
        const axis = rng.pick(['x', 'y'] as const);
        const image: [number, number] = axis === 'x' ? [x, -y] : [-x, y];
        return {
          vars: { a, axis, question: pointQuestion(type, asked) },
          point: image,
          wrongPoints: [axis === 'x' ? [-x, y] : [x, -y], [-x, -y], [y, x], [image[1], image[0]]],
          steps:
            axis === 'x'
              ? `V osovej súmernosti podľa osi x sa x-ová súradnica nemení a y-ová zmení znamienko: A${a} → B${pt(...image)}.`
              : `V osovej súmernosti podľa osi y sa y-ová súradnica nemení a x-ová zmení znamienko: A${a} → B${pt(...image)}.`,
          mistakeNote: `Pri osovej súmernosti podľa osi ${axis} sa mení len znamienko ${axis === 'x' ? 'y-ovej' : 'x-ovej'} súradnice. Obraz je na opačnej strane osi ${axis}, rovnako ďaleko od nej.`,
          difficulty: 2,
        };
      }

      if (variant.form === 'stred') {
        const image: [number, number] = [-x, -y];
        return {
          vars: { a, question: pointQuestion(type, asked) },
          point: image,
          wrongPoints: [[-x, y], [x, -y], [y, x], [-y, -x]],
          steps: `V stredovej súmernosti so stredom O[0;${NBSP}0] zmenia znamienko obe súradnice: A${a} → B${pt(...image)}.`,
          mistakeNote: 'Stredová súmernosť podľa začiatku O otočí bod o 180°: obe súradnice zmenia znamienko. Ak zmeníš len jednu, dostaneš osovú súmernosť.',
          difficulty: 2,
        };
      }

      if (variant.form === 'posun') {
        const dx = rng.int(1, 6);
        const dy = rng.int(1, 6);
        if (dx === dy) return null;
        const right = rng.chance(0.5);
        const up = rng.chance(0.5);
        const sx = right ? dx : -dx;
        const sy = up ? dy : -dy;
        const image: [number, number] = [x + sx, y + sy];
        return {
          vars: {
            a,
            dx: withCount(dx, NOUNS.jednotka),
            dy: withCount(dy, NOUNS.jednotka),
            horizontal: right ? 'doprava' : 'doľava',
            vertical: up ? 'nahor' : 'nadol',
            question: pointQuestion(type, asked),
          },
          point: image,
          wrongPoints: [[x - sx, y + sy], [x + sx, y - sy], [x + sy, y + sx], [x - sx, y - sy]],
          steps: `${right ? 'Doprava' : 'Doľava'} sa mení x-ová súradnica: ${fmtNum(x)} ${right ? '+' : '−'} ${dx} = ${fmtNum(image[0])}. ${up ? 'Nahor' : 'Nadol'} sa mení y-ová súradnica: ${fmtNum(y)} ${up ? '+' : '−'} ${dy} = ${fmtNum(image[1])}. Bod B${pt(...image)}.`,
          mistakeNote: 'Doprava a nahor sa pripočítava, doľava a nadol odpočítava. Vodorovný posun mení x-ovú súradnicu, zvislý posun y-ovú.',
          difficulty: 2,
        };
      }

      if (variant.form === 'vzdialenost-os') {
        // The two varying coordinates lie on opposite sides of the axis, so signs matter.
        const axis = rng.pick(['x', 'y'] as const);
        const u = rng.int(1, 8);
        const v = -rng.int(1, 8);
        if (u === -v) return null;
        const [p1, p2] = rng.chance(0.5) ? [u, v] : [v, u];
        const fixed = axis === 'x' ? y : x;
        const A = axis === 'x' ? pt(p1, fixed) : pt(fixed, p1);
        const B = axis === 'x' ? pt(p2, fixed) : pt(fixed, p2);
        const coordName = axis === 'x' ? 'x-ové' : 'y-ové';
        const d = Math.abs(p1 - p2);
        return {
          vars: { a: A, b: B, axis },
          answer: d,
          wrong: [Math.abs(Math.abs(p1) - Math.abs(p2)), Math.abs(fixed), d + 1, d - 1, Math.abs(p1) * Math.abs(p2)],
          steps: `Body majú rovnakú ${axis === 'x' ? 'y-ovú' : 'x-ovú'} súradnicu, líšia sa len ${coordName} súradnice ${fmtNum(p1)} a ${fmtNum(p2)}. Dĺžka úsečky je ich rozdiel: ${fmtNum(Math.max(p1, p2))} − ${num(Math.min(p1, p2))} = ${d}, teda ${fmtUnit(d, 'cm')}.`,
          mistakeNote: `Body ležia na opačných stranách osi ${axis === 'x' ? 'y' : 'x'}, preto sa ich vzdialenosti od nej sčítajú: ${Math.abs(p1)} + ${Math.abs(p2)} = ${d}. Odčítaním ${Math.max(Math.abs(p1), Math.abs(p2))} − ${Math.min(Math.abs(p1), Math.abs(p2))} vyjde zlý výsledok.`,
          difficulty: 2,
        };
      }

      const [dx, dy, d] = rng.pick(TRIPLES);
      const bx = x + (rng.chance(0.5) ? dx : -dx);
      const by = y + (rng.chance(0.5) ? dy : -dy);
      if (Math.abs(bx) > 9 || Math.abs(by) > 9) return null;
      return {
        vars: { a, b: pt(bx, by) },
        answer: d,
        wrong: [dx + dy, dx * dx + dy * dy, Math.abs(dx - dy), d + 1],
        steps: `Rozdiel x-ových súradníc je ${Math.abs(bx - x)}, rozdiel y-ových ${Math.abs(by - y)}. To sú odvesny pravouhlého trojuholníka a vzdialenosť bodov je jeho prepona: √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${d}, teda ${fmtUnit(d, 'cm')}.`,
        mistakeNote: `Vzdialenosť nie je súčet rozdielov (${dx} + ${dy} = ${dx + dy}). Body nespája lomená čiara, ale úsečka – použi Pytagorovu vetu.`,
        difficulty: 3,
      };
    });

    if (variant.form === 'kvadrant') {
      return {
        prompt: fill(variant.text, p.vars),
        correct: QUADRANTS[p.answer!],
        distractors: [...p.wrong!, 0, 1, 2, 3].map((q) => QUADRANTS[q]),
        explanation: p.steps,
        commonMistake: p.mistakeNote,
        difficulty: p.difficulty,
      };
    }
    if (p.point) {
      const index = asked === 'x' ? 0 : 1;
      const fallback: [number, number][] = [
        [p.point[0] + 1, p.point[1]],
        [p.point[0], p.point[1] - 1],
        [p.point[0] - 1, p.point[1] + 1],
      ];
      return {
        prompt: fill(variant.text, p.vars),
        correct: type === 'mc' ? pt(...p.point) : fmtNum(p.point[index]),
        distractors:
          type === 'mc'
            ? [...p.wrongPoints!, ...fallback].map((q) => pt(...q))
            : [-p.point[index], p.point[1 - index], p.point[index] + 1, p.point[index] - 1].map((v) => fmtNum(v)),
        explanation: p.steps,
        commonMistake: p.mistakeNote,
        difficulty: p.difficulty,
      };
    }
    return {
      prompt: fill(variant.text, p.vars),
      correct: fmtUnit(p.answer!, 'cm'),
      distractors: [...p.wrong!, p.answer! + 2, p.answer! + 3].filter((v) => v > 0).map((v) => fmtUnit(v, 'cm')),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: 'cm',
    };
  },
};
