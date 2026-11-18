export type Subject = 'math' | 'sjl';
export type TaskType = 'open' | 'mc';

/**
 * 1 = ľahká: one step, or recognising one thing (a term, an antonym, one i/y gap, an obvious genre).
 * 2 = stredná: two steps, a unit conversion, a common trap, or a rule applied in a sentence (a form in
 *     context, a word class decided by the sentence, a genre from a snippet).
 * 3 = ťažká: three or more steps, two ideas combined, or a subtle distinction (several gaps of
 *     different kinds, prístavok vs. vedľajšia veta, súvetie vs. one sentence with two verbs).
 * Mock tests are built on it: both subjects have a fixed mix of easy, medium and hard tasks (MOCK_MIX
 * in src/engine/session.ts). Recalibrated for SJL 2026-10-21 and for math 2026-11-10, against
 * NIVaM's analysis of T9 2026: there a one-step task was solved by about 70–80 % of pupils, a
 * two-step one by about 60 % and one with more steps by about 50 % (down to 34 %). A bare formula,
 * one conversion or one percentage is 1 even with decimals; signs or a reverse question make it 2.
 */
export type Difficulty = 1 | 2 | 3;

/** draft = not yet reviewed by the teacher reviewers */
export type ReviewStatus = 'draft' | 'in-review' | 'approved';

/**
 * How an open answer is checked:
 * - number: comma or dot as decimal separator, units and spaces ignored
 * - fraction: a/b, must equal `correct` and be in lowest terms
 * - text: case-insensitive match against `correct` and `acceptedAnswers`
 */
export type AnswerKind = 'number' | 'fraction' | 'text';

interface TaskBase {
  id: string;
  subject: Subject;
  area: string;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  /** For MC: the text of the correct option. For open: the canonical answer shown to the student. */
  correct: string;
  explanation: string;
  commonMistake?: string;
  /** SJL: the reading text this task belongs to. */
  textId?: string;
  /** A table or bar chart shown with the task (e.g. math: reading data from a chart). */
  table?: TextTable;
  chart?: TextChart;
  /** A figure on a square grid (math: súmernosť). */
  grid?: GridFigure;
  /** A number line with marked points (math: reading a point, properties of a number). */
  numberLine?: NumberLine;
  /** A drawn geometric figure with labelled sides or angles. */
  figure?: Figure;
  /** Math: the „zadanie“ this task shares with one or two other tasks (shown above the prompt). */
  stimulus?: Stimulus;
  reviewStatus: ReviewStatus;
  /** Set on generated tasks: the template that produced the task. */
  templateId?: string;
  /** Set on generated tasks built from a list entry (a snippet, a genre): the entry. */
  item?: string;
}

export interface McTask extends TaskBase {
  type: 'mc';
  /** Authored order; the app shuffles them at runtime. Must contain `correct` exactly once. */
  options: string[];
}

export interface OpenTask extends TaskBase {
  type: 'open';
  answerKind: AnswerKind;
  /** Other answers that count as correct (text answers). */
  acceptedAnswers?: string[];
  /** Shown next to the input field, e.g. "€" or "m". Never a word that has to agree with a number. */
  unit?: string;
  caseSensitive?: boolean;
  /** The answer is several words: any separator counts (commas, dashes, spaces); 'any' – in any order. */
  wordList?: 'ordered' | 'any';
}

export type Task = McTask | OpenTask;

export type TextSource =
  | { kind: 'own' }
  | { kind: 'public-domain'; author: string; yearOfDeath: number; work: string; edition: string };

/** umelecký = fiction, poetry, drama; vecný = article, informational or administrative text; nesúvislý = table, timetable, poster */
export type TextGenre = 'umelecky' | 'vecny' | 'nesuvisly';

export interface TextTable {
  header: string[];
  rows: string[][];
}

/** A cell of a square grid: [column, row], counted from 0 at the top left. */
export type GridCell = [number, number];

/**
 * A figure drawn on a square grid. A cell [x, y] covers the square from grid point [x, y] to
 * [x + 1, y + 1]; axes and centres lie on grid lines and grid points.
 */
export interface GridFigure {
  cols: number;
  rows: number;
  cells: GridCell[];
  /** Axis of symmetry on a grid line: vertical at x = at, or horizontal at y = at. */
  axis?: { dir: 'v' | 'h'; at: number };
  /** Centre of a point reflection, a grid point [x, y] (marked S). */
  center?: [number, number];
  /** Cells shown only with the solution (the part the student had to add). */
  solution?: GridCell[];
  /** A polygon outlined through grid points [x, y] (x lines from the left, y from the top), in order. */
  polygon?: [number, number][];
  /** Cells drawn pale with an outline (a cube net, a building plan) instead of filled. */
  outlined?: boolean;
  /** Text written in the middle of a cell: a face's letter on a net, the number of cubes on a plan. */
  labels?: { cell: GridCell; text: string }[];
  /** Named grid points [x, y] (corners on a cube net), drawn as dots with their letter. */
  points?: { at: [number, number]; label: string }[];
}

