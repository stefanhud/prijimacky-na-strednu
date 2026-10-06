import {
  READING_TEXTS,
  SJL_GENERATORS,
  SJL_MOCK_TEXTS_NEEDED,
  SJL_TASKS,
  findTask,
  findText,
  staticTasks,
  taskExists,
  templatesForTopic,
} from '../content';
import { generateTask, type MathTemplate } from '../content/math/template';
import { MATH_TEMPLATES } from '../content/math/templates';
import { topicArea } from '../content/topics';
import type { Subject, Task, TaskType } from '../content/types';
import type { Progress } from '../storage/progress-model';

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

/**
 * What a task must not share with another task of the same drill: its wording (with the reading
 * text, since every text has its own „Do ktorého žánru patrí ukážka?“) and the list entry it is
 * built from, so a genre or a snippet is not asked twice in other words.
 */
const repeatKeys = (t: Task) => [`${t.textId ?? ''}:${t.prompt}`, ...(t.item ? [`${t.templateId}:${t.item}`] : [])];

/** New seeds tried per type before a drill accepts a repeat (only for very small lists). */
const FRESH_TRIES = 20;

/**
 * Generates `count` tasks from the templates, alternating open/MC from a random start, none of
 * them a repeat of a task in `used` or of each other (when the lists allow it).
 */
function generated(templates: MathTemplate[], count: number, random: Random, used = new Set<string>()): Task[] {
  const tasks: Task[] = [];
  const firstOpen = random() < 0.5;
  const isNew = (t: Task) => repeatKeys(t).every((k) => !used.has(k));
  for (let i = 0; i < count; i++) {
    const template = templates[i % templates.length];
    const wanted: TaskType = (i % 2 === 0) === firstOpen ? 'open' : 'mc';
    // If one type has run out of new tasks (e.g. only two MC wordings), the other type is tried.
    const types = template.types ?? [wanted, wanted === 'open' ? 'mc' : 'open'];
    const ordered = types.includes(wanted) ? [wanted, ...types.filter((t) => t !== wanted)] : types;
    let task: Task | undefined;
    for (const type of ordered) {
      for (let tries = 0; tries < FRESH_TRIES && !(task && isNew(task)); tries++) task = generateTask(template, type, newSeed(random));
      if (isNew(task!)) break;
    }
    repeatKeys(task!).forEach((k) => used.add(k));
    tasks.push(task!);
  }
  return tasks;
}

/**
 * At most this many hand-written tasks in a drill of a topic that also has a generator. The reading
 * texts keep adding hand-written tasks to topics like literárne druhy; without a limit a drill would
 * be the same tasks every time ("zakaždým nové" would not be true).
 */
export const MAX_FIXED_IN_DRILL = 3;

/** Topic drill: up to 10 tasks – hand-written ones of the topic and generated ones, no question twice. */
export function topicDrill(subject: Subject, topicId: string, random: Random = Math.random): SessionItem[] {
  const fixed = shuffle(
    staticTasks(subject).filter((t) => t.topic === topicId),
    random,
  );
  const templates = templatesForTopic(topicId);
  const chosen = fixed.slice(0, templates.length ? MAX_FIXED_IN_DRILL : DRILL_LENGTH);
  const used = new Set(chosen.flatMap(repeatKeys));
  const fill = templates.length ? generated(shuffle(templates, random), DRILL_LENGTH - chosen.length, random, used) : [];
  return shuffle([...chosen, ...fill], random).map((t) => toItem(t, random));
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

/**
 * "Moje chyby" without ids of tasks that no longer exist (after a content update). Otherwise they
 * would stay in the list for ever: counted on the home screen, never shown in the drill, and
 * blocking the "Chyby opravené" badge.
 */
export function dropMissingMistakes(progress: Progress): Progress {
  const mistakes = progress.mistakes.filter(taskExists);
  return mistakes.length === progress.mistakes.length ? progress : { ...progress, mistakes };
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
 * How many tasks of each area a mock test has, as [open, MC].
 *
 * Math (all 30 tasks): NIVaM's specification names the five areas but gives no counts. These
 * follow NIVaM's published task analyses of T9 2023 and T9 2025 – about a third geometria, a
 * third čísla, and the rest split between vzťahy, kombinatorika/štatistika and logika.
 *
 * SJL (the 9 free tasks, 5 MC + 4 open; the 21 text tasks come with their texts): the texts
 * already test reading and literature, so the free tasks are mostly about language – one or two
 * per rovina, plus one each from sloh and literatúra.
 */
export const MOCK_AREAS: Record<Subject, Record<string, readonly [open: number, mc: number]>> = {
  math: { cisla: [5, 5], vztahy: [2, 2], geometria: [5, 4], kombinatorika: [2, 2], logika: [1, 2] },
  sjl: { pravopis: [1, 1], vyznam: [1, 1], tvar: [1, 1], sklad: [1, 0], sloh: [0, 1], literatura: [0, 1] },
};

/** Chance that a slot takes a hand-written task when its topic also has a generator. */
const STATIC_SHARE = 0.25;

const pickOne = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)];

