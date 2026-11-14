import {
  MATH_SETS,
  READING_TEXTS,
  SJL_GENERATORS,
  SJL_MOCK_TEXTS_NEEDED,
  SJL_TASKS,
  findTask,
  findTemplate,
  findText,
  staticTasks,
  taskExists,
  templatesForTopic,
} from '../content';
import { templatesOfSet } from '../content/math/sets';
import { generateTask, type MathTemplate } from '../content/math/template';
import { MATH_TEMPLATES } from '../content/math/templates';
import { topicArea } from '../content/topics';
import type { Difficulty, Subject, Task, TaskType } from '../content/types';
import { dueMistakes, type Progress } from '../storage/progress-model';

export interface SessionItem {
  task: Task;
  /** MC options in the order shown to this student (shuffled at runtime). */
  options?: string[];
  /** Added by „Skús podobnú“ after a wrong answer to the task with this id. */
  similarTo?: string;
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

/** A task's wording without its numbers: „V triede je # žiakov. Na plávanie chodí # z nich…“ */
const wordingOf = (t: Task) => t.prompt.replace(/[−-]?\d[\d  ,.]*/g, '#').slice(0, 40);

/** Tasks of one generator are one kind (its wordings differ, but the setting repeats); hand-written ones go by wording. */
const kindOf = (t: Task) => t.templateId ?? `fixed:${wordingOf(t)}`;

/**
 * Orders a drill so that two tasks of the same kind don't follow each other when the drill allows it
 * (two „plávanie aj futbal“ tasks in a row felt like a repeat). A kind that fills more than half of
 * what is left comes next, so it can't pile up at the end; otherwise the next task is a random one of
 * another kind. When only the same kind is left, another wording is preferred.
 */
export function spreadKinds(tasks: readonly Task[], random: Random = Math.random): Task[] {
  const left = shuffle(tasks, random);
  const out: Task[] = [];
  while (left.length) {
    const prev = out.at(-1);
    const counts = new Map<string, number>();
    for (const t of left) counts.set(kindOf(t), (counts.get(kindOf(t)) ?? 0) + 1);
    const [topKind, topCount] = [...counts].reduce((a, b) => (b[1] > a[1] ? b : a));
    const fits = (t: Task) =>
      topCount * 2 > left.length && (!prev || kindOf(prev) !== topKind) ? kindOf(t) === topKind : !prev || kindOf(t) !== kindOf(prev);
    let i = left.findIndex(fits);
    if (i < 0) i = Math.max(0, left.findIndex((t) => !prev || wordingOf(t) !== wordingOf(prev)));
    out.push(...left.splice(i, 1));
  }
  return out;
}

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
  return spreadKinds([...chosen, ...fill], random).map((t) => toItem(t, random));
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
 * A math set („zadanie“ with its tasks) with fresh numbers: the tasks are generated from one seed,
 * so they share the „zadanie“; open and MC tasks alternate from a random start.
 */
export function setDrill(setId: string, random: Random = Math.random): SessionItem[] {
  const seed = newSeed(random);
  const firstOpen = random() < 0.5;
  return templatesOfSet(setId).map((template, i) => toItem(generateTask(template, (i % 2 === 0) === firstOpen ? 'open' : 'mc', seed), random));
}

/**
 * For a task of a set in a test: which tasks belong to its „zadanie“ – „K tomuto zadaniu patria
 * úlohy 14 – 16.“ (the tasks of a set follow each other). Nothing for other tasks and for a set
 * task that stands alone.
 */
export function stimulusNote(items: readonly SessionItem[], index: number): string | undefined {
  const key = items[index]?.task.stimulus?.key;
  const numbers = key ? items.flatMap((item, i) => (item.task.stimulus?.key === key ? [i + 1] : [])) : [];
  if (numbers.length < 2) return undefined;
  const [first, last] = [numbers[0], numbers[numbers.length - 1]];
  return `K tomuto zadaniu patria úlohy ${first}${numbers.length === 2 ? ' a ' : ' – '}${last}.`;
}

/**
 * "Moje chyby" without ids of tasks that no longer exist (after a content update). Otherwise they
 * would stay in the list for ever: counted on the home screen, never shown in the drill, and
 * blocking the "Chyby opravené" badge.
 */
export function dropMissingMistakes(progress: Progress): Progress {
  const mistakes = progress.mistakes.filter(taskExists);
  if (mistakes.length === progress.mistakes.length) return progress;
  const reviews = Object.fromEntries(Object.entries(progress.reviews).filter(([id]) => mistakes.includes(id)));
  return { ...progress, mistakes, reviews };
}

/**
 * "Moje chyby": the mistakes due today, the longest-waiting first. When none is due, the newest
 * mistakes as practice (a right answer then doesn't move them on – see REVIEW_DAYS). Generated
 * tasks are rebuilt from their id.
 */
export function mistakesDrill(progress: Progress, random: Random = Math.random, now = new Date()): SessionItem[] {
  const due = dueMistakes(progress, now);
  return (due.length ? due : progress.mistakes)
    .map((id) => findTask(id))
    .filter((t): t is Task => !!t)
    .slice(0, DRILL_LENGTH)
    .map((t) => toItem(t, random));
}

/** At most this many tasks a drill gets from „Skús podobnú“. */
export const MAX_SIMILAR = 5;

/**
 * A fresh task like `task` for „Skús podobnú“ after a wrong answer, or null if there is none:
 * a generated task gets a new one from the same generator (same type when it can); a hand-written
 * one a generated task of its topic, or another hand-written task of the topic that isn't tied to a
 * reading text. Nothing already in the drill (`drill`) is asked again.
 */
export function similarTask(task: Task, drill: Task[], random: Random = Math.random): SessionItem | null {
  const used = new Set(drill.flatMap(repeatKeys));
  const ids = new Set(drill.map((t) => t.id));
  const isNew = (t: Task) => !ids.has(t.id) && repeatKeys(t).every((k) => !used.has(k));
  const template = task.templateId ? findTemplate(task.templateId) : undefined;
  const templates = template ? [template] : templatesForTopic(task.topic);
  for (const g of shuffle(templates, random)) {
    const types = g.types ?? ['open', 'mc'];
    const ordered: TaskType[] = types.includes(task.type) ? [task.type, ...types.filter((t) => t !== task.type)] : [...types];
    for (const type of ordered) {
      for (let tries = 0; tries < FRESH_TRIES; tries++) {
        const fresh = generateTask(g, type, newSeed(random));
        if (isNew(fresh)) return toItem(fresh, random);
      }
    }
  }
  if (task.textId) return null;
  const others = staticTasks(task.subject).filter((t) => t.topic === task.topic && !t.textId && isNew(t));
  return others.length ? toItem(pickOne(others, random), random) : null;
}

/** Whether „Skús podobnú“ can offer anything for this task (without generating it yet). */
export function hasSimilar(task: Task): boolean {
  if (task.templateId || templatesForTopic(task.topic).length) return true;
  return !task.textId && staticTasks(task.subject).some((t) => t.topic === task.topic && !t.textId && t.id !== task.id);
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

/**
 * SJL free tasks: chance that a generated slot draws two tasks and keeps the harder one, so a mock
 * test leans to the harder generators and variants. (Math has a fixed mix instead – see MOCK_MIX.)
 */
const HARDER_SHARE = 0.5;

/**
 * How many easy, medium and hard tasks a math mock test has (the scale is at `Difficulty`).
 *
 * T9 2026 rated by the same scale had 3 one-step tasks, 10 two-step ones and 17 with three or more
 * steps or two ideas combined; by NIVaM's own analysis pupils solved 58 % of it on average, single
 * tasks between 34 % and 81 %. Our hard generators sit at the hard end of the real hard tasks (the
 * real ones include easy-to-guess MC puzzles), so a test takes two less of them.
 *
 * Before 2026-11-10 a test only leaned to harder tasks (two draws, keep the harder): about 5 easy,
 * 16 medium and 9 hard ones, and two of the easy generators could meet in one test.
 */
export const MOCK_MIX: readonly [easy: number, medium: number, hard: number] = [3, 12, 15];

/** Tasks drawn from each generator of a slot's topic; the wanted difficulty is chosen among them. */
const DRAWS_PER_GENERATOR = 3;

/**
 * How many tasks a math mock test takes from its two sets („zadanie“ shared by several tasks):
 * three from one and two from the other, as in T9 2026. One set is among the open tasks, the other
 * among the MC tasks.
 */
export const MOCK_SET_TASKS: readonly number[] = [3, 2];

const pickOne = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)];

