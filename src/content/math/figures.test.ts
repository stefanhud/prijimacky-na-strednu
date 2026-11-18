/**
 * Tasks with a drawn figure: the figure is drawn to scale, so every task is solved again here by
 * measuring the picture – lengths of the drawn sides, areas of the drawn outlines, radii of the
 * drawn circles, angles between the drawn lines. A picture can't show one thing and the answer key
 * another, and no label may sit on a line or on another label.
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { parseNumber } from '../../engine/check';
import type { Figure, FigurePoint, Task, TaskType } from '../types';
import { dist, FIGURE_WIDTH, inAngle, measure, mid, polygonArea, polygonPerimeter } from './figure';
import { generateTask } from './template';
import { MATH_TEMPLATES } from './templates';

type P = FigurePoint;
type Segment = { from: P; to: P; dashed?: boolean; thin?: boolean };

/** Small seeds and seeds spread over everything the app can draw (0 … 999 999). */
const SEEDS = [...Array.from({ length: 300 }, (_, i) => i * 7919 + 1), ...Array.from({ length: 900 }, (_, i) => (i * 666_667 + 12_345) % 1_000_000)];
const TYPES: TaskType[] = ['open', 'mc'];
const byId = (id: string) => MATH_TEMPLATES.find((t) => t.id === id)!;
const tasksOf = (id: string): Task[] => TYPES.flatMap((type) => SEEDS.map((seed) => generateTask(byId(id), type, seed)));
const value = (task: Task) => parseNumber(task.correct)!;
const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
const PI = 3.14;

const FIGURE_TEMPLATES = ['utvary-z-obrazka', 'kruh-z-obrazka', 'uhly-z-obrazka', 'pytagoras-z-obrazka'];

/** Every straight line of a figure: the sides of its outlines and its single segments. */
function segments(f: Figure): Segment[] {
  const edges = (f.polygons ?? []).flatMap((pts) => pts.map((p, i): Segment => ({ from: p, to: pts[(i + 1) % pts.length] })));
  return [...edges, ...(f.lines ?? [])];
}

/** A label that gives a length („12 cm“) with its number, and the labels that give an angle („65°“). */
const lengthLabels = (f: Figure) => f.labels.filter((l) => /^\d[\d,]*\s(cm|dm|m)$/.test(l.text.replace(/ /g, ' '))).map((l) => ({ ...l, n: parseNumber(l.text)! }));
const length = (s: Segment) => dist(s.from, s.to);

/**
 * How many units of the task one picture unit is: from the length label that lies nearest to the
 * middle of a line. Every other length label must then be the true length of some drawn line.
 */
function scaleOf(task: Task): number {
  const f = task.figure!;
  const lines = segments(f);
  const labels = lengthLabels(f);
  assert.ok(labels.length > 0, `${task.id}: no length in the picture`);
  let best = { d: Infinity, scale: 0 };
  for (const label of labels) {
    for (const line of lines) {
      const d = dist(label.at, mid(line.from, line.to));
      if (d < best.d) best = { d, scale: label.n / length(line) };
    }
  }
  for (const label of labels) {
    assert.ok(lines.some((line) => near(length(line) * best.scale, label.n)), `${task.id}: no drawn line is ${label.text} long`);
  }
  return best.scale;
}

/** The text box of a label in picture units (as src/content/math/figure.ts sizes it). */
function box(label: Figure['labels'][number]) {
  const [w, h] = [Math.max(label.text.length * 1.75, 2.2), 4.6];
  return { x1: label.at[0] - w, x2: label.at[0] + w, y1: label.at[1] - h, y2: label.at[1] + h };
}

/** Whether the segment ab passes through the rectangle (Liang–Barsky clipping). */
function crosses(a: P, b: P, r: { x1: number; x2: number; y1: number; y2: number }): boolean {
  let [t0, t1] = [0, 1];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  for (const [p, q] of [
    [-dx, a[0] - r.x1],
    [dx, r.x2 - a[0]],
    [-dy, a[1] - r.y1],
    [dy, r.y2 - a[1]],
  ]) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
  }
  return true;
}

