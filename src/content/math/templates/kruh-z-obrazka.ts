import { fill, fmtNum, fmtUnit } from '../../format';
import type { Figure, FigurePoint } from '../../types';
import { beside, figure, frame } from '../figure';
import { sup } from '../expr';
import { variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Circles and parts of circles in a drawn figure (2026-11-17): a circle in a square and a quarter
 * of a circle with a shaded part, a window (a rectangle with a half circle) and a playing field (a
 * rectangle with two half circles). Our own shapes, drawn to scale; π = 3,14, so every result has
 * at most two decimal places. The tests measure the drawn shapes.
 */
type Kind = 'vpisany' | 'stvrtkruh' | 'stvrtkruh-zvysok' | 'okno' | 'ihrisko-obvod' | 'ihrisko-obsah';

interface CircleVariant extends Variant {
  kind: Kind;
}

const PI_NOTE = 'Počítaj s π = 3,14.';

const VARIANTS: CircleVariant[] = [
  { id: 'vpisany', kind: 'vpisany', text: `Do štvorca na obrázku je vpísaný kruh. Aký obsah má vyfarbená časť štvorca? ${PI_NOTE}` },
  {
    id: 'stvrtkruh',
    kind: 'stvrtkruh',
    text: `V štvorci na obrázku je vyfarbená štvrtina kruhu, ktorého stred leží vo vrchole štvorca. Aký obsah má vyfarbená časť? ${PI_NOTE}`,
  },
  {
    id: 'stvrtkruh-zvysok',
    kind: 'stvrtkruh-zvysok',
    text: `V štvorci na obrázku je štvrtina kruhu, ktorého stred leží vo vrchole štvorca. Aký obsah má vyfarbená časť štvorca? ${PI_NOTE}`,
  },
  // {what}: „obvod“ or „obsah“.
  { id: 'okno', kind: 'okno', text: `Okno na obrázku má tvar obdĺžnika, na ktorom je polkruh. Aký {what} má celé okno? ${PI_NOTE}` },
  {
    id: 'ihrisko-obvod',
    kind: 'ihrisko-obvod',
    text: `Ihrisko na obrázku tvorí obdĺžnik a dva polkruhy. Aký dlhý je plot okolo celého ihriska? ${PI_NOTE}`,
  },
  { id: 'ihrisko-obsah', kind: 'ihrisko-obsah', text: `Ihrisko na obrázku tvorí obdĺžnik a dva polkruhy. Aký obsah má celé ihrisko? ${PI_NOTE}` },
];

/** π = 3,14: computed in hundredths, so the results are exact. */
const times314 = (x: number) => Math.round(x * 314) / 100;

/** Sides of the squares in cm (even, so the radius is whole). */
export const SQUARES = [4, 6, 8, 10, 12, 20];
/** Windows in decimetres: width (even) and height of the rectangle. */
export const WINDOWS: readonly (readonly [number, number])[] = [
  [6, 9],
  [8, 12],
  [8, 15],
  [10, 14],
  [12, 16],
  [12, 20],
];
/** Playing fields in metres: length of the straight part and width (the diameter of the half circles). */
export const FIELDS: readonly (readonly [number, number])[] = [
  [40, 20],
  [50, 20],
  [50, 30],
  [60, 40],
  [80, 40],
  [90, 60],
];

type P = FigurePoint;

export const kruhZObrazka: MathTemplate = {
  id: 'kruh-z-obrazka',
  title: 'Kruh v obrázku: kruh vpísaný do štvorca, štvrtina kruhu, okno s polkruhom, ihrisko s dvoma polkruhmi',
  topic: 'kruh',
  params:
    'štvorec so stranou 4–20 cm (párna); okno: šírka 6–12 dm, výška obdĺžnika 9–20 dm; ihrisko: rovná časť 40–90 m, šírka 20–60 m; π = 3,14',
  constraints: 'obrázok je v mierke; polomer je vždy celé číslo, výsledok má najviac dve desatinné miesta; priemer polkruhu je na obrázku čiarkovaný a do obvodu nepatrí',
  mistakes:
    'vpísaný kruh: obsah samého kruhu, strana štvorca ako polomer, obvod kruhu namiesto obsahu; štvrtina kruhu: celý kruh, polovica strany ako polomer; okno a ihrisko: celý kruh namiesto polkruhu, priemer ako polomer, čiarkovaný priemer pripočítaný k obvodu, oblúk vynechaný',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { kind } = variant;

    if (kind === 'vpisany' || kind === 'stvrtkruh' || kind === 'stvrtkruh-zvysok') {
      const a = rng.pick(SQUARES);
      const cm = (x: number) => fmtUnit(x, 'cm');
      const cm2 = (x: number) => fmtUnit(x, `cm${sup(2)}`);
      const pts: P[] = [[0, 0], [a, 0], [a, a], [0, a]];
      const f = frame(pts, { maxH: 62 });
      const q = pts.map(f.at);
      const inner = f.at([a / 2, a / 2]);
      const side = { at: beside(q[0], q[1], inner, cm(a)), text: cm(a) };
      const square = { shape: 'rect' as const, from: q[3], to: q[1] };

      if (kind === 'vpisany') {
        const r = a / 2;
        const answer = a * a - times314(r * r);
        const picture: Figure = figure(f, {
          fills: [
            { ...square, tone: 'shade' },
            { shape: 'circle', center: inner, r: r * f.scale, tone: 'paper' },
          ],
          polygons: [q],
          arcs: [{ center: inner, r: r * f.scale }],
          labels: [side],
          description: `Štvorec so stranou ${cm(a)}, do ktorého je vpísaný kruh (dotýka sa všetkých štyroch strán). Vyfarbená je časť štvorca mimo kruhu.`,
        });
        return {
          prompt: variant.text,
          correct: cm2(answer),
          distractors: [times314(r * r), a * a - times314(a), a * a - times314(r), a * a - times314(r * r) / 2, a * a, answer + r].filter((x) => x > 0).map(cm2),
          explanation: `Štvorec: ${a} · ${a} = ${a * a} cm². Polomer kruhu je polovica strany: r = ${r} cm, obsah kruhu π · r² = 3,14 · ${r * r} = ${fmtNum(times314(r * r))} cm². Vyfarbená časť: ${a * a} − ${fmtNum(times314(r * r))} = ${fmtNum(answer)} cm².`,
          commonMistake: `Strana štvorca (${a} cm) je priemer vpísaného kruhu, nie polomer. A ${fmtNum(times314(r * r))} cm² je obsah kruhu – vyfarbená je časť okolo neho.`,
          difficulty: 2,
          unit: `cm${sup(2)}`,
          figure: picture,
        };
      }

      const quarter = times314(a * a) / 4;
      const rest = kind === 'stvrtkruh-zvysok';
      const answer = rest ? a * a - quarter : quarter;
      const disc = { shape: 'circle' as const, center: q[0], r: a * f.scale, clip: { from: q[3], to: q[1] } };
      const picture: Figure = figure(f, {
        fills: rest ? [{ ...square, tone: 'shade' }, { ...disc, tone: 'paper' }] : [{ ...disc, tone: 'shade' }],
        polygons: [q],
        arcs: [{ center: q[0], r: a * f.scale, from: 0, to: 90 }],
        labels: [side],
        description:
          `Štvorec so stranou ${cm(a)}. Z ľavého dolného vrcholu je nakreslená štvrtina kruhu s polomerom rovným strane štvorca – oblúk spája pravý dolný a ľavý horný vrchol. ` +
          (rest ? 'Vyfarbená je časť štvorca mimo štvrtiny kruhu.' : 'Vyfarbená je štvrtina kruhu.'),
      });
      return {
        prompt: variant.text,
        correct: cm2(answer),
        distractors: (rest
          ? [quarter, a * a - times314(a * a) / 2, a * a - times314((a / 2) * (a / 2)), a * a - times314(a) / 2, a * a, answer + a]
          : [times314(a * a), times314(a * a) / 2, times314((a / 2) * (a / 2)), a * a - quarter, times314(a) / 2, answer + a]
        )
          .filter((x) => x > 0)
          .map(cm2),
        explanation:
          `Polomer kruhu je strana štvorca: r = ${a} cm. Celý kruh by mal π · r² = 3,14 · ${a * a} = ${fmtNum(times314(a * a))} cm², jeho štvrtina ${fmtNum(times314(a * a))} : 4 = ${fmtNum(quarter)} cm².` +
          (rest ? ` Štvorec: ${a} · ${a} = ${a * a} cm². Vyfarbená časť: ${a * a} − ${fmtNum(quarter)} = ${fmtNum(answer)} cm².` : ''),
        commonMistake: rest
          ? `${fmtNum(quarter)} cm² je obsah štvrtiny kruhu – vyfarbený je zvyšok štvorca. Polomerom je celá strana štvorca, nie jej polovica.`
          : `Polomerom je celá strana štvorca (${a} cm), nie jej polovica. A vyfarbená je len štvrtina kruhu, nie celý kruh.`,
        difficulty: rest ? 3 : 2,
        unit: `cm${sup(2)}`,
        figure: picture,
      };
    }

    if (kind === 'okno') {
      const perimeter = rng.chance(0.5);
      const [w, h] = rng.pick(WINDOWS);
      const r = w / 2;
      const dm = (x: number) => fmtUnit(x, 'dm');
      const pts: P[] = [[0, 0], [w, 0], [w, h], [0, h]];
      const f = frame([...pts, [r, h + r]]);
      const q = pts.map(f.at);
      const inner = f.at([r, h / 2]);
      const picture: Figure = figure(f, {
        lines: [
          { from: q[3], to: q[0] },
          { from: q[0], to: q[1] },
          { from: q[1], to: q[2] },
          { from: q[3], to: q[2], dashed: true },
        ],
        arcs: [{ center: f.at([r, h]), r: r * f.scale, from: 0, to: 180 }],
        labels: [
          { at: beside(q[0], q[1], inner, dm(w)), text: dm(w) },
          { at: beside(q[3], q[0], inner, dm(h)), text: dm(h) },
        ],
        description: `Okno: obdĺžnik široký ${dm(w)} a vysoký ${dm(h)}, na jeho hornej strane je polkruh s priemerom ${dm(w)}. Hranica medzi obdĺžnikom a polkruhom je čiarkovaná.`,
      });
      if (perimeter) {
        const arc = times314(w) / 2;
        const answer = w + 2 * h + arc;
        return {
          prompt: fill(variant.text, { what: 'obvod' }),
          correct: dm(answer),
          distractors: [w + 2 * h + times314(w), 2 * w + 2 * h + arc, w + 2 * h, 2 * w + 2 * h, w + 2 * h + times314(w) / 4, answer + w].map(dm),
          explanation:
            `Obvod tvoria tri strany obdĺžnika a oblúk polkruhu. Strany: ${w} + ${h} + ${h} = ${w + 2 * h} dm. Oblúk je polovica kružnice s priemerom ${w} dm: ` +
            `π · d : 2 = 3,14 · ${w} : 2 = ${fmtNum(arc)} dm. Spolu: ${w + 2 * h} + ${fmtNum(arc)} = ${fmtNum(answer)} dm.`,
          commonMistake: 'Čiarkovaná čiara leží vnútri okna – do obvodu nepatrí. Oblúk je len polovica kružnice, nie celá.',
          difficulty: 3,
          unit: 'dm',
          figure: picture,
        };
      }
      const half = times314(r * r) / 2;
      const answer = w * h + half;
      const dm2 = (x: number) => fmtUnit(x, `dm${sup(2)}`);
      return {
        prompt: fill(variant.text, { what: 'obsah' }),
        correct: dm2(answer),
        distractors: [w * h + times314(r * r), w * h + times314(w * w) / 2, w * h, w * h + times314(w) / 2, w * (h + r), answer + w].map(dm2),
        explanation:
          `Obdĺžnik: ${w} · ${h} = ${w * h} dm². Polkruh má polomer ${w} : 2 = ${r} dm: π · r² : 2 = 3,14 · ${r * r} : 2 = ${fmtNum(half)} dm². ` +
          `Spolu: ${w * h} + ${fmtNum(half)} = ${fmtNum(answer)} dm².`,
        commonMistake: `Šírka okna (${w} dm) je priemer polkruhu – polomer je ${r} dm. A polkruh je len polovica kruhu.`,
        difficulty: 3,
        unit: `dm${sup(2)}`,
        figure: picture,
      };
    }

    const [l, d] = rng.pick(FIELDS);
    const r = d / 2;
    const m = (x: number) => fmtUnit(x, 'm');
    const pts: P[] = [[0, 0], [l, 0], [l, d], [0, d]];
    const f = frame([...pts, [-r, 0], [l + r, 0]], { maxH: 44 });
    const q = pts.map(f.at);
    const inner = f.at([l / 2, r]);
    const picture: Figure = figure(f, {
      lines: [
        { from: q[0], to: q[1] },
        { from: q[3], to: q[2] },
        { from: q[0], to: q[3], dashed: true },
        { from: q[1], to: q[2], dashed: true },
      ],
      arcs: [
        { center: f.at([0, r]), r: r * f.scale, from: 90, to: 270 },
        { center: f.at([l, r]), r: r * f.scale, from: -90, to: 90 },
      ],
      labels: [
        { at: beside(q[0], q[1], inner, m(l)), text: m(l) },
        { at: beside(q[1], q[2], f.at([l + r, r]), m(d), 1.5), text: m(d) },
      ],
      description: `Ihrisko: obdĺžnik dlhý ${m(l)} a široký ${m(d)}, ku ktorého kratším stranám sú pripojené polkruhy s priemerom ${m(d)}. Hranice medzi obdĺžnikom a polkruhmi sú čiarkované.`,
    });
    if (kind === 'ihrisko-obvod') {
      const answer = 2 * l + times314(d);
      return {
        prompt: variant.text,
        correct: m(answer),
        distractors: [2 * l + 2 * d + times314(d), 2 * l + times314(d) / 2, 2 * l + 2 * times314(d), 2 * (l + d), 2 * l, answer + d].map(m),
        explanation:
          `Plot tvoria dve rovné strany a dva polkruhové oblúky. Rovné strany: 2 · ${l} = ${2 * l} m. Dva polkruhy s priemerom ${d} m dajú spolu celú kružnicu: ` +
          `π · d = 3,14 · ${d} = ${fmtNum(times314(d))} m. Spolu: ${2 * l} + ${fmtNum(times314(d))} = ${fmtNum(answer)} m.`,
        commonMistake: 'Čiarkované čiary ležia vnútri ihriska – plot tam nevedie. Dva polkruhy tvoria spolu jednu celú kružnicu, nie dve.',
        difficulty: 3,
        unit: 'm',
        figure: picture,
      };
    }
    const answer = l * d + times314(r * r);
    const m2 = (x: number) => fmtUnit(x, `m${sup(2)}`);
    return {
      prompt: variant.text,
      correct: m2(answer),
      distractors: [l * d + times314(d * d), l * d + times314(r * r) / 2, l * d + 2 * times314(r * r), l * d, l * d + times314(d), answer + d].map(m2),
      explanation:
        `Obdĺžnik: ${l} · ${d} = ${l * d} m². Dva polkruhy s polomerom ${d} : 2 = ${r} m dajú spolu celý kruh: π · r² = 3,14 · ${r * r} = ${fmtNum(times314(r * r))} m². ` +
        `Spolu: ${l * d} + ${fmtNum(times314(r * r))} = ${fmtNum(answer)} m².`,
      commonMistake: `Šírka ihriska (${d} m) je priemer polkruhov – polomer je ${r} m. Dva polkruhy tvoria spolu jeden kruh.`,
      difficulty: 3,
      unit: `m${sup(2)}`,
      figure: picture,
    };
  },
};
