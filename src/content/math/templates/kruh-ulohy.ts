import { fill, fmtNum, fmtUnit } from '../../format';
import type { Difficulty } from '../../types';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

interface Form extends Variant {
  form: 'otacky' | 'polomer' | 'medzikruzie' | 'polkruh';
}

/** Circle problems that go the other way or combine shapes: turns of a wheel, radius from the circumference, a ring, a half circle. */
const VARIANTS: Form[] = [
  {
    id: 'otacky',
    text: 'Koleso má priemer {d}. Koľkokrát sa otočí, keď prejde dráhu {s}? Počítaj s π = 3,14.',
    form: 'otacky',
  },
  { id: 'polomer', text: 'Obvod kruhu je {o}. Aký dlhý je jeho polomer? Počítaj s π = 3,14.', form: 'polomer' },
  {
    id: 'medzikruzie',
    text: 'Okolo kruhového bazéna s polomerom {r} vedie chodník široký {w}. Aký veľký je obsah chodníka? Počítaj s π = 3,14.',
    form: 'medzikruzie',
  },
  {
    id: 'polkruh',
    text: 'Okno nad dverami má tvar polkruhu s priemerom {d}. Aký veľký je obsah okna? Počítaj s π = 3,14.',
    form: 'polkruh',
  },
];

/** π = 3,14: everything is computed in hundredths, so the results are exact. */
const times314 = (x: number) => Math.round(x * 314) / 100;

interface Problem {
  vars: Record<string, string>;
  answer: number;
  unit?: string;
  wrong: number[];
  steps: string;
  mistakeNote: string;
  difficulty: Difficulty;
}

export const kruhUlohy: MathTemplate = {
  id: 'kruh-ulohy',
  title: 'Úlohy s kruhom: otáčky, polomer z obvodu, medzikružie, polkruh',
  topic: 'kruh',
  params:
    'otáčky: priemer kolesa 40–80 cm (po 10), 50–500 otáčok; polomer z obvodu: r 2–20 cm; medzikružie: bazén r 2–6 m, chodník 1–2 m; polkruh: priemer 60–160 cm (po 20); π = 3,14',
  constraints: 'dráha má najviac jedno desatinné miesto v metroch; počet otáčok je celé číslo; ostatné výsledky majú najviac 2 desatinné miesta',
  mistakes:
    'otáčky: polomer namiesto priemeru, bez π; polomer z obvodu: priemer namiesto polomeru (o : π); medzikružie: obsah celého veľkého kruhu alebo π · šírka²; polkruh: obsah celého kruhu, priemer ako polomer',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const p = retry((): Problem | null => {
      switch (variant.form) {
        case 'otacky': {
          const d = rng.pick(range(40, 80, 10)); // cm
          const k = rng.pick(range(50, 500, 10));
          // Path in metres = k · 3,14 · d / 100 = m · 3,14 with m = k · d / 100; one decimal iff m is a multiple of 5.
          const m = (k * d) / 100;
          if (m % 5 !== 0) return null;
          const s = (m * 314) / 100;
          return {
            vars: { d: fmtUnit(d, 'cm'), s: fmtUnit(s, 'm') },
            answer: k,
            wrong: [k * 2, Math.round(k / 2), Math.round((s * 100) / d), Math.round(k * 3.14)],
            steps: `Pri jednom otočení prejde koleso dĺžku obvodu: o = π · d = 3,14 · ${d} = ${fmtNum(times314(d))} cm = ${fmtNum(times314(d) / 100)} m. Počet otáčok: ${fmtNum(s)} : ${fmtNum(times314(d) / 100)} = ${k}.`,
            mistakeNote: 'Dráhu treba deliť obvodom kolesa (π · d), nie priemerom. A s polomerom by bol obvod 2 · π · r – nie π · r.',
            difficulty: 3,
          };
        }
        case 'polomer': {
          const r = rng.int(2, 20);
          const o = times314(2 * r);
          return {
            vars: { o: fmtUnit(o, 'cm') },
            answer: r,
            unit: 'cm',
            wrong: [2 * r, o / 2, r + 1, 3 * r],
            steps: `o = 2 · π · r, preto r = o : (2 · π) = ${fmtNum(o)} : 6,28 = ${r} cm.`,
            mistakeNote: `${fmtNum(o)} : 3,14 = ${2 * r} je priemer, nie polomer. Polomer je jeho polovica.`,
            difficulty: 2,
          };
        }
        case 'medzikruzie': {
          const r = rng.int(2, 6);
          const w = rng.int(1, 2);
          const R = r + w;
          const answer = times314(R * R - r * r);
          return {
            vars: { r: fmtUnit(r, 'm'), w: fmtUnit(w, 'm') },
            answer,
            unit: 'm²',
            wrong: [times314(R * R), times314(w * w), times314(r * r), times314(R * R + r * r)],
            steps: `Chodník je medzikružie. Veľký kruh má polomer ${r} + ${w} = ${R} m. S = π · ${R}² − π · ${r}² = 3,14 · (${R * R} − ${r * r}) = 3,14 · ${R * R - r * r} = ${fmtNum(answer)} m².`,
            mistakeNote: `Šírka chodníka nie je polomer. Od obsahu veľkého kruhu (${fmtNum(times314(R * R))} m²) treba odčítať obsah bazéna.`,
            difficulty: 3,
          };
        }
        default: {
          const d = rng.pick(range(60, 160, 20)); // cm
          const r = d / 2;
          const answer = times314(r * r) / 2;
          return {
            vars: { d: fmtUnit(d, 'cm') },
            answer,
            unit: 'cm²',
            wrong: [times314(r * r), times314(d * d) / 2, times314(d) / 2, times314(r)],
            steps: `Polomer r = ${d} : 2 = ${r} cm. Celý kruh: π · r² = 3,14 · ${fmtNum(r * r)} = ${fmtNum(times314(r * r))} cm². Polkruh je polovica: ${fmtNum(answer)} cm².`,
            mistakeNote: `${fmtNum(times314(r * r))} cm² je obsah celého kruhu – okno má len polovicu. A s priemerom namiesto polomeru by vyšiel štvornásobok.`,
            difficulty: 2,
          };
        }
      }
    });
    const show = (x: number) => (p.unit ? fmtUnit(Math.round(x * 100) / 100, p.unit) : fmtNum(x));
    return {
      prompt: fill(variant.text, p.vars),
      correct: show(p.answer),
      distractors: [...p.wrong, p.answer * 2, p.answer + 1].filter((x) => x > 0).map(show),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: p.unit,
    };
  },
};
