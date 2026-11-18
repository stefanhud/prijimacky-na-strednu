import type { Figure, FigurePoint } from '../types';

/**
 * Helpers for drawn figures (`Figure` in ../types). A generator describes its shape in the task's
 * own units with y pointing up, as in a school notebook; `frame` scales it into the picture and the
 * other helpers place labels and marks. Figures are therefore to scale, and the tests measure them.
 */
type P = FigurePoint;

/** Width of every picture in figure units – constant, so that text is the same size in all of them. */
export const FIGURE_WIDTH = 150;
/** The largest drawing inside the picture; the rest is room for labels. */
const MAX_W = 96;
const MAX_H = 72;
const PAD_Y = 19;

export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const times = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const unit = (a: P): P => {
  const d = Math.hypot(a[0], a[1]);
  return d ? [a[0] / d, a[1] / d] : [0, 0];
};
export const centroid = (points: P[]): P => times(points.reduce(add, [0, 0]), 1 / points.length);

/** A point at `angle` degrees (counter-clockwise from the right, y up) and distance `r` from `from`. */
export const polar = (from: P, angle: number, r: number): P => [from[0] + r * Math.cos((angle * Math.PI) / 180), from[1] + r * Math.sin((angle * Math.PI) / 180)];

export interface Frame {
  /** A point of the task (its own units, y up) as a point of the picture. */
  at(p: P): P;
  /** Picture units per unit of the task. */
  scale: number;
  width: number;
  height: number;
}

/**
 * Fits the given points (the task's own units, y up) into a picture: scaled to at most
 * MAX_W × MAX_H, centred, with room around for labels. `extra`: more room below or above (a label
 * under a long base, a second row of text).
 */
export function frame(points: P[], extra: { top?: number; bottom?: number; maxH?: number } = {}): Frame {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [w, h] = [maxX - minX || 1, maxY - minY || 1];
  const scale = Math.min(MAX_W / w, (extra.maxH ?? MAX_H) / h);
  const left = (FIGURE_WIDTH - w * scale) / 2;
  const top = PAD_Y + (extra.top ?? 0);
  return {
    at: ([x, y]) => [left + (x - minX) * scale, top + (maxY - y) * scale],
    scale,
    width: FIGURE_WIDTH,
    height: top + h * scale + PAD_Y + (extra.bottom ?? 0),
  };
}

/** Half the width of a text and half its height in picture units (15-point text in a picture 150 units wide). */
const halfWidth = (text: string) => text.length * 1.75;
const HALF_HEIGHT = 4.6;

/**
 * Where to write a label beside the segment ab (picture points): at its middle, moved away from
 * `inner` (a point inside the shape) just far enough for the text not to touch the line. Text is
 * wider than it is tall, so beside an upright side it moves further than under a flat one.
 * `along`: another place than the middle, from 0 (at a) to 1 (at b) – a height is labelled near
 * its foot, where the triangle is wide.
 */
export function beside(a: P, b: P, inner: P, text: string, gap = 0, along = 0.5): P {
  const m: P = [a[0] + (b[0] - a[0]) * along, a[1] + (b[1] - a[1]) * along];
  const d = unit(sub(b, a));
  let n: P = [-d[1], d[0]];
  if ((inner[0] - m[0]) * n[0] + (inner[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
  const by = halfWidth(text) * Math.abs(n[0]) + HALF_HEIGHT * Math.abs(n[1]) + 2.5 + gap;
  return [m[0] + n[0] * by, m[1] + n[1] * by];
}

/** Whether no two of the labels overlap – for figures built from random angles, which try again when they do. */
export function labelsApart(labels: { at: P; text: string }[], margin = 1.5): boolean {
  const half = (text: string) => Math.max(halfWidth(text), 2.2);
  return labels.every((a, i) =>
    labels.slice(i + 1).every((b) => Math.abs(a.at[0] - b.at[0]) - half(a.text) - half(b.text) >= margin || Math.abs(a.at[1] - b.at[1]) - 2 * HALF_HEIGHT >= margin),
  );
}

/** Where to write the name of a point: moved away from `inner`. */
export function outside(p: P, inner: P, by = 8): P {
  const n = unit(sub(p, inner));
  return [p[0] + n[0] * by, p[1] + n[1] * by * 0.9];
}

/**
 * Where to write the size of the angle in the corner `at` between the sides towards a and b: on
 * its bisector, beyond the little arc that marks the angle and – in a narrow angle – far enough
 * out for the text to fit between the two sides.
 */
export function inAngle(at: P, a: P, b: P, text: string): P {
  const n = unit(add(unit(sub(a, at)), unit(sub(b, at))));
  const half = (measure(at, a, b) * Math.PI) / 360;
  const by = Math.max(text.length > 1 ? 18 : 15.5, (text.length * 1.3 + 4.5) / Math.sin(half));
  return [at[0] + n[0] * by, at[1] + n[1] * by];
}

/** The angle at `at` between the sides towards a and b, in degrees (0–180) – what a student would measure. */
export function measure(at: P, a: P, b: P): number {
  const [u, v] = [unit(sub(a, at)), unit(sub(b, at))];
  return (Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) * 180) / Math.PI;
}

/** Area of a polygon from its vertices (the same in picture and task units up to the scale). */
export const polygonArea = (points: P[]) => Math.abs(points.reduce((s, [x1, y1], i) => s + x1 * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * y1, 0)) / 2;
export const polygonPerimeter = (points: P[]) => points.reduce((s, p, i) => s + dist(p, points[(i + 1) % points.length]), 0);

/** A picture from its parts; `labels` may contain `null` (a side the task leaves unlabelled). */
export function figure(f: Frame, parts: Omit<Figure, 'width' | 'height' | 'labels'> & { labels: (Figure['labels'][number] | null)[] }): Figure {
  return { ...parts, width: f.width, height: f.height, labels: parts.labels.filter((l) => l !== null) };
}
