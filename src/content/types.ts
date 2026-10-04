export type Subject = 'math' | 'sjl';
export type TaskType = 'open' | 'mc';

/** 1 = ľahká, 2 = stredná, 3 = ťažká */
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
  reviewStatus: ReviewStatus;
  /** Set on generated tasks: the template that produced the task. */
  templateId?: string;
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
