import { fill, fmtNum, fmtUnit } from '../../format';
import type { GridFigure } from '../../types';
import { range, type Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * The area of a polygon drawn on a square grid with slanted edges (T9 2023, 2026 ask it every year
 * or two). Every polygon is a rectangle with right triangles cut off its corners, so the area is
 * the rectangle minus the triangles – the method the explanation shows. The tests recompute the
 * area from the drawn vertices.
 */
interface GridVariant extends Variant {
  kind: 'mnohouholnik' | 'stvorec';
  /** Side of one grid square in cm. */
  side: number;
}

const VARIANTS: GridVariant[] = [
  {
    id: 'obsah',
    kind: 'mnohouholnik',
    side: 1,
    text: 'Na obrázku je v štvorcovej sieti nakreslený {shape}. Strana každého štvorčeka meria 1 cm. Aký obsah má tento {shape}?',
  },
  {
    id: 'vacsie-stvorceky',
    kind: 'mnohouholnik',
    side: 2,
    text: 'Na obrázku je v štvorcovej sieti nakreslený {shape}. Strana každého štvorčeka meria 2 cm. Aký obsah má tento {shape}?',
  },
  {
    id: 'sikmy-stvorec',
    kind: 'stvorec',
    side: 1,
    text: 'Na obrázku je v štvorcovej sieti nakreslený štvorec, ktorého strany neležia na čiarach siete. Strana každého štvorčeka meria 1 cm. Aký obsah má tento štvorec?',
  },
];

/** Names by the number of vertices (nominative, masculine: „nakreslený päťuholník“). */
const SHAPES: Record<number, string> = { 3: 'trojuholník', 4: 'štvoruholník', 5: 'päťuholník', 6: 'šesťuholník' };

const COLS = 9;
const ROWS = 7;

type Point = [number, number];
/** A corner cut: legs along the horizontal (h) and vertical (v) side of the rectangle. */
interface Cut {
  h: number;
  v: number;
}
type Corner = 'tl' | 'tr' | 'br' | 'bl';

/** Shoelace formula (the tests use it too, independently). */
const shoelace = (pts: Point[]) => Math.abs(pts.reduce((s, [x1, y1], i) => s + x1 * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y1, 0)) / 2;

/** The rectangle [x0, x0 + w] × [y0, y0 + h] with cut corners, clockwise from the top left (y grows downwards). */
function outline(x0: number, y0: number, w: number, h: number, cuts: Partial<Record<Corner, Cut>>): Point[] {
  const { tl, tr, br, bl } = cuts;
  const raw: Point[] = [
    ...(tl ? ([[x0, y0 + tl.v], [x0 + tl.h, y0]] as Point[]) : ([[x0, y0]] as Point[])),
    ...(tr ? ([[x0 + w - tr.h, y0], [x0 + w, y0 + tr.v]] as Point[]) : ([[x0 + w, y0]] as Point[])),
    ...(br ? ([[x0 + w, y0 + h - br.v], [x0 + w - br.h, y0 + h]] as Point[]) : ([[x0 + w, y0 + h]] as Point[])),
    ...(bl ? ([[x0 + bl.h, y0 + h], [x0, y0 + h - bl.v]] as Point[]) : ([[x0, y0 + h]] as Point[])),
  ];
  // Cuts that meet leave the same point twice; points on a straight edge are not vertices.
  const distinct = raw.filter((p, i) => {
    const q = raw[(i + 1) % raw.length];
    return p[0] !== q[0] || p[1] !== q[1];
  });
  return distinct.filter((p, i) => {
    const a = distinct[(i + distinct.length - 1) % distinct.length];
    const b = distinct[(i + 1) % distinct.length];
    return (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0]) !== 0;
  });
}

/** Whether a point lies inside or on a convex polygon (clockwise on screen). */
function inside(pts: Point[], [x, y]: [number, number]): boolean {
  const signs = pts.map(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    return (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1);
  });
  return signs.every((s) => s >= -1e-9) || signs.every((s) => s <= 1e-9);
}

/** Squares wholly inside, and squares the polygon covers at least partly – two ways students miscount. */
function countSquares(pts: Point[]): { whole: number; touched: number } {
  let whole = 0;
  let touched = 0;
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      const corners: Point[] = [
        [x, y],
        [x + 1, y],
        [x, y + 1],
        [x + 1, y + 1],
      ];
      if (corners.every((c) => inside(pts, c))) whole++;
      else if (range(1, 3).some((i) => range(1, 3).some((j) => inside(pts, [x + i / 4, y + j / 4])))) touched++;
    }
  }
  return { whole, touched: whole + touched };
}

interface Figure {
  w: number;
  h: number;
  cuts: [Corner, Cut][];
  points: Point[];
}

