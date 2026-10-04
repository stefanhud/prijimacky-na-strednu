import { fmtNum } from '../../format';
import { NOUNS, withCount } from '../../forms';
import type { GridCell, GridFigure } from '../../types';
import type { Rng } from '../rng';
import { retry, variantsFor, type Generated, type MathTemplate, type Variant } from '../template';

/*
 * Osová a stredová súmernosť on a square grid. Every answer is computed from the drawn cells:
 * missing cells are counted by reflecting the figure, and the symmetries of a figure are found by
 * testing the four possible axes and the half turn. Polygons (štvorec, lichobežník …) are given by
 * their vertices and their axes are found the same way.
 */

const key = ([x, y]: GridCell) => `${x},${y}`;
const asSet = (cells: GridCell[]) => new Set(cells.map(key));

/** Image of a cell in the vertical axis x = a / horizontal axis y = b / point reflection through [cx, cy]. */
export const reflectV = ([x, y]: GridCell, a: number): GridCell => [2 * a - x - 1, y];
export const reflectH = ([x, y]: GridCell, b: number): GridCell => [x, 2 * b - y - 1];
export const reflectPoint = ([x, y]: GridCell, [cx, cy]: [number, number]): GridCell => [2 * cx - x - 1, 2 * cy - y - 1];

/** Cells that must be added so that the figure maps onto itself. */
export function missingCells(cells: GridCell[], image: (c: GridCell) => GridCell): GridCell[] {
  const have = asSet(cells);
  const out = new Map<string, GridCell>();
  for (const c of cells) {
    const i = image(c);
    if (!have.has(key(i))) out.set(key(i), i);
  }
  return [...out.values()];
}

export interface Symmetries {
  /** Number of axes of symmetry (vertical, horizontal, two diagonals of a square bounding box). */
  axes: number;
  central: boolean;
}