/**
 * SJL: `count` tasks of one type from one area, each from a topic not used yet in this test (when
 * possible). Hand-written standalone tasks are mixed in now and then, so a test is not the same
 * samples every time. `used` collects task ids and topics.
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
    const generated = () => {
      const first = generateTask(pickOne(generators, random), type, newSeed(random));
      if (random() >= HARDER_SHARE) return first;
      const second = generateTask(pickOne(generators, random), type, newSeed(random));
      return second.difficulty > first.difficulty ? second : first;
    };
    const task = statics.length && (!generators.length || random() < STATIC_SHARE) ? pickOne(statics, random) : generated();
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

/** One of `items`, with a chance proportional to its weight (any of them when all weights are 0). */
function pickWeighted<T>(items: readonly T[], weight: (item: T) => number, random: Random): T {
  const total = items.reduce((sum, item) => sum + weight(item), 0);
  if (total <= 0) return pickOne(items, random);
  let r = random() * total;
  for (const item of items) {
    r -= weight(item);
    if (r < 0) return item;
  }
  return items[items.length - 1];
}

interface Slot {
  type: TaskType;
  topic: string;
}

/**
 * The topics of a math mock test: areas as in MOCK_AREAS, every topic of an area once before any
 * repeats. An area with more tasks than topics (geometria 9 / 7, kombinatorika 4 / 3, logika 3 / 2)
 * gives the extra tasks to topics that still have another generator – mostly telesa, as in the real
 * test, never a second task of a topic's only generator.
 */