describe('drawn figures: layout', () => {
  for (const id of FIGURE_TEMPLATES) {
    test(`${id}: every task has a picture that fits, with labels clear of the lines and of each other`, () => {
      for (const task of tasksOf(id)) {
        const f = task.figure;
        assert.ok(f, `${task.id}: no figure`);
        assert.equal(f.width, FIGURE_WIDTH, task.id);
        assert.ok(f.height >= 55 && f.height <= 125, `${task.id}: height ${f.height}`);
        assert.ok(f.description.length > 30, `${task.id}: the figure is not described in words`);
        // Of a part of a circle only the drawn part counts.
        const onArcs = (f.arcs ?? []).flatMap((a): P[] =>
          [0, 0.25, 0.5, 0.75, 1].map((t) => {
            const angle = (((a.from ?? 0) + ((a.to ?? 360) - (a.from ?? 0)) * t) * Math.PI) / 180;
            return [a.center[0] + a.r * Math.cos(angle), a.center[1] - a.r * Math.sin(angle)];
          }),
        );
        const points = [...segments(f).flatMap((s) => [s.from, s.to]), ...onArcs];
        for (const [x, y] of points) assert.ok(x >= 2 && x <= f.width - 2 && y >= 2 && y <= f.height - 2, `${task.id}: a line leaves the picture at [${x}; ${y}]`);
        const boxes = f.labels.map((l) => ({ l, b: box(l) }));
        for (const { l, b } of boxes) {
          assert.ok(b.x1 >= 0.5 && b.x2 <= f.width - 0.5 && b.y1 >= 0.5 && b.y2 <= f.height - 0.5, `${task.id}: „${l.text}“ leaves the picture`);
          // The text itself (the box without its margin) must not lie on a line.
          const tight = { x1: b.x1 + 0.8, x2: b.x2 - 0.8, y1: b.y1 + 1.4, y2: b.y2 - 1.4 };
          for (const s of segments(f)) assert.ok(!crosses(s.from, s.to, tight), `${task.id}: „${l.text}“ lies on a line`);
        }
        for (const [i, a] of boxes.entries()) {
          for (const b of boxes.slice(i + 1)) {
            const apart = a.b.x2 < b.b.x1 + 0.5 || b.b.x2 < a.b.x1 + 0.5 || a.b.y2 < b.b.y1 + 0.5 || b.b.y2 < a.b.y1 + 0.5;
            assert.ok(apart, `${task.id}: „${a.l.text}“ and „${b.l.text}“ overlap`);
          }
        }
        // A right-angle mark stands in a right angle; what the task asks for is marked in the picture at most once.
        for (const r of f.rightAngles ?? []) assert.ok(near(measure(r.at, r.a, r.b), 90, 1e-9), `${task.id}: a right-angle mark in an angle of ${measure(r.at, r.a, r.b)}°`);
        assert.ok(f.labels.filter((l) => l.unknown).length <= 1, task.id);
      }
    });
  }

  test('every kind of figure comes up', () => {
    const kinds: Record<string, number> = { 'utvary-z-obrazka': 8, 'kruh-z-obrazka': 7, 'uhly-z-obrazka': 6, 'pytagoras-z-obrazka': 5 };
    for (const [id, count] of Object.entries(kinds)) {
      const seen = new Set(tasksOf(id).map((t) => t.prompt.replace(/[\d  ,]+/g, '#') + '|' + t.figure!.description.replace(/[\d  ,°]+/g, '#')));
      assert.ok(seen.size >= count, `${id}: ${seen.size} kinds`);
    }
  });
});

