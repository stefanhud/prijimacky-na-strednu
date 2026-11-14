import type { GridFigure, TaskType, TextChart, TextTable } from '../../types';
import type { Rng } from '../rng';
import type { Generated, MathTemplate } from '../template';

/**
 * A „zadanie“ with two or three tasks, like the task sets of the real test (T9 2026 had two: a
 * plan with three tasks and a picture with a table and two tasks). One seed gives the whole set –
 * the shared text with its table, chart or grid figure and all its tasks – so the tasks of a set
 * are generated with the same seed and each carries the same „zadanie“.
 */
export interface SetScenario {
  /** Paragraphs of the „zadanie“. */
  body: string[];
  table?: TextTable;
  chart?: TextChart;
  grid?: GridFigure;
  /** The tasks, in the order of `MathSet.tasks`. */
  tasks: Omit<Generated, 'stimulus'>[];
}

export interface MathSet {
  /** „zadanie-cyklotrasa“ – its tasks are the generators „zadanie-cyklotrasa-1“, „…-2“, „…-3“. */
  id: string;
  /** Shown as „Zadanie Cyklotrasa“. */
  title: string;
  /** What the „zadanie“ shows, for the list of sets: „tabuľka s úsekmi výletu na bicykli“. */
  about: string;
  /** For the review sheet, like a generator's. */
  params: string;
  constraints: string;
  mistakes: string;
  /** Topic and short name of each task. Their number and order never change (ids depend on them). */
  tasks: { topic: string; title: string }[];
  /**
   * Builds the set. The random numbers must not depend on `type`: the open and the MC version of a
   * task (and all tasks of the set) come from the same seed and must describe the same situation.
   */
  build(rng: Rng, type: TaskType): SetScenario;
}

/** One generator per task of a set; with the same seed they give the same „zadanie“. */
export function setTemplates(set: MathSet): MathTemplate[] {
  return set.tasks.map((task, i) => ({
    id: `${set.id}-${i + 1}`,
    title: `Zadanie ${set.title}: ${task.title}`,
    topic: task.topic,
    params: set.params,
    constraints: set.constraints,
    mistakes: set.mistakes,
    variants: [],
    generate(rng, type) {
      const { tasks, ...shared } = set.build(rng, type);
      return { ...tasks[i], stimulus: { set: set.id, title: set.title, ...shared } };
    },
  }));
}