function polygonFigure(rng: Rng): Figure {
  return retry(() => {
    const w = rng.int(3, 7);
    const h = rng.int(3, 5);
    const corners = rng.shuffle<Corner>(['tl', 'tr', 'br', 'bl']).slice(0, rng.int(1, 3));
    const cuts = corners.map((c): [Corner, Cut] => [c, { h: rng.int(1, w), v: rng.int(1, h) }]);
    const leg = (c: Corner) => cuts.find(([k]) => k === c)?.[1];
    const side = (a: Corner, b: Corner, key: 'h' | 'v', max: number) => (leg(a)?.[key] ?? 0) + (leg(b)?.[key] ?? 0) <= max;
    if (!side('tl', 'tr', 'h', w) || !side('bl', 'br', 'h', w) || !side('tl', 'bl', 'v', h) || !side('tr', 'br', 'v', h)) return null;
    const x0 = rng.int(1, COLS - 1 - w);
    const y0 = rng.int(1, ROWS - 1 - h);
    const points = outline(x0, y0, w, h, Object.fromEntries(cuts));
    if (!SHAPES[points.length]) return null;
    return { w, h, cuts, points };
  });
}

function squareFigure(rng: Rng): Figure {
  return retry(() => {
    const p = rng.int(1, 3);
    const q = rng.int(1, 4);
    const s = p + q;
    if (s > 5 || p === q) return null;
    const x0 = rng.int(1, COLS - 1 - s);
    const y0 = rng.int(1, ROWS - 1 - s);
    const cuts: [Corner, Cut][] = [
      ['tl', { h: p, v: q }],
      ['tr', { h: q, v: p }],
      ['br', { h: p, v: q }],
      ['bl', { h: q, v: p }],
    ];
    return { w: s, h: s, cuts, points: outline(x0, y0, s, s, Object.fromEntries(cuts)) };
  });
}

export const obsahVSieti: MathTemplate = {
  id: 'obsah-v-sieti',
  title: 'Obsah mnohouholníka v štvorcovej sieti',
  topic: 'trojuholniky',
  params:
    'sieť 9 × 7 štvorčekov; mnohouholník: obdĺžnik 3–7 × 3–5 štvorčekov s 1–3 odrezanými rohmi (pravouhlé trojuholníky), 3 až 6 vrcholov; šikmý štvorec so stranou p, q (1–4) štvorčeka; strana štvorčeka 1 cm alebo 2 cm',
  constraints: 'vrcholy sú v bodoch siete; odrezané trojuholníky sa neprekrývajú; obsah je celé číslo alebo x,5',
  mistakes:
    'obsah celého obdĺžnika, odčítané trojuholníky bez delenia dvomi, spočítané len celé štvorčeky alebo všetky zasiahnuté štvorčeky, pri strane 2 cm násobenie dvomi namiesto štyrmi',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const fig = variant.kind === 'stvorec' ? squareFigure(rng) : polygonFigure(rng);
    const k = variant.side * variant.side;
    const squares = shoelace(fig.points);
    const area = squares * k;
    const box = fig.w * fig.h;
    const pieces = fig.cuts.map(([, c]) => c);
    const { whole, touched } = countSquares(fig.points);
    const shape = variant.kind === 'stvorec' ? 'štvorec' : SHAPES[fig.points.length];
    const grid: GridFigure = { cols: COLS, rows: ROWS, cells: [], polygon: fig.points };
    const cm2 = (x: number) => fmtUnit(x, 'cm²');
    const one = pieces.length === 1;
    const steps =
      `${shape[0].toUpperCase()}${shape.slice(1)} doplníme na ${fig.w !== fig.h ? 'obdĺžnik' : variant.kind === 'stvorec' ? 'väčší štvorec' : 'štvorec'} ${fig.w} × ${fig.h}, ktorý obsahuje ${box} štvorčekov. ` +
      `Odrežeme z neho ${one ? 'pravouhlý trojuholník v rohu' : 'pravouhlé trojuholníky v rohoch'}: ${pieces.map((c) => `${c.h} · ${c.v} : 2 = ${fmtNum((c.h * c.v) / 2)}`).join(', ')}. ` +
      `Obsah v štvorčekoch je ${box} − ${pieces.map((c) => fmtNum((c.h * c.v) / 2)).join(' − ')} = ${fmtNum(squares)}.` +
      (k === 1 ? ` Jeden štvorček má obsah 1 cm², teda obsah je ${cm2(area)}.` : ` Jeden štvorček má obsah 2 · 2 = 4 cm², teda obsah je ${fmtNum(squares)} · 4 = ${cm2(area)}.`);
    const candidates = [box * k, (box - pieces.reduce((s, c) => s + c.h * c.v, 0)) * k, whole * k, touched * k, squares * variant.side, squares, area + k, area - k, area + 2 * k, area - 2 * k];
    return {
      prompt: fill(variant.text, { shape }),
      correct: cm2(area),
      distractors: candidates.filter((x) => x > 0 && Math.abs(x - area) > 1e-9).map(cm2),
      explanation: steps,
      commonMistake:
        k === 1
          ? 'Šikmé strany delia štvorčeky na časti – nestačí ich spočítať. Doplň útvar na obdĺžnik a odčítaj pravouhlé trojuholníky; každý má obsah (a · b) : 2.'
          : 'Štvorček so stranou 2 cm má obsah 4 cm², nie 2 cm² – počet štvorčekov treba násobiť štyrmi.',
      difficulty: k === 1 && variant.kind === 'mnohouholnik' ? 2 : 3,
      unit: 'cm²',
      grid,
    };
  },
};