function mathSlots(type: TaskType, perTopic: Map<string, number>, taken: Task[], random: Random): Slot[] {
  const slots: Slot[] = [];
  for (const [area, [open, mc]] of Object.entries(MOCK_AREAS.math)) {
    // Places of this area and type that the test's sets already fill.
    const fromSets = taken.filter((t) => t.area === area && t.type === type).length;
    const generators = MATH_TEMPLATES.filter((g) => topicArea('math', g.topic) === area);
    const fixed = staticTasks('math').filter((t) => t.area === area && t.type === type);
    const topics = [...new Set([...generators.map((g) => g.topic), ...fixed.map((t) => t.topic)])];
    if (!topics.length) throw new Error(`No ${type} tasks for the math area ${area}`);
    /** How many more different tasks the topic can give: one per generator, hand-written ones as one more. */
    const room = (topic: string) => {
      const own = generators.filter((g) => g.topic === topic).length;
      const written = fixed.filter((t) => t.topic === topic).length;
      return (own ? own + Math.min(written, 1) : Math.min(written, 3)) - (perTopic.get(topic) ?? 0);
    };
    for (let i = fromSets; i < (type === 'open' ? open : mc); i++) {
      const fresh = topics.filter((t) => !perTopic.has(t));
      const topic = fresh.length ? pickOne(fresh, random) : pickWeighted(topics, (t) => Math.max(room(t), 0), random);
      perTopic.set(topic, (perTopic.get(topic) ?? 0) + 1);
      slots.push({ type, topic });
    }
  }
  return slots;
}

/**
 * The sets of a math mock test: two different sets, one with open tasks and one with MC tasks, with
 * MOCK_SET_TASKS tasks. The second set leaves out a task whose topic the test would have twice, so
 * that the other topics of the area still get their task. A task whose area has no place left for
 * its type is dropped – the sets are written so that this doesn't happen (checked in tests).
 */
function mockSets(random: Random): Task[][] {
  const firstOpen = random() < 0.5;
  const room = new Map<string, number>();
  const topics = new Set<string>();
  return shuffle(MATH_SETS, random)
    .slice(0, MOCK_SET_TASKS.length)
    .map((set, k) => {
      const type: TaskType = (k === 0) === firstOpen ? 'open' : 'mc';
      const templates = templatesOfSet(set.id);
      // Tasks to leave out: first one whose topic the other set already has, then one whose topic is twice in this set.
      let chosen = [...templates];
      while (chosen.length > MOCK_SET_TASKS[k]) {
        const again = chosen.filter((t) => topics.has(t.topic));
        const twice = chosen.filter((t) => chosen.some((other) => other !== t && other.topic === t.topic));
        const drop = pickOne(again.length ? again : twice.length ? twice : chosen, random);
        chosen = chosen.filter((t) => t !== drop);
      }
      chosen.forEach((t) => topics.add(t.topic));
      const seed = newSeed(random);
      return chosen
        .map((t) => generateTask(t, type, seed))
        .filter((task) => {
          const key = `${type}:${task.area}`;
          const [open, mc] = MOCK_AREAS.math[task.area] ?? [0, 0];
          const left = room.get(key) ?? (type === 'open' ? open : mc);
          room.set(key, left - 1);
          return left > 0;
        });
    });
}