/**
 * `count` tasks of one type from one area, each from a topic not used yet in this test (when
 * possible). Hand-written free tasks (math samples and logic, SJL standalone tasks) are mixed in
 * now and then, so a test is not the same samples every time. `used` collects task ids and topics.
 */
function pickForArea(subject: Subject, area: string, type: TaskType, count: number, used: Set<string>, random: Random): Task[] {
  const templates = (subject === 'math' ? MATH_TEMPLATES : SJL_GENERATORS).filter((g) => topicArea(subject, g.topic) === area);
  const fixed = staticTasks(subject).filter((t) => !t.textId && t.area === area && t.type === type);
  const out: Task[] = [];
  for (let i = 0; i < count; i++) {
    const free = fixed.filter((t) => !used.has(t.id));
    const topics = [...new Set([...templates.map((g) => g.topic), ...free.map((t) => t.topic)])];
    if (!topics.length) throw new Error(`No ${type} tasks for the ${subject} area ${area}`);
    const fresh = topics.filter((t) => !used.has(`topic:${t}`));
    const topic = pickOne(fresh.length ? fresh : topics, random);
    const statics = free.filter((t) => t.topic === topic);
    const generators = templates.filter((g) => g.topic === topic);
    const task =
      statics.length && (!generators.length || random() < STATIC_SHARE)
        ? pickOne(statics, random)
        : generateTask(pickOne(generators, random), type, newSeed(random));
    used.add(task.id);
    used.add(`topic:${topic}`);
    out.push(task);
  }
  return out;
}

/** Tasks of one type for all areas of the plan, in random order. */
function byPlan(subject: Subject, type: TaskType, used: Set<string>, random: Random): Task[] {
  const plan = Object.entries(MOCK_AREAS[subject]);
  return shuffle(
    plan.flatMap(([area, [open, mc]]) => pickForArea(subject, area, type, type === 'open' ? open : mc, used, random)),
    random,
  );
}

/** Math mock test in the official format: 15 open tasks, then 15 MC tasks, areas as in MOCK_AREAS. */
export function mathMockTest(random: Random = Math.random): SessionItem[] {
  const used = new Set<string>();
  return [...byPlan('math', 'open', used, random), ...byPlan('math', 'mc', used, random)].map((t) => toItem(t, random));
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
 * SJL mock test: 3 reading texts × 7 tasks (5 MC + 2 open each) + 9 free tasks (5 MC + 4 open,
 * areas as in MOCK_AREAS), so the whole test has the official 20 MC + 10 open.
 */
export function sjlMockTest(random: Random = Math.random): SessionItem[] {
  const texts = pickTexts(random);
  const used = new Set<string>();
  const free = shuffle([...byPlan('sjl', 'mc', used, random), ...byPlan('sjl', 'open', used, random)], random);
  return [...texts.flatMap((t) => textDrill(t.id, random)), ...free.map((t) => toItem(t, random))];
}

export function mockTest(subject: Subject, random: Random = Math.random): SessionItem[] {
  return subject === 'math' ? mathMockTest(random) : sjlMockTest(random);
}
