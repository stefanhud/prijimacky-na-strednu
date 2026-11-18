import { fmtNum, fmtUnit } from '../../format';
import type { Figure, FigurePoint } from '../../types';
import { beside, figure, frame } from '../figure';
import { sup } from '../expr';
import { variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * The Pythagorean theorem in a drawn figure (2026-11-17): the right triangle is not named, the
 * student has to find it in the picture – in a rectangle with its diagonal, in an isosceles
 * triangle with its height, and in a quadrilateral made of two right triangles, where the first
 * hypotenuse is a leg of the second triangle. Our own figures, drawn to scale and measured in the tests.
 */
type Kind = 'obdlznik-obvod' | 'obdlznik-obsah' | 'rovnoramenny-vyska' | 'rovnoramenny-obsah' | 'dva-trojuholniky';

interface PythagorasVariant extends Variant {
  kind: Kind;
}

const VARIANTS: PythagorasVariant[] = [
  { id: 'obdlznik-obvod', kind: 'obdlznik-obvod', text: 'Na obrázku je obdĺžnik s vyznačenou uhlopriečkou. Aký je jeho obvod?' },
  { id: 'obdlznik-obsah', kind: 'obdlznik-obsah', text: 'Na obrázku je obdĺžnik s vyznačenou uhlopriečkou. Aký je jeho obsah?' },
  { id: 'rovnoramenny-vyska', kind: 'rovnoramenny-vyska', text: 'Trojuholník na obrázku je rovnoramenný. Aká dlhá je jeho výška x na základňu?' },
  { id: 'rovnoramenny-obsah', kind: 'rovnoramenny-obsah', text: 'Trojuholník na obrázku je rovnoramenný, čiarkovane je vyznačená jeho výška na základňu. Aký je jeho obsah?' },
  {
    id: 'dva-trojuholniky',
    kind: 'dva-trojuholniky',
    text: 'Štvoruholník na obrázku je zložený z dvoch pravouhlých trojuholníkov. Aká dlhá je strana x?',
  },
];

/** Rectangles: the longer side, the shorter side and the diagonal (cm). */
export const RECTANGLES: readonly (readonly [number, number, number])[] = [
  [8, 6, 10],
  [12, 9, 15],
  [16, 12, 20],
  [12, 5, 13],
  [15, 8, 17],
  [20, 15, 25],
  [24, 10, 26],
  [24, 18, 30],
];

/** Isosceles triangles: the base, the height on it and the arm (cm). */
export const ISOSCELES: readonly (readonly [number, number, number])[] = [
  [6, 4, 5],
  [12, 8, 10],
  [10, 12, 13],
  [16, 15, 17],
  [16, 6, 10],
  [18, 12, 15],
  [24, 9, 15],
  [24, 5, 13],
  [30, 8, 17],
];

/**
 * Two right triangles with a common side: legs a and b give the hypotenuse c, and c with the leg d
 * gives the hypotenuse e – the side the task asks for (cm).
 */
export const CHAINS: readonly (readonly [a: number, b: number, c: number, d: number, e: number])[] = [
  [9, 12, 15, 8, 17],
  [12, 9, 15, 8, 17],
  [9, 12, 15, 20, 25],
  [12, 9, 15, 20, 25],
  [16, 12, 20, 15, 25],
  [12, 16, 20, 21, 29],
  [16, 12, 20, 21, 29],
];

type P = FigurePoint;
const cm = (x: number) => fmtUnit(x, 'cm');
const cm2 = (x: number) => fmtUnit(x, `cm${sup(2)}`);
const tenth = (x: number) => Math.round(x * 10) / 10;

export const pytagorasZObrazka: MathTemplate = {
  id: 'pytagoras-z-obrazka',
  title: 'Pytagorova veta v obrázku: obdĺžnik s uhlopriečkou, rovnoramenný trojuholník s výškou, dva pravouhlé trojuholníky',
  topic: 'pytagorova-veta',
  params: 'celočíselné pravouhlé trojuholníky: obdĺžniky 8 × 6 až 24 × 18 cm, rovnoramenné trojuholníky so základňou 6–30 cm, dvojice trojuholníkov so spoločnou stranou (9-12-15 a 8-15-17, 12-16-20 a 20-21-29 …)',
  constraints: 'obrázok je v mierke; pri obdĺžniku je označená jedna strana a uhlopriečka, pri rovnoramennom trojuholníku základňa a rameno, pri dvoch trojuholníkoch tri strany – spoločná strana označená nie je',
  mistakes:
    'obdĺžnik: uhlopriečka použitá ako strana, obvod trojuholníka; rovnoramenný trojuholník: celá základňa namiesto polovice, štvorce sčítané namiesto odčítaných, rameno ako výška; dva trojuholníky: spoločná strana ako výsledok, súčet strán',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { kind } = variant;

    if (kind === 'obdlznik-obvod' || kind === 'obdlznik-obsah') {
      const [w, h, u] = rng.pick(RECTANGLES);
      const widthGiven = rng.chance(0.5);
      const [known, missing] = widthGiven ? [w, h] : [h, w];
      const pts: P[] = [[0, 0], [w, 0], [w, h], [0, h]];
      const f = frame(pts);
      const q = pts.map(f.at);
      const inner = f.at([w / 2, h / 2]);
      const picture: Figure = figure(f, {
        polygons: [q],
        lines: [{ from: q[0], to: q[2] }],
        rightAngles: [{ at: q[1], a: q[0], b: q[2] }],
        labels: [
          widthGiven ? { at: beside(q[0], q[1], inner, cm(w)), text: cm(w) } : { at: beside(q[1], q[2], inner, cm(h)), text: cm(h) },
          { at: beside(q[0], q[2], q[1], cm(u)), text: cm(u) },
        ],
        description: `Obdĺžnik s uhlopriečkou z ľavého dolného do pravého horného vrcholu. Označená je ${widthGiven ? `dolná strana ${cm(w)}` : `pravá strana ${cm(h)}`} a uhlopriečka ${cm(u)}.`,
      });
      const steps = `Uhlopriečka delí obdĺžnik na dva pravouhlé trojuholníky, v ktorých je preponou. Druhá strana obdĺžnika: √(${u}² − ${known}²) = √${u * u - known * known} = ${missing} cm.`;
      if (kind === 'obdlznik-obvod') {
        const o = 2 * (w + h);
        return {
          prompt: variant.text,
          correct: cm(o),
          distractors: [2 * (known + u), known + missing + u, 2 * known + u, w * h, o + 2 * missing, o - 4].map(cm),
          explanation: `${steps} Obvod: 2 · (${w} + ${h}) = ${o} cm.`,
          commonMistake: `Uhlopriečka (${u} cm) nie je strana obdĺžnika – do obvodu nepatrí. Druhú stranu treba vypočítať Pytagorovou vetou.`,
          difficulty: 3,
          unit: 'cm',
          figure: picture,
        };
      }
      return {
        prompt: variant.text,
        correct: cm2(w * h),
        distractors: [known * u, (w * h) / 2, 2 * (w + h), known * (u - known), w * h + known, known * known].map(cm2),
        explanation: `${steps} Obsah: ${w} · ${h} = ${w * h} cm².`,
        commonMistake: `${known} · ${u} = ${known * u} cm² násobí stranu uhlopriečkou. Obsah obdĺžnika je súčin jeho dvoch strán – druhú treba najprv vypočítať.`,
        difficulty: 3,
        unit: `cm${sup(2)}`,
        figure: picture,
      };
    }

    if (kind === 'rovnoramenny-vyska' || kind === 'rovnoramenny-obsah') {
      const [z, v, r] = rng.pick(ISOSCELES);
      const half = z / 2;
      const askHeight = kind === 'rovnoramenny-vyska';
      const pts: P[] = [[0, 0], [z, 0], [half, v]];
      const f = frame(pts);
      const q = pts.map(f.at);
      const foot = f.at([half, 0]);
      const inner = f.at([half, v / 3]);
      const picture: Figure = figure(f, {
        polygons: [q],
        lines: [{ from: q[2], to: foot, dashed: true }],
        rightAngles: [{ at: foot, a: q[2], b: q[1] }],
        labels: [
          { at: beside(q[0], q[1], inner, cm(z)), text: cm(z) },
          { at: beside(q[1], q[2], inner, cm(r)), text: cm(r) },
          askHeight ? { at: beside(q[2], foot, q[1], 'x', 1, 0.6), text: 'x', unknown: true } : null,
        ],
        description: `Rovnoramenný trojuholník so základňou ${cm(z)} dole a ramenom ${cm(r)}. Čiarkovane je vyznačená výška na základňu${askHeight ? ', označená x' : ''}.`,
      });
      const steps = `Výška delí základňu na dve polovice po ${half} cm a s ramenom tvorí pravouhlý trojuholník, v ktorom je rameno preponou: v = √(${r}² − ${half}²) = √${r * r - half * half} = ${v} cm.`;
      if (askHeight) {
        return {
          prompt: variant.text,
          correct: cm(v),
          distractors: [tenth(Math.hypot(r, half)), half, r, tenth(Math.sqrt(Math.abs(r * r - z * z))), r - half, v + 2, v - 1].filter((x) => x > 0 && x !== v).map(cm),
          explanation: steps,
          commonMistake: `Odvesnou je polovica základne (${half} cm), nie celá základňa. Rameno je prepona, preto sa štvorce odčítavajú, nie sčítavajú.`,
          difficulty: 2,
          unit: 'cm',
          figure: picture,
        };
      }
      const S = (z * v) / 2;
      return {
        prompt: variant.text,
        correct: cm2(S),
        distractors: [z * v, (z * r) / 2, (half * v) / 2, z + 2 * r, (r * r) / 2, S + z].map((x) => cm2(tenth(x))),
        explanation: `${steps} Obsah: ${z} · ${v} : 2 = ${fmtNum(S)} cm².`,
        commonMistake: `${z} · ${r} : 2 = ${fmtNum((z * r) / 2)} cm² počíta s ramenom namiesto výšky. Výška na obrázku označená nie je – treba ju vypočítať.`,
        difficulty: 3,
        unit: `cm${sup(2)}`,
        figure: picture,
      };
    }

    const [a, b, c, d, e] = rng.pick(CHAINS);
    const pts: P[] = [[0, 0], [a, 0], [a, b], [a - (d * b) / c, b + (d * a) / c]];
    const f = frame(pts);
    const q = pts.map(f.at);
    const inner = f.at([(2 * a) / 3, b / 2]);
    const upper = f.at([(a + pts[3][0]) / 3, (b + pts[3][1]) / 3 + b / 3]);
    const picture: Figure = figure(f, {
      polygons: [q],
      lines: [{ from: q[0], to: q[2] }],
      rightAngles: [
        { at: q[1], a: q[0], b: q[2] },
        { at: q[2], a: q[0], b: q[3] },
      ],
      labels: [
        { at: beside(q[0], q[1], inner, cm(a)), text: cm(a) },
        { at: beside(q[1], q[2], inner, cm(b)), text: cm(b) },
        { at: beside(q[2], q[3], upper, cm(d)), text: cm(d) },
        { at: beside(q[3], q[0], upper, 'x'), text: 'x', unknown: true },
      ],
      description:
        `Štvoruholník rozdelený uhlopriečkou na dva pravouhlé trojuholníky. Dolný má odvesny ${cm(a)} (dole) a ${cm(b)} (vpravo) a pravý uhol medzi nimi. ` +
        `Horný má pravý uhol pri pravom hornom vrchole dolného trojuholníka, jeho odvesnami sú spoločná uhlopriečka a strana ${cm(d)}; jeho prepona je strana x.`,
    });
    return {
      prompt: variant.text,
      correct: cm(e),
      distractors: [c, c + d, a + b + d, tenth(Math.hypot(a, d)), e + 2, e - 2, d + a].filter((x) => x !== e).map(cm),
      explanation:
        `Spoločná strana oboch trojuholníkov je preponou dolného trojuholníka: √(${a}² + ${b}²) = √${a * a + b * b} = ${c} cm. ` +
        `V hornom trojuholníku je odvesnou, druhá odvesna má ${d} cm a strana x je prepona: x = √(${c}² + ${d}²) = √${c * c + d * d} = ${e} cm.`,
      commonMistake: `${c} cm je dĺžka spoločnej strany – to je len prvý krok. Strana x je preponou druhého trojuholníka.`,
      difficulty: 3,
      unit: 'cm',
      figure: picture,
    };
  },
};