/**
 * Math mock test in the official format: 15 open tasks, then 15 MC tasks, areas as in MOCK_AREAS and
 * difficulties as in MOCK_MIX; five of the tasks belong to two sets (a „zadanie“ with three and
 * with two tasks, which stay together).
 *
 * Every other slot first draws a few tasks from each generator of its topic (and takes the topic's
 * hand-written tasks). The difficulties are then dealt like cards from a deck of 3 easy, 12 medium
 * and 15 hard ones – the set tasks first, then topics with the least choice, so that a topic which
 * only has easy and medium tasks doesn't end up with a hard card. No generator and no hand-written
 * task is used twice.
 */
export function mathMockTest(random: Random = Math.random): SessionItem[] {
  const sets = mockSets(random);
  const perTopic = new Map<string, number>();
  for (const task of sets.flat()) perTopic.set(task.topic, (perTopic.get(task.topic) ?? 0) + 1);
  const slots = [...mathSlots('open', perTopic, sets.flat(), random), ...mathSlots('mc', perTopic, sets.flat(), random)].map((slot) => {
    const drawn = templatesForTopic(slot.topic).flatMap((g) =>
      Array.from({ length: DRAWS_PER_GENERATOR }, () => generateTask(g, slot.type, newSeed(random))),
    );
    const fixed = staticTasks('math').filter((t) => t.topic === slot.topic && t.type === slot.type);
    const candidates = [...drawn, ...fixed];
    return { ...slot, candidates, levels: new Set(candidates.map((t) => t.difficulty)).size, task: undefined as Task | undefined };
  });

  const left = [...MOCK_MIX];
  const used = new Set<string>();
  const keyOf = (t: Task) => t.templateId ?? t.id;
  /** The difficulty for a slot that can give these ones: a card that is left; otherwise the nearest. */
  const deal = (have: Difficulty[]): Difficulty => {
    const cards = ([1, 2, 3] as const).filter((d) => left[d - 1] > 0);
    const fitting = cards.filter((d) => have.includes(d));
    if (fitting.length) {
      const level = pickWeighted(fitting, (d) => left[d - 1], random);
      left[level - 1]--;
      return level;
    }
    const pairs = have.flatMap((h) => cards.map((c) => ({ h, c })));
    const best = pairs.reduce((a, b) => (Math.abs(b.h - b.c) < Math.abs(a.h - a.c) || (Math.abs(b.h - b.c) === Math.abs(a.h - a.c) && b.h > a.h) ? b : a));
    left[best.c - 1]--;
    return best.h;
  };
  for (const task of sets.flat()) {
    deal([task.difficulty]);
    used.add(keyOf(task));
  }
  // A stable sort of a shuffled list: the least choice first, ties in random order.
  for (const slot of shuffle(slots, random).sort((a, b) => a.levels - b.levels)) {
    const unused = slot.candidates.filter((t) => !used.has(keyOf(t)));
    const candidates = unused.length ? unused : slot.candidates;
    const level = deal([...new Set(candidates.map((t) => t.difficulty))]);
    const pool = candidates.filter((t) => t.difficulty === level);
    const written = pool.filter((t) => !t.templateId);
    const generated = pool.filter((t) => t.templateId);
    slot.task = written.length && (!generated.length || random() < STATIC_SHARE) ? pickOne(written, random) : pickOne(generated, random);
    used.add(keyOf(slot.task));
  }

  /** The tasks of one type in random order, with a set's tasks next to each other in their own order. */
  const tasks = (type: TaskType) => {
    const single = shuffle(slots.filter((s) => s.type === type).map((s) => s.task!), random);
    for (const set of sets.filter((tasks) => tasks[0]?.type === type)) single.splice(Math.floor(random() * (single.length + 1)), 0, ...set);
    return single;
  };
  return [...tasks('open'), ...tasks('mc')].map((t) => toItem(t, random));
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
