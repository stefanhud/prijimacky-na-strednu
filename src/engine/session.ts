import {
  MATH_LOGIC,
  MATH_SAMPLES,
  READING_TEXTS,
  SJL_GENERATORS,
  SJL_MOCK_TEXTS_NEEDED,
  SJL_STANDALONE_MIX,
  SJL_TASKS,
  findTask,
  findText,
  staticTasks,
  templatesForTopic,
} from '../content';
import { generateTask, type MathTemplate } from '../content/math/template';
import { MATH_TEMPLATES } from '../content/math/templates';
import type { Subject, Task, TaskType } from '../content/types';

export interface SessionItem {
  task: Task;
  /** MC options in the order shown to this student (shuffled at runtime). */
  options?: string[];
}

export type Random = () => number;

export const DRILL_LENGTH = 10;

export const MOCK_FORMAT: Record<Subject, { minutes: number; open: number; mc: number; summary: string }> = {
  math: { minutes: 90, open: 15, mc: 15, summary: '30 úloh: 15 s krátkou číselnou odpoveďou a 15 s výberom zo štyroch možností' },
  sjl: { minutes: 70, open: 10, mc: 20, summary: '30 úloh: 20 s výberom zo štyroch možností a 10 s krátkou odpoveďou' },
};

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function toItem(task: Task, random: Random = Math.random): SessionItem {
  return task.type === 'mc' ? { task, options: shuffle(task.options, random) } : { task };
}

const newSeed = (random: Random) => Math.floor(random() * 1_000_000);

/** Generates `count` tasks from the templates, alternating open/MC from a random start. */
function generated(templates: MathTemplate[], count: number, random: Random, types?: TaskType[]): Task[] {
  const tasks: Task[] = [];
  const firstOpen = random() < 0.5;
  for (let i = 0; i < count; i++) {
    const template = templates[i % templates.length];
    const wanted = types?.[i] ?? ((i % 2 === 0) === firstOpen ? 'open' : 'mc');
    const type = !template.types || template.types.includes(wanted) ? wanted : template.types[0];
    tasks.push(generateTask(template, type, newSeed(random)));
  }
  return tasks;
}

/** Topic drill: the hand-written tasks of the topic plus generated ones, up to 10 in total. */
export function topicDrill(subject: Subject, topicId: string, random: Random = Math.random): SessionItem[] {
  const fixed = staticTasks(subject).filter((t) => t.topic === topicId);
  const templates = templatesForTopic(topicId);
  const fill = templates.length ? generated(shuffle(templates, random), DRILL_LENGTH - fixed.length, random) : [];
  return shuffle([...fixed, ...fill], random)
    .slice(0, DRILL_LENGTH)
    .map((t) => toItem(t, random));
}

/** All tasks of one reading text, in their order. */
export function textDrill(textId: string, random: Random = Math.random): SessionItem[] {
  const text = findText(textId);
  if (!text) return [];
  return text.taskIds
    .map((id) => SJL_TASKS.find((t) => t.id === id))
    .filter((t): t is Task => !!t)
    .map((t) => toItem(t, random));
}

/** "Moje chyby": the most recent wrong answers again (generated tasks are rebuilt from their id). */
export function mistakesDrill(ids: string[], random: Random = Math.random): SessionItem[] {
  return ids
    .map((id) => findTask(id))
    .filter((t): t is Task => !!t)
    .slice(0, DRILL_LENGTH)
    .map((t) => toItem(t, random));
}

/**
 * Math mock test in the official format: 15 open tasks, then 15 MC tasks.
 * Uses all 8 hand-written samples and fills the rest from the templates: 11 open and 11 MC tasks,
 * each drawn from a different template (in random order), so a test covers most topics.
 */
export function mathMockTest(random: Random = Math.random): SessionItem[] {
  const { open, mc } = MOCK_FORMAT.math;
  const pick = (type: TaskType, count: number) => {
    // All samples of this type plus one logic task (výroky / logické úlohy are hand-written).
    const logic = shuffle(MATH_LOGIC.filter((t) => t.type === type), random).slice(0, 1);
    const fixed = [...MATH_SAMPLES.filter((t) => t.type === type), ...logic];
    const templates = [...shuffle(MATH_TEMPLATES, random), ...shuffle(MATH_TEMPLATES, random)];
    const fill = generated(templates, count - fixed.length, random, Array(count).fill(type));
    return shuffle([...fixed, ...fill], random);
  };
  return [...pick('open', open), ...pick('mc', mc)].map((t) => toItem(t, random));
}

/**
 * Three texts like in the real test: one umelecký, one vecný or nesúvislý, and one more of any
 * genre, in random order.
 */
function pickTexts(random: Random) {
  const [art, ...otherArt] = shuffle(READING_TEXTS.filter((t) => t.genre === 'umelecky'), random);
  const [factual, ...otherFactual] = shuffle(READING_TEXTS.filter((t) => t.genre !== 'umelecky'), random);
  const first = [art, factual].filter((t) => t !== undefined);
  const rest = shuffle([...otherArt, ...otherFactual], random);
  return shuffle([...first, ...rest].slice(0, SJL_MOCK_TEXTS_NEEDED), random);
}

/**
 * SJL mock test: 3 reading texts × 7 tasks (5 MC + 2 open each) + 9 standalone tasks,
 * drawn as 5 MC + 4 open so the whole test has the official 20 MC + 10 open.
 */
export function sjlMockTest(random: Random = Math.random): SessionItem[] {
  const texts = pickTexts(random);
  // Free tasks: the hand-written ones plus one fresh task of each type from every SJL generator.
  const standalone = [
    ...SJL_TASKS.filter((t) => !t.textId),
    ...SJL_GENERATORS.flatMap((g) => (g.types ?? (['mc', 'open'] as TaskType[])).map((type) => generateTask(g, type, newSeed(random)))),
  ];
  const pick = (type: TaskType, count: number) => shuffle(standalone.filter((t) => t.type === type), random).slice(0, count);
  const free = shuffle([...pick('mc', SJL_STANDALONE_MIX.mc), ...pick('open', SJL_STANDALONE_MIX.open)], random);
  return [...texts.flatMap((t) => textDrill(t.id, random)), ...free.map((t) => toItem(t, random))];
}

export function mockTest(subject: Subject, random: Random = Math.random): SessionItem[] {
  return subject === 'math' ? mathMockTest(random) : sjlMockTest(random);
}