describe('drawn figures: answers measured in the picture', () => {
  test('utvary-z-obrazka: perimeter and area of the drawn outline, the drawn height', () => {
    for (const task of tasksOf('utvary-z-obrazka')) {
      const f = task.figure!;
      const s = scaleOf(task);
      const outline = f.polygons![0];
      if (/výška x/.test(task.prompt)) {
        const height = f.lines!.find((l) => l.dashed)!;
        assert.ok(near(value(task), length(height) * s), `${task.id}: ${task.correct}`);
        assert.ok(near(parseNumber(/obsah ([\d,]+)/.exec(task.prompt)![1])!, polygonArea(outline) * s * s), `${task.id}: the area in the prompt`);
        assert.ok(f.labels.some((l) => l.unknown && l.text === 'x'), task.id);
      } else if (/obvod/.test(task.prompt)) {
        assert.ok(near(value(task), polygonPerimeter(outline) * s), `${task.id}: ${task.correct}, measured ${polygonPerimeter(outline) * s}`);
      } else {
        assert.match(task.prompt, /obsah/, task.id);
        assert.ok(near(value(task), polygonArea(outline) * s * s), `${task.id}: ${task.correct}, measured ${polygonArea(outline) * s * s}`);
      }
      // The L-shaped floor: six sides, four of them labelled – the two in the cut corner are not.
      if (/pôdorys/.test(task.prompt)) {
        assert.equal(outline.length, 6, task.id);
        assert.equal(lengthLabels(f).length, 4, task.id);
        assert.equal(new Set(lengthLabels(f).map((l) => l.n)).size, 4, `${task.id}: two equal labels`);
      }
      // Perimeter of the trapezoid and of the wall: the slanted side is not given.
      if (/obvod/.test(task.prompt) && /lichobežník|stena/.test(task.prompt)) {
        const slanted = outline.map((p, i): Segment => ({ from: p, to: outline[(i + 1) % outline.length] })).filter((e) => !near(e.from[0], e.to[0]) && !near(e.from[1], e.to[1]));
        assert.ok(slanted.length >= 1, task.id);
        for (const e of slanted) assert.ok(!lengthLabels(f).some((l) => near(l.n, length(e) * s)), `${task.id}: the slanted side is labelled`);
        for (const e of slanted) assert.ok(Number.isInteger(Math.round(length(e) * s * 1e6) / 1e6), `${task.id}: slanted side ${length(e) * s}`);
      }
    }
  });

  test('kruh-z-obrazka: areas and perimeters from the drawn squares, rectangles and arcs (π = 3,14)', () => {
    for (const task of tasksOf('kruh-z-obrazka')) {
      const f = task.figure!;
      const s = scaleOf(task);
      const arcs = f.arcs!;
      const r = arcs[0].r * s;
      assert.ok(near(r, Math.round(r)), `${task.id}: radius ${r}`);
      assert.match(task.prompt, /π = 3,14/, task.id);
      if (/štvorc/.test(task.prompt)) {
        const square = f.polygons![0];
        const side = dist(square[0], square[1]) * s;
        assert.ok(near(polygonArea(square) * s * s, side * side), `${task.id}: not a square`);
        const shaded = f.fills![0];
        if (/vpísaný/.test(task.prompt)) {
          assert.ok(near(2 * r, side) && arcs[0].from === undefined, `${task.id}: the circle does not touch the sides`);
          assert.ok(near(dist(arcs[0].center, mid(square[0], square[2])), 0), `${task.id}: the circle is not in the middle`);
          assert.ok(shaded.shape === 'rect' && f.fills![1].tone === 'paper', task.id);
          assert.ok(near(value(task), side * side - PI * r * r), `${task.id}: ${task.correct}`);
        } else {
          assert.ok(near(r, side) && near(Math.abs(arcs[0].to! - arcs[0].from!), 90), `${task.id}: not a quarter with the side as its radius`);
          assert.ok(square.some((p) => near(dist(p, arcs[0].center), 0)), `${task.id}: the centre is not a vertex`);
          const quarter = (PI * r * r) / 4;
          // „je vyfarbená štvrtina kruhu“ asks for the quarter, the other wording for the rest of the square.
          const rest = !/je vyfarbená štvrtina/.test(task.prompt);
          assert.equal(shaded.shape, rest ? 'rect' : 'circle', task.id);
          assert.ok(near(value(task), rest ? side * side - quarter : quarter), `${task.id}: ${task.correct}`);
        }
        continue;
      }
      // The window and the playing field: straight sides (the dashed ones are inside) and half circles.
      const solid = f.lines!.filter((l) => !l.dashed);
      const dashed = f.lines!.filter((l) => l.dashed);
      const straight = solid.reduce((sum, l) => sum + length(l) * s, 0);
      const curved = arcs.reduce((sum, a) => sum + (Math.abs(a.to! - a.from!) / 360) * 2 * PI * a.r * s, 0);
      for (const a of arcs) assert.ok(near(Math.abs(a.to! - a.from!), 180) && near(a.r * s, r), task.id);
      for (const d of dashed) assert.ok(near(length(d) * s, 2 * r), `${task.id}: the dashed line is not a diameter`);
      const [width, heightOrLength] = /Okno/.test(task.prompt)
        ? [2 * r, Math.max(...solid.filter((l) => near(l.from[0], l.to[0])).map((l) => length(l) * s))]
        : [2 * r, Math.max(...solid.map((l) => length(l) * s))];
      const rectangle = width * heightOrLength;
      const discs = (arcs.length * PI * r * r) / 2;
      assert.equal(arcs.length, /Okno/.test(task.prompt) ? 1 : 2, task.id);
      if (/obvod|plot/.test(task.prompt)) assert.ok(near(value(task), straight + curved), `${task.id}: ${task.correct}, measured ${straight + curved}`);
      else assert.ok(near(value(task), rectangle + discs), `${task.id}: ${task.correct}, measured ${rectangle + discs}`);
    }
  });

  test('uhly-z-obrazka: every marked angle has the size written in it, and x follows from the others', () => {
    for (const task of tasksOf('uhly-z-obrazka')) {
      const f = task.figure!;
      const marks = f.angles!;
      const sized = f.labels.filter((l) => l.unknown || /°$/.test(l.text));
      assert.equal(sized.length, marks.length, `${task.id}: marks without a size`);
      const given: number[] = [];
      let x = NaN;
      for (const label of sized) {
        // The label stands on the bisector of its own mark.
        const mark = marks.find((m) => near(dist(inAngle(m.at, m.a, m.b, label.text), label.at), 0));
        assert.ok(mark, `${task.id}: „${label.text}“ is not in an angle`);
        const size = measure(mark.at, mark.a, mark.b);
        if (label.unknown) x = size;
        else {
          assert.ok(Math.abs(size - parseNumber(label.text)!) < 1e-6, `${task.id}: the angle ${label.text} is drawn as ${size}°`);
          given.push(parseNumber(label.text)!);
        }
      }
      assert.ok(Math.abs(x - value(task)) < 1e-6, `${task.id}: x is drawn as ${x}°, the key says ${task.correct}`);
      assert.ok(Number.isInteger(value(task)) && value(task) >= 20 && value(task) <= 160, task.id);
      const sum = given.reduce((a, b) => a + b, 0);
      if (/predĺžená/.test(task.prompt)) {
        assert.equal(value(task), Math.max(...given) - Math.min(...given), task.id);
      } else if (/rovnoramenný/.test(task.prompt)) {
        const [a, b, c] = f.polygons![0];
        assert.ok(near(dist(a, c), dist(b, c)), `${task.id}: not isosceles`);
        assert.ok(value(task) === 180 - 2 * given[0] || 2 * value(task) === 180 - given[0], task.id);
      } else if (/trojuholníku ABC/.test(task.prompt)) {
        assert.equal(value(task), 180 - sum, task.id);
      } else if (/rovnobežné/.test(task.prompt)) {
        assert.ok(value(task) === given[0] || value(task) === 180 - given[0], task.id);
      } else {
        assert.equal(value(task), 360 - sum, task.id);
        assert.equal(given.length, 3, task.id);
      }
      if (/rovnobežné/.test(task.prompt)) {
        const [q, p] = f.lines!;
        assert.ok(near(q.from[1], q.to[1]) && near(p.from[1], p.to[1]) && !near(p.from[1], q.from[1]), `${task.id}: p and q are not parallel`);
      }
    }
  });

  test('pytagoras-z-obrazka: the drawn right triangles give the answer', () => {
    for (const task of tasksOf('pytagoras-z-obrazka')) {
      const f = task.figure!;
      const s = scaleOf(task);
      const outline = f.polygons![0];
      assert.ok((f.rightAngles ?? []).length >= 1, `${task.id}: no right angle in the picture`);
      if (/obdĺžnik/.test(task.prompt)) {
        assert.equal(outline.length, 4, task.id);
        // One side and the diagonal are given – not both sides.
        const [w, h] = [dist(outline[0], outline[1]) * s, dist(outline[1], outline[2]) * s];
        const labels = lengthLabels(f).map((l) => l.n);
        assert.ok(labels.length === 2 && labels.includes(Math.round(Math.hypot(w, h))) && labels.filter((n) => near(n, w) || near(n, h)).length === 1, `${task.id}: ${labels}`);
        assert.ok(near(value(task), /obvod/.test(task.prompt) ? 2 * (w + h) : w * h), `${task.id}: ${task.correct}`);
      } else if (/rovnoramenný/.test(task.prompt)) {
        const [a, b, c] = outline;
        assert.ok(near(dist(a, c), dist(b, c)), `${task.id}: not isosceles`);
        const height = f.lines!.find((l) => l.dashed)!;
        if (/výška x/.test(task.prompt)) assert.ok(near(value(task), length(height) * s), `${task.id}: ${task.correct}`);
        else assert.ok(near(value(task), polygonArea(outline) * s * s) && !lengthLabels(f).some((l) => near(l.n, length(height) * s)), `${task.id}: ${task.correct}`);
      } else {
        // x is the side of the outline its label stands beside.
        const label = f.labels.find((l) => l.unknown)!;
        const sides = outline.map((p, i): Segment => ({ from: p, to: outline[(i + 1) % outline.length] }));
        const side = sides.reduce((best, e) => (dist(label.at, mid(e.from, e.to)) < dist(label.at, mid(best.from, best.to)) ? e : best));
        assert.ok(near(value(task), length(side) * s), `${task.id}: ${task.correct}, drawn ${length(side) * s}`);
        assert.equal(f.rightAngles!.length, 2, task.id);
        // The common side is drawn but not labelled.
        const common = f.lines![0];
        assert.ok(!lengthLabels(f).some((l) => near(l.n, length(common) * s)), `${task.id}: the common side is labelled`);
      }
    }
  });
});
