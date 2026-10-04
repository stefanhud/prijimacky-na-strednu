import { fill } from '../../format';
import type { Difficulty } from '../../types';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface UhlyVariant extends Variant {
  form: 'trojuholnik' | 'vedlajsie' | 'vrcholove' | 'rovnoramenny';
}

const VARIANTS: UhlyVariant[] = [
  {
    id: 'trojuholnik',
    text: 'V trojuholníku ABC má uhol α veľkosť {a} a uhol β veľkosť {b}. Akú veľkosť má uhol γ?',
    form: 'trojuholnik',
  },
  { id: 'vedlajsie', text: 'Uhly α a β sú vedľajšie. Uhol α má veľkosť {a}. Akú veľkosť má uhol β?', form: 'vedlajsie' },
  {
    id: 'vrcholove',
    text: 'Dve priamky sa pretínajú a zvierajú štyri uhly. Jeden z nich má veľkosť {a}. Akú veľkosť má uhol k nemu vrcholový?',
    form: 'vrcholove',
  },
  {
    id: 'rovnoramenny',
    text: 'V rovnoramennom trojuholníku má uhol oproti základni veľkosť {a}. Akú veľkosť má každý z uhlov pri základni?',
    form: 'rovnoramenny',
  },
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

export const uhly: MathTemplate = {
  id: 'uhly',
  title: 'Uhly',
  topic: 'uhly',
  params: 'súčet uhlov v trojuholníku (α, β 25°–100°), vedľajšie uhly (20°–160°, nie 90°), vrcholové uhly, uhly v rovnoramennom trojuholníku (uhol pri hlavnom vrchole párny, 20°–140°)',
  constraints: 'všetky uhly sú celé stupne; tretí uhol trojuholníka má aspoň 15°',
  mistakes: 'súčet 360° namiesto 180°; zámena vedľajších a vrcholových uhlov; doplnok do 90°',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const p = retry((): Problem | null => {
      if (variant.form === 'trojuholnik') {
        const a = rng.int(25, 100);
        const b = rng.int(25, 100);
        const g = 180 - a - b;
        if (g < 15) return null;
        return {
          vars: { a: deg(a), b: deg(b) },
          answer: g,
          wrong: [360 - a - b, a + b, Math.abs(a - b), 90 - g > 0 ? 90 - g : g + 10],
          steps: `Súčet vnútorných uhlov trojuholníka je 180°. γ = 180° − ${deg(a)} − ${deg(b)} = ${deg(g)}.`,
          mistakeNote: 'Súčet uhlov v trojuholníku je 180°, nie 360° (360° je súčet uhlov v štvoruholníku).',
          difficulty: 1,
        };
      }
      if (variant.form === 'vedlajsie') {
        const a = rng.int(20, 160);
        if (a === 90) return null;
        return {
          vars: { a: deg(a) },
          answer: 180 - a,
          wrong: [Math.abs(90 - a), 360 - a, a],
          steps: `Vedľajšie uhly majú spolu 180°. β = 180° − ${deg(a)} = ${deg(180 - a)}.`,
          mistakeNote: 'Vedľajšie uhly majú súčet 180°. Rovnakú veľkosť majú vrcholové uhly.',
          difficulty: 1,
        };
      }
      if (variant.form === 'vrcholove') {
        const a = rng.int(20, 160);
        if (a === 90) return null;
        return {
          vars: { a: deg(a) },
          answer: a,
          wrong: [180 - a, 360 - a, Math.abs(90 - a)],
          steps: `Vrcholové uhly sú rovnako veľké. Uhol k nemu vrcholový má teda tiež ${deg(a)}.`,
          mistakeNote: 'Súčet 180° majú vedľajšie uhly. Vrcholové uhly sú zhodné.',
          difficulty: 1,
        };
      }
      const a = 2 * rng.int(10, 70);
      const base = (180 - a) / 2;
      return {
        vars: { a: deg(a) },
        answer: base,
        wrong: [180 - a, a, (180 - a) / 3, 90 - a / 2 + 10],
        steps: `Uhly pri základni rovnoramenného trojuholníka sú zhodné a spolu s uhlom oproti základni majú 180°. (180° − ${deg(a)}) : 2 = ${deg(base)}.`,
        mistakeNote: `Zvyšok do 180° (${deg(180 - a)}) sa delí medzi dva rovnaké uhly pri základni.`,
        difficulty: 2,
      };
    });
    return {
      prompt: fill(variant.text, p.vars),
      correct: deg(p.answer),
      distractors: [...p.wrong, p.answer + 10, p.answer - 10]
        .filter((x) => Number.isInteger(x) && x > 0 && x < 360)
        .map(deg),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: '°',
    };
  },
};