/** A point of a drawn figure in the figure's own units: x to the right, y downwards. */
export type FigurePoint = [number, number];

/**
 * A shaded area of a figure. 'paper' has the colour of the background: drawn after a 'shade' it
 * cuts a hole into it (a circle in a shaded square). `clip` keeps only the part of a circle inside
 * a rectangle (a half or a quarter of it).
 */
export type FigureFill =
  | { shape: 'rect'; from: FigurePoint; to: FigurePoint; tone: 'shade' | 'paper' }
  | { shape: 'circle'; center: FigurePoint; r: number; tone: 'shade' | 'paper'; clip?: { from: FigurePoint; to: FigurePoint } };

/**
 * A geometric figure drawn with lines, circles and labels: a triangle with its sides labelled, a
 * trapezoid with its height, a circle in a square, angles between lines. It is drawn to scale from
 * the task's own numbers (src/content/math/figure.ts), so the tests can measure it. Everything is
 * drawn with plain views (src/ui/figure-drawing.tsx) – no drawing library in the app.
 */
export interface Figure {
  /** Size of the picture in figure units; the width is always the same, so labels keep their size. */
  width: number;
  height: number;
  /** Shaded areas, drawn first and in this order. */
  fills?: FigureFill[];
  /** Closed outlines, vertices in order. */
  polygons?: FigurePoint[][];
  /** Single segments: a height, a diagonal, a line that goes on beyond a vertex. `thin`: a dimension line beside the shape. */
  lines?: { from: FigurePoint; to: FigurePoint; dashed?: boolean; thin?: boolean }[];
  /** Circles and parts of them. Angles in degrees, 0 = to the right, counter-clockwise; without them a whole circle. */
  arcs?: { center: FigurePoint; r: number; from?: number; to?: number; dashed?: boolean }[];
  /** Right-angle marks: a small square in the corner `at` between the sides towards `a` and `b`. */
  rightAngles?: { at: FigurePoint; a: FigurePoint; b: FigurePoint }[];
  /** Angle marks: a small arc in the corner `at` between the sides towards `a` and `b`. */
  angles?: { at: FigurePoint; a: FigurePoint; b: FigurePoint }[];
  /** Text centred at `at`: a length beside a side, the name of a point, the size of an angle. `unknown`: what the task asks for (x, in red). */
  labels: { at: FigurePoint; text: string; unknown?: boolean }[];
  /** The figure in words – for screen readers and the review sheets. */
  description: string;
}

/**
 * A number line from `min` to `max` with a tick every `step`. Numbers are written under the ticks
 * in `labels`; `points` are marked on the line with their label above.
 */
export interface NumberLine {
  min: number;
  max: number;
  step: number;
  labels: number[];
  points: { at: number; label: string }[];
}

/**
 * Math: a „zadanie“ – a short text with a table, a chart or a figure on a grid – that two or three
 * tasks refer to, like the task sets of the real test. It is generated with its tasks from one
 * seed (see src/content/math/sets), so every task carries its own copy.
 */
export interface Stimulus {
  /** Set id and seed („zadanie-cyklotrasa:4711“): tasks with the same key share the stimulus. */
  key: string;
  /** Shown as „Zadanie Cyklotrasa“. */
  title: string;
  /** Paragraphs. */
  body: string[];
  table?: TextTable;
  chart?: TextChart;
  grid?: GridFigure;
}

/** Nesúvislý text: a horizontal bar chart. */
export interface TextChart {
  title: string;
  bars: { label: string; value: number }[];
}

export interface ReadingText {
  id: string;
  title: string;
  genre: TextGenre;
  /** Paragraphs. A "\n" inside a paragraph is a line break (verses, drama lines). */
  body: string[];
  /** Nesúvislý text: a table shown after the paragraphs. */
  table?: TextTable;
  /** Nesúvislý text: a bar chart shown after the paragraphs. */
  chart?: TextChart;
  /** Small print shown after the table. */
  notes?: string[];
  source: TextSource;
  /** Vecný text about real facts: the two independent sources the facts were checked against. */
  factSources?: string[];
  /** Task ids, in the order they appear in the test. */
  taskIds: string[];
}