/** The symmetries of a set of cells. Any symmetry maps the bounding box onto itself, so these are all of them. */
export function gridSymmetries(cells: GridCell[]): Symmetries {
  const xs = cells.map(([x]) => x);
  const ys = cells.map(([, y]) => y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const have = asSet(cells);
  const maps = (f: (c: GridCell) => GridCell) => cells.every((c) => have.has(key(f(c))));
  const square = x1 - x0 === y1 - y0;
  const axes = [
    maps(([x, y]) => [x0 + x1 - x, y]),
    maps(([x, y]) => [x, y0 + y1 - y]),
    square && maps(([x, y]) => [x0 + (y - y0), y0 + (x - x0)]),
    square && maps(([x, y]) => [x0 + (y1 - y), y0 + (x1 - x)]),
  ].filter(Boolean).length;
  return { axes, central: maps(([x, y]) => [x0 + x1 - x, y0 + y1 - y]) };
}

/** 4-connected (the figure is one piece). */
export function connected(cells: GridCell[]): boolean {
  const have = asSet(cells);
  const seen = new Set([key(cells[0])]);
  const stack = [cells[0]];
  while (stack.length) {
    const [x, y] = stack.pop()!;
    for (const n of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as GridCell[]) {
      if (have.has(key(n)) && !seen.has(key(n))) {
        seen.add(key(n));
        stack.push(n);
      }
    }
  }
  return seen.size === cells.length;
}

/** A random connected piece of `size` cells inside the region. */
function growPiece(rng: Rng, size: number, inRegion: (c: GridCell) => boolean, start: GridCell): GridCell[] {
  const cells: GridCell[] = [start];
  const have = asSet(cells);
  for (let tries = 0; cells.length < size && tries < 200; tries++) {
    const [x, y] = rng.pick(cells);
    const n = rng.pick([[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as GridCell[]);
    if (inRegion(n) && !have.has(key(n))) {
      cells.push(n);
      have.add(key(n));
    }
  }
  return cells;
}

// ── figures for "what symmetry does it have" ────────────────────────────────

/** A figure that a quarter turn maps onto itself but that has no axis (a pinwheel). Never shown. */
export function pinwheel(cells: GridCell[]): boolean {
  const xs = cells.map(([x]) => x);
  const ys = cells.map(([, y]) => y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  if (x1 - x0 !== y1 - y0) return false;
  const have = asSet(cells);
  const quarterTurn = cells.every(([x, y]) => have.has(key([x0 + (y1 - y), y0 + (x - x0)])));
  return quarterTurn && gridSymmetries(cells).axes === 0;
}

/**
 * Symmetry groups of the square, as generators acting on an n × n box. The quarter turn without
 * an axis is left out on purpose: it makes pinwheel figures that can look like a swastika.
 */
const GROUPS: Record<string, ((c: GridCell, n: number) => GridCell)[]> = {
  ziadna: [],
  zvisla: [([x, y], n) => [n - 1 - x, y]],
  vodorovna: [([x, y], n) => [x, n - 1 - y]],
  polotocenie: [([x, y], n) => [n - 1 - x, n - 1 - y]],
  dveOsi: [([x, y], n) => [n - 1 - x, y], ([x, y], n) => [x, n - 1 - y]],
  uhlopriecka: [([x, y]) => [y, x]],
  styriOsi: [([x, y], n) => [n - 1 - x, y], ([x, y]) => [y, x]],
};

function closeUnder(cells: GridCell[], gens: ((c: GridCell, n: number) => GridCell)[], n: number): GridCell[] {
  const have = new Map(cells.map((c) => [key(c), c]));
  let grew = true;
  while (grew) {
    grew = false;
    for (const c of [...have.values()]) {
      for (const g of gens) {
        const i = g(c, n);
        if (!have.has(key(i))) {
          have.set(key(i), i);
          grew = true;
        }
      }
    }
  }
  return [...have.values()];
}

/** A connected figure in an n × n box, built to have (at least) the symmetries of a random group. */
function symmetricFigure(rng: Rng): GridFigure {
  return retry(() => {
    const n = rng.int(3, 5);
    const seed = growPiece(rng, rng.int(2, 4), ([x, y]) => x >= 0 && y >= 0 && x < n && y < n, [rng.int(0, n - 1), rng.int(0, n - 1)]);
    const cells = closeUnder(seed, GROUPS[rng.pick(Object.keys(GROUPS))], n);
    if (cells.length < 4 || cells.length > n * n - 2 || !connected(cells) || pinwheel(cells)) return null;
    return { cols: n + 2, rows: n + 2, cells: cells.map(([x, y]) => [x + 1, y + 1] as GridCell) };
  });
}

// ── polygons ────────────────────────────────────────────────────────────────

/** Polygons by their vertices; the name completes "Koľko osí súmernosti má …?". */
export const POLYGONS: { name: string; vertices: [number, number][] }[] = [
  { name: 'štvorec', vertices: [[0, 0], [2, 0], [2, 2], [0, 2]] },
  { name: 'obdĺžnik, ktorý nie je štvorcom', vertices: [[0, 0], [4, 0], [4, 2], [0, 2]] },
  { name: 'kosoštvorec, ktorý nie je štvorcom', vertices: [[0, 1], [2, 0], [4, 1], [2, 2]] },
  { name: 'rovnobežník, ktorý nie je obdĺžnikom ani kosoštvorcom', vertices: [[0, 0], [4, 0], [5, 2], [1, 2]] },
  { name: 'rovnoramenný lichobežník', vertices: [[0, 0], [6, 0], [4, 2], [2, 2]] },
  { name: 'pravouhlý lichobežník', vertices: [[0, 0], [4, 0], [2, 2], [0, 2]] },
  { name: 'rovnostranný trojuholník', vertices: [[0, 0], [2, 0], [1, Math.sqrt(3)]] },
  { name: 'rovnoramenný trojuholník, ktorý nie je rovnostranný', vertices: [[0, 0], [4, 0], [2, 3]] },
  { name: 'rôznostranný trojuholník', vertices: [[0, 0], [5, 0], [2, 3]] },
  {
    name: 'pravidelný šesťuholník',
    vertices: Array.from({ length: 6 }, (_, k) => [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3)] as [number, number]),
  },
];

/** Axes and central symmetry of a polygon. Every symmetry fixes the centroid of the vertices and maps vertices to vertices. */
export function polygonSymmetries(vertices: [number, number][]): Symmetries {
  const cx = vertices.reduce((s, [x]) => s + x, 0) / vertices.length;
  const cy = vertices.reduce((s, [, y]) => s + y, 0) / vertices.length;
  const near = (p: [number, number]) => vertices.some(([x, y]) => Math.abs(x - p[0]) < 1e-9 && Math.abs(y - p[1]) < 1e-9);
  const mids = vertices.map(([x, y], i) => {
    const [u, v] = vertices[(i + 1) % vertices.length];
    return [(x + u) / 2, (y + v) / 2] as [number, number];
  });
  // An axis passes through the centre and a vertex or the midpoint of a side.
  const angles: number[] = [];
  for (const [px, py] of [...vertices, ...mids]) {
    const a = (((Math.atan2(py - cy, px - cx) % Math.PI) + Math.PI) % Math.PI);
    if (angles.some((b) => Math.abs(a - b) < 1e-9 || Math.abs(Math.abs(a - b) - Math.PI) < 1e-9)) continue;
    const [dx, dy] = [Math.cos(a), Math.sin(a)];
    const isAxis = vertices.every(([x, y]) => {
      const t = (x - cx) * dx + (y - cy) * dy;
      return near([cx + 2 * t * dx - (x - cx), cy + 2 * t * dy - (y - cy)]);
    });
    if (isAxis) angles.push(a);
  }
  return { axes: angles.length, central: vertices.every(([x, y]) => near([2 * cx - x, 2 * cy - y])) };
}

// ── template ────────────────────────────────────────────────────────────────

const VARIANTS: Variant[] = [
  { id: 'doplnit-os', text: 'Koľko štvorčekov treba ešte vyfarbiť, aby bol útvar osovo súmerný podľa vyznačenej osi o?', types: ['open'] },
  { id: 'doplnit-stred', text: 'Koľko štvorčekov treba ešte vyfarbiť, aby bol útvar stredovo súmerný podľa bodu S?', types: ['open'] },
  { id: 'pocet-osi', text: 'Koľko osí súmernosti má útvar vyfarbený v štvorcovej sieti?', types: ['mc'] },
  { id: 'tvrdenie', text: 'Ktoré tvrdenie o útvare v štvorcovej sieti platí?', types: ['mc'] },
  { id: 'osi-mnohouholnika', text: 'Koľko osí súmernosti má {shape}?' },
  { id: 'stredovo', text: 'Ktorý z týchto útvarov je stredovo súmerný?', types: ['mc'] },
];

export const STATEMENTS = {
  both: 'Je osovo aj stredovo súmerný.',
  axial: 'Je osovo súmerný, ale nie je stredovo súmerný.',
  central: 'Je stredovo súmerný, ale nie je osovo súmerný.',
  none: 'Nie je osovo ani stredovo súmerný.',
};

export const statementFor = (s: Symmetries) => (s.axes && s.central ? STATEMENTS.both : s.axes ? STATEMENTS.axial : s.central ? STATEMENTS.central : STATEMENTS.none);

const describe = (s: Symmetries) =>
  `Útvar má ${withCount(s.axes, NOUNS.os)} súmernosti a ${s.central ? 'je' : 'nie je'} stredovo súmerný (${s.central ? 'po otočení o 180° sa kryje sám so sebou' : 'po otočení o 180° sa sám so sebou nekryje'}).`;

/** Figure with an axis or a centre and some cells missing; 2–9 cells to add. */
function completionTask(rng: Rng, mode: 'v' | 'h' | 'stred'): { grid: GridFigure; missing: GridCell[] } {
  return retry(() => {
    const size = rng.int(4, 7);
    let grid: GridFigure;
    let image: (c: GridCell) => GridCell;
    let seed: GridCell[];
    if (mode === 'v') {
      seed = growPiece(rng, size, ([x, y]) => x >= 1 && x <= 4 && y >= 0 && y <= 6, [4, rng.int(1, 5)]);
      grid = { cols: 10, rows: 7, cells: [], axis: { dir: 'v', at: 5 } };
      image = (c) => reflectV(c, 5);
    } else if (mode === 'h') {
      seed = growPiece(rng, size, ([x, y]) => x >= 0 && x <= 7 && y >= 1 && y <= 3, [rng.int(1, 6), 3]);
      grid = { cols: 8, rows: 8, cells: [], axis: { dir: 'h', at: 4 } };
      image = (c) => reflectH(c, 4);
    } else {
      seed = growPiece(rng, size, ([x, y]) => x >= 1 && x <= 6 && y >= 1 && y <= 3, [rng.int(2, 5), 3]);
      grid = { cols: 8, rows: 8, cells: [], center: [4, 4] };
      image = (c) => reflectPoint(c, [4, 4]);
    }
    // Some images are already drawn, the rest is missing.
    const drawn = [...seed, ...seed.filter(() => rng.chance(0.35)).map(image)];
    const cells = [...asSet(drawn)].map((k) => k.split(',').map(Number) as GridCell);
    const missing = missingCells(cells, image);
    if (missing.length < 2 || missing.length > 9 || !connected([...cells, ...missing])) return null;
    return { grid: { ...grid, cells, solution: missing }, missing };
  });
}

export const sumernost: MathTemplate = {
  id: 'sumernost',
  title: 'Osová a stredová súmernosť',
  topic: 'sumernost',
  params:
    'útvary v štvorcovej sieti: zvislá alebo vodorovná os na čiare siete, stred súmernosti v uzle siete; útvary 4 – 23 štvorčekov v štvorci 3 × 3 až 5 × 5; mnohouholníky zadané vrcholmi (štvorec, obdĺžnik, kosoštvorec, rovnobežník, lichobežníky, trojuholníky, pravidelný šesťuholník)',
  constraints:
    'chýbajúce štvorčeky aj osi súmernosti počíta kód z nakresleného útvaru (zrkadlenie, otočenie o 180°); doplniť treba 2 – 9 štvorčekov a doplnený útvar je súvislý',
  mistakes:
    'obraz v rovnakej vzdialenosti od osi zrátaný o jeden štvorček vedľa; stredová súmernosť zamenená s osovou; obdĺžnik so 4 osami (aj uhlopriečky); rovnobežník považovaný za osovo súmerný',
  variants: VARIANTS,
  generate(rng, type): Generated {
    const variant = rng.pick(variantsFor(VARIANTS, type));

    if (variant.id === 'doplnit-os' || variant.id === 'doplnit-stred') {
      const mode = variant.id === 'doplnit-stred' ? 'stred' : rng.pick(['v', 'h'] as const);
      const { grid, missing } = completionTask(rng, mode);
      return {
        prompt: variant.text,
        correct: fmtNum(missing.length),
        distractors: [],
        explanation:
          mode === 'stred'
            ? `Obraz každého štvorčeka leží na opačnej strane od bodu S, v rovnakej vzdialenosti (otočenie o 180° okolo S). Treba doplniť ${withCount(missing.length, NOUNS.stvorcek)} – v riešení sú vyznačené svetlejšie.`
            : `Obraz každého štvorčeka leží na opačnej strane osi o, v rovnakej vzdialenosti od nej. Treba doplniť ${withCount(missing.length, NOUNS.stvorcek)} – v riešení sú vyznačené svetlejšie.`,
        commonMistake:
          mode === 'stred'
            ? 'Pri stredovej súmernosti sa útvar neprekláňa cez os, ale otáča o 180° okolo bodu S – obraz je na opačnej strane aj zhora dole, aj zľava doprava.'
            : 'Vzdialenosť od osi počítaj po štvorčekoch: štvorček tesne pri osi má obraz tesne pri osi na druhej strane.',
        difficulty: missing.length > 5 ? 3 : 2,
        grid,
      };
    }

    if (variant.id === 'pocet-osi' || variant.id === 'tvrdenie') {
      const grid = symmetricFigure(rng);
      const s = gridSymmetries(grid.cells);
      if (variant.id === 'pocet-osi') {
        return {
          prompt: variant.text,
          correct: fmtNum(s.axes),
          distractors: rng.shuffle(['0', '1', '2', '4']),
          explanation: `${describe(s)} Útvar v štvorcovej sieti môže mať os zvislú, vodorovnú alebo na uhlopriečke.`,
          commonMistake: 'Over každú os: ak útvar podľa nej preložíš, musí sa presne prekryť.',
          difficulty: s.axes > 2 ? 3 : 2,
          grid,
        };
      }
      return {
        prompt: variant.text,
        correct: statementFor(s),
        distractors: rng.shuffle(Object.values(STATEMENTS)),
        explanation: describe(s),
        commonMistake: 'Útvar je stredovo súmerný, ak sa po otočení o 180° okolo stredu kryje sám so sebou. Osovo súmerný je, ak sa kryje po preložení podľa priamky.',
        difficulty: 2,
        grid,
      };
    }

    if (variant.id === 'stredovo') {
      const central = POLYGONS.filter((p) => polygonSymmetries(p.vertices).central);
      const other = POLYGONS.filter((p) => !polygonSymmetries(p.vertices).central);
      const answer = rng.pick(central);
      return {
        prompt: variant.text,
        correct: answer.name,
        distractors: rng.shuffle(other).map((p) => p.name),
        explanation: `Útvar „${answer.name}“ sa po otočení o 180° okolo stredu kryje sám so sebou. Stredovo súmerné sú štvorec, obdĺžnik, kosoštvorec, rovnobežník a pravidelný šesťuholník; trojuholník ani lichobežník nie.`,
        commonMistake: 'Rovnobežník nemá os súmernosti, ale stredovo súmerný je – stredom je priesečník uhlopriečok.',
        difficulty: 2,
      };
    }

    const p = rng.pick(POLYGONS);
    const s = polygonSymmetries(p.vertices);
    return {
      prompt: variant.text.replace('{shape}', p.name),
      correct: fmtNum(s.axes),
      distractors: rng.shuffle([0, 1, 2, 3, 4, 6].filter((n) => n !== s.axes).map((n) => fmtNum(n))),
      explanation: `Útvar „${p.name}“ má ${withCount(s.axes, NOUNS.os)} súmernosti.`,
      commonMistake: 'Uhlopriečky obdĺžnika a rovnobežníka nie sú osi súmernosti – preložením podľa nich sa útvar neprekryje.',
      difficulty: 2,
    };
  },
};
