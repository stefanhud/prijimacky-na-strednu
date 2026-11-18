import { topicArea } from '../topics';
import type { AnswerKind, Difficulty, Figure, GridFigure, NumberLine, Stimulus, Subject, Task, TaskType, TextChart, TextTable } from '../types';
import { createRng, type Rng } from './rng';

export interface Variant {
  id: string;
  /** Slovak wording with {placeholders}. Reviewed by the teachers. */
  text: string;
  /** Restricts the variant to one task type (e.g. a clock-time answer only works as MC). */
  types?: TaskType[];
}

/** What a template's generate() returns; generateTask() turns it into a Task. */
export interface Generated {
  prompt: string;
  /** Display string of the computed answer, e.g. "69,30 €". */
  correct: string;
  /** Candidate wrong answers from typical mistakes, best first. Needed for MC. */
  distractors: string[];
  explanation: string;
  commonMistake: string;
  difficulty: Difficulty;
  answerKind?: AnswerKind;
  unit?: string;
  /** Open text answers: other accepted spellings; and whether capital letters matter. */
  acceptedAnswers?: string[];
  caseSensitive?: boolean;
  wordList?: 'ordered' | 'any';
  /** Data shown with the task. */
  table?: TextTable;
  chart?: TextChart;
  grid?: GridFigure;
  numberLine?: NumberLine;
  figure?: Figure;
  /** The list entry the task is built from (a snippet, a genre). A drill uses each entry only once. */
  item?: string;
  /** A task of a set: the shared „zadanie“ and the id of its set (the seed is added by generateTask). */
  stimulus?: Omit<Stimulus, 'key'> & { set: string };
}

/** A task generator. Used for math (number templates) and SJL (word-list generators). */
export interface MathTemplate {
  id: string;
  title: string;
  /** Default: math. */
  subject?: Subject;
  /** Task types the generator can produce. Default: both. */
  types?: TaskType[];
  topic: string;
  /** For the review sheet: parameter ranges, constraints and the mistakes behind the distractors. */
  params: string;
  constraints: string;
  mistakes: string;
  variants: Variant[];
  generate(rng: Rng, type: TaskType): Generated;
}

export function variantsFor<V extends Variant>(variants: V[], type: TaskType): V[] {
  return variants.filter((v) => !v.types || v.types.includes(type));
}

/** Rejection sampling: retries until `make` returns a value. Deterministic for a given rng. */
export function retry<T>(make: () => T | null, attempts = 10_000): T {
  for (let i = 0; i < attempts; i++) {
    const value = make();
    if (value !== null) return value;
  }
  throw new Error('Generator could not satisfy its constraints');
}

/** First `count` candidates that differ from the correct answer and from each other. */
export function pickDistractors(correct: string, candidates: string[], count = 3): string[] {
  const out: string[] = [];
  for (const c of candidates) {
    if (c !== correct && !out.includes(c)) out.push(c);
    if (out.length === count) return out;
  }
  throw new Error(`Not enough distinct distractors for "${correct}": ${candidates.join(' | ')}`);
}

export function taskId(templateId: string, type: TaskType, seed: number): string {
  return `${templateId}:${type}:${seed}`;
}

export function parseTaskId(id: string): { templateId: string; type: TaskType; seed: number } | null {
  const m = /^([a-z0-9-]+):(open|mc):(\d+)$/.exec(id);
  return m ? { templateId: m[1], type: m[2] as TaskType, seed: Number(m[3]) } : null;
}

function stimulusOf({ set, ...rest }: NonNullable<Generated['stimulus']>, seed: number): Stimulus {
  return { key: `${set}:${seed}`, ...rest };
}

export function generateTask(template: MathTemplate, type: TaskType, seed: number): Task {
  const g = template.generate(createRng(seed), type);
  const subject = template.subject ?? 'math';
  const base = {
    id: taskId(template.id, type, seed),
    subject,
    area: topicArea(subject, template.topic),
    topic: template.topic,
    difficulty: g.difficulty,
    prompt: g.prompt,
    correct: g.correct,
    explanation: g.explanation,
    commonMistake: g.commonMistake,
    reviewStatus: 'draft' as const,
    templateId: template.id,
    ...(g.item ? { item: g.item } : null),
    ...(g.table ? { table: g.table } : null),
    ...(g.chart ? { chart: g.chart } : null),
    ...(g.grid ? { grid: g.grid } : null),
    ...(g.numberLine ? { numberLine: g.numberLine } : null),
    ...(g.figure ? { figure: g.figure } : null),
    ...(g.stimulus ? { stimulus: stimulusOf(g.stimulus, seed) } : null),
  };
  if (type === 'mc') {
    return { ...base, type: 'mc', options: [g.correct, ...pickDistractors(g.correct, g.distractors)] };
  }
  return {
    ...base,
    type: 'open',
    answerKind: g.answerKind ?? 'number',
    unit: g.unit,
    acceptedAnswers: g.acceptedAnswers,
    caseSensitive: g.caseSensitive,
    ...(g.wordList ? { wordList: g.wordList } : null),
  };
}
