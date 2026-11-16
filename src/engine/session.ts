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
import type { Difficulty, ReadingText, Subject, Task, TaskType } from '../content/types';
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
 * How many generated tasks (or hand-written tasks without a reading text) of each area a mock test
 * has, as [open, MC].
 *
 * Math (all 30 tasks): NIVaM's specification names the five areas but gives no counts. These
 * follow NIVaM's published task analyses of T9 2023 and T9 2025 – about a third geometria, a
 * third čísla, and the rest split between vzťahy, kombinatorika/štatistika and logika.
 *
 * SJL (18 of the 30 tasks; the other 12 are tasks about the three reading texts – MOCK_TEXT_TASKS):
 * in T9 2026 only 9 of the 21 tasks „to a text“ asked about the text itself. The other 12 used it as
 * material for language tasks (a form in context, a word class, spelling, a word found by its
 * property), so with the free tasks 17 of the 30 tasks were about language, most of them about
 * tvarová rovina – and by NIVaM's analysis they were harder (58 % solved) than the reading tasks
 * (64 %). Until 2026-11-14 our test took all seven tasks of each text, which are mostly about
 * reading and literature: about 9 language tasks in a test, and 12 easy tasks where the real test
 * has about 4. Since 2026-11-16 (the longer texts have language tasks of their own): two tasks
 * fewer for tvarová rovina, one more each for sloh and literatúra – about 17 language tasks again.
 */
export const MOCK_AREAS: Record<Subject, Record<string, readonly [open: number, mc: number]>> = {
  math: { cisla: [5, 5], vztahy: [2, 2], geometria: [5, 4], kombinatorika: [2, 2], logika: [1, 2] },
  sjl: { pravopis: [2, 2], vyznam: [1, 2], tvar: [2, 3], sklad: [1, 1], sloh: [1, 1], literatura: [0, 2] },
};

/** How many of a reading text's seven tasks an SJL mock test takes, as [open, MC]. */
export const MOCK_TEXT_TASKS: readonly [open: number, mc: number] = [1, 3];

/**
 * How many language tasks stand in each text's block of seven, as [open, MC] – after the tasks
 * about the text, like the grammar tasks „to a text“ in the real test.
 */
const BLOCK_LANGUAGE_TASKS: readonly [open: number, mc: number] = [1, 2];

/** Areas of language tasks (jazykové roviny) – the tasks that can stand in a text's block. */
const LANGUAGE_AREAS = ['pravopis', 'vyznam', 'tvar', 'sklad'];

/** Chance that a slot takes a hand-written task when its topic also has a generator. */
const STATIC_SHARE = 0.25;

/**
 * How many easy, medium and hard tasks a mock test has (the scale is at `Difficulty`).
 *
 * Math: T9 2026 rated by the same scale had 3 one-step tasks, 10 two-step ones and 17 with three or
 * more steps or two ideas combined; by NIVaM's own analysis pupils solved 58 % of it on average,
 * single tasks between 34 % and 81 %. Our hard generators sit at the hard end of the real hard tasks
 * (the real ones include easy-to-guess MC puzzles), so a test takes two less of them. Before
 * 2026-11-10 a test only leaned to harder tasks: about 5 easy, 16 medium and 9 hard ones.
 *
 * SJL: T9 2026 had about 4 tasks of recognising one thing, 20 of a rule or form applied in context
 * and 6 with a subtle distinction or several things to check (spelling in four sentences, a word
 * class that depends on the sentence, prístavok); pupils solved 60 % of it, single tasks 35–85 %.
 * Before 2026-11-14 our test had about 12 easy, 16 medium and 2 hard tasks.
 */
export const MOCK_MIX: Record<Subject, readonly [easy: number, medium: number, hard: number]> = {
  math: [3, 12, 15],
  sjl: [4, 19, 7],
};

/** Tasks drawn from each generator of a slot's topic; the wanted difficulty is chosen among them. */
const DRAWS_PER_GENERATOR = 3;

/**
 * How many tasks a math mock test takes from its two sets („zadanie“ shared by several tasks):
 * three from one and two from the other, as in T9 2026. One set is among the open tasks, the other
 * among the MC tasks.
 */
export const MOCK_SET_TASKS: readonly number[] = [3, 2];

const pickOne = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)];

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

/** The generators of a topic that can make a task of this type (a few SJL ones are MC only). */
const generatorsFor = (topic: string, type: TaskType) => templatesForTopic(topic).filter((g) => !g.types || g.types.includes(type));

/** Hand-written tasks that are not tied to a reading text: math samples and logic, SJL standalone tasks. */
const freeTasks = (subject: Subject) => staticTasks(subject).filter((t) => !t.textId);

/**
 * The topics of a mock test's generated tasks of one type: areas as in MOCK_AREAS, every topic of an
 * area once before any repeats. An area with more tasks than topics (math geometria 9 / 7, SJL tvar
 * 5 / 4) gives the extra tasks to topics that still have another generator – in math mostly telesa,
 * as in the real test – never a second task of a topic's only generator. `perTopic` counts the tasks
 * a topic already has in this test; `taken` are tasks that already fill planned places (math sets).
 * Topics in `covered` already appear in the test without using a generator (the language tasks of
 * the SJL reading texts): other topics come first, but their generators are all still free.
 */
function planSlots(subject: Subject, type: TaskType, perTopic: Map<string, number>, taken: Task[], random: Random, covered: ReadonlySet<string> = new Set()): Slot[] {
  const slots: Slot[] = [];
  const all = subject === 'math' ? MATH_TEMPLATES : SJL_GENERATORS;
  for (const [area, [open, mc]] of Object.entries(MOCK_AREAS[subject])) {
    const generators = all.filter((g) => topicArea(subject, g.topic) === area && (!g.types || g.types.includes(type)));
    const fixed = freeTasks(subject).filter((t) => t.area === area && t.type === type);
    const topics = [...new Set([...generators.map((g) => g.topic), ...fixed.map((t) => t.topic)])];
    if (!topics.length) throw new Error(`No ${type} tasks for the ${subject} area ${area}`);
    /** How many more different tasks the topic can give: one per generator, hand-written ones as one more. */
    const room = (topic: string) => {
      const own = generators.filter((g) => g.topic === topic).length;
      const written = fixed.filter((t) => t.topic === topic).length;
      return (own ? own + Math.min(written, 1) : Math.min(written, 3)) - (perTopic.get(topic) ?? 0);
    };
    // Places of this area and type that are already filled.
    const filled = taken.filter((t) => t.area === area && t.type === type).length;
    for (let i = filled; i < (type === 'open' ? open : mc); i++) {
      const fresh = topics.filter((t) => !perTopic.has(t) && !covered.has(t));
      const topic = fresh.length ? pickOne(fresh, random) : pickWeighted(topics, (t) => Math.max(room(t), 0), random);
      perTopic.set(topic, (perTopic.get(topic) ?? 0) + 1);
      slots.push({ type, topic });
    }
  }
  return slots;
}

/** A generator or a hand-written task counts once per test. */
const keyOf = (t: Task) => t.templateId ?? t.id;

/**
 * The difficulties of a test as a deck of cards: `mix` easy, medium and hard ones. `deal` takes a
 * card for a task that can have the difficulties `have` – one of `must` if given, otherwise any
 * fitting card with a chance proportional to the cards left, or the nearest difficulty when no
 * fitting card is left.
 */
function difficultyDeck(mix: readonly number[], random: Random) {
  const left = [...mix];
  const deal = (have: Difficulty[], must: Difficulty[] = []): Difficulty => {
    const cards = ([1, 2, 3] as const).filter((d) => left[d - 1] > 0);
    const fitting = cards.filter((d) => have.includes(d));
    if (fitting.length) {
      const urgent = fitting.filter((d) => must.includes(d));
      const level = urgent.length ? urgent[urgent.length - 1] : pickWeighted(fitting, (d) => left[d - 1], random);
      left[level - 1]--;
      return level;
    }
    if (!cards.length) return pickOne(have, random);
    const pairs = have.flatMap((h) => cards.map((c) => ({ h, c })));
    const best = pairs.reduce((a, b) => (Math.abs(b.h - b.c) < Math.abs(a.h - a.c) || (Math.abs(b.h - b.c) === Math.abs(a.h - a.c) && b.h > a.h) ? b : a));
    left[best.c - 1]--;
    return best.h;
  };
  return { deal, left: (level: Difficulty) => left[level - 1] };
}

type Deck = ReturnType<typeof difficultyDeck>;

/**
 * Whether every slot can get a key of its own (a matching of slots to keys, found by trying to
 * move earlier slots to another of their keys; the lists are a handful of slots and keys long).
 */
function canFillAll(keysOfSlots: string[][]): boolean {
  const owner = new Map<string, number>();
  const place = (slot: number, tried: Set<string>): boolean => {
    for (const key of keysOfSlots[slot]) {
      if (tried.has(key)) continue;
      tried.add(key);
      const other = owner.get(key);
      if (other === undefined || place(other, tried)) {
        owner.set(key, slot);
        return true;
      }
    }
    return false;
  };
  return keysOfSlots.every((_, slot) => place(slot, new Set()));
}

/**
 * A task for every slot. Each slot first draws a few tasks from each generator of its topic and
 * takes the topic's hand-written tasks; the difficulties are then dealt from the deck – topics with
 * the least choice first, so that a topic which only has easy and medium tasks doesn't end up with
 * a hard card. A difficulty that few of the remaining slots can give (hard SJL tasks) is taken
 * whenever the deck still needs all of them. No generator and no hand-written task in `used` is
 * taken again – and a slot never takes the last generator another slot of its topic could use (an
 * open and an MC task of one topic share their generators, and a few generators are MC only).
 */
function fillSlots(subject: Subject, slots: Slot[], deck: Deck, used: Set<string>, random: Random): Task[] {
  const drawn = slots.map((slot) => {
    const generated = generatorsFor(slot.topic, slot.type).flatMap((g) => Array.from({ length: DRAWS_PER_GENERATOR }, () => generateTask(g, slot.type, newSeed(random))));
    const candidates = [...generated, ...freeTasks(subject).filter((t) => t.topic === slot.topic && t.type === slot.type)];
    return { topic: slot.topic, candidates, levels: new Set(candidates.map((t) => t.difficulty)).size, task: undefined as Task | undefined };
  });
  /** The generators and hand-written tasks a slot could still take if `taken` were used as well. */
  const keysLeft = (slot: (typeof drawn)[number], taken: string) => [...new Set(slot.candidates.map(keyOf))].filter((key) => !used.has(key) && key !== taken);
  /** The candidates a slot can still use: unused ones that leave something for the `others` of its topic. */
  const open = (slot: (typeof drawn)[number], others: (typeof drawn)[number][] = []) => {
    const unused = slot.candidates.filter((t) => !used.has(keyOf(t)));
    if (!unused.length) return slot.candidates;
    const waiting = others.filter((other) => other.topic === slot.topic);
    if (!waiting.length) return unused;
    const leaves = new Map<string, boolean>();
    for (const key of new Set(unused.map(keyOf))) leaves.set(key, canFillAll(waiting.map((other) => keysLeft(other, key))));
    const safe = unused.filter((t) => leaves.get(keyOf(t)));
    return safe.length ? safe : unused;
  };
  const levelsOf = (slot: (typeof drawn)[number]) => [...new Set(open(slot).map((t) => t.difficulty))];
  // A stable sort of a shuffled list: the least choice first, ties in random order.
  const order = shuffle(drawn, random).sort((a, b) => a.levels - b.levels);
  order.forEach((slot, i) => {
    const candidates = open(slot, order.slice(i + 1));
    const have = [...new Set(candidates.map((t) => t.difficulty))];
    // Difficulties for which the deck still has at least as many cards as there are slots left that can give them.
    const rest = order.slice(i).map(levelsOf);
    const must = have.filter((d) => deck.left(d) >= rest.filter((levels) => levels.includes(d)).length);
    const level = deck.deal(have, must);
    const pool = candidates.filter((t) => t.difficulty === level);
    const written = pool.filter((t) => !t.templateId);
    const generated = pool.filter((t) => t.templateId);
    slot.task = written.length && (!generated.length || random() < STATIC_SHARE) ? pickOne(written, random) : pickOne(generated, random);
    used.add(keyOf(slot.task));
  });
  return drawn.map((slot) => slot.task!);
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
 * with two tasks, which stay together). The set tasks take their cards of the difficulty deck
 * first, then the other tasks are dealt (see fillSlots).
 */
export function mathMockTest(random: Random = Math.random): SessionItem[] {
  const sets = mockSets(random);
  const perTopic = new Map<string, number>();
  for (const task of sets.flat()) perTopic.set(task.topic, (perTopic.get(task.topic) ?? 0) + 1);
  const slots = [...planSlots('math', 'open', perTopic, sets.flat(), random), ...planSlots('math', 'mc', perTopic, sets.flat(), random)];

  const deck = difficultyDeck(MOCK_MIX.math, random);
  const used = new Set<string>();
  for (const task of sets.flat()) {
    deck.deal([task.difficulty]);
    used.add(keyOf(task));
  }
  const filled = fillSlots('math', slots, deck, used, random);

  /** The tasks of one type in random order, with a set's tasks next to each other in their own order. */
  const tasks = (type: TaskType) => {
    const single = shuffle(filled.filter((t) => t.type === type), random);
    for (const set of sets.filter((tasks) => tasks[0]?.type === type)) single.splice(Math.floor(random() * (single.length + 1)), 0, ...set);
    return single;
  };
  return [...tasks('open'), ...tasks('mc')].map((t) => toItem(t, random));
}

/**
 * The texts of the real test have 260–300 words each. Most of ours are shorter (a timetable or a
 * poem has well under 100), so a mock test takes at least MOCK_LONG_TEXTS texts of LONG_TEXT_WORDS
 * words or more, and its three texts have at least MOCK_TEXT_WORDS words together.
 */
export const MOCK_TEXT_WORDS = 600;
export const LONG_TEXT_WORDS = 200;
export const MOCK_LONG_TEXTS = 2;

/** Words a student reads in a text: paragraphs, table and small print. */
export function textWords(text: ReadingText): number {
  const cells = text.table ? [text.table.header, ...text.table.rows].flat() : [];
  return [...text.body, ...cells, ...(text.notes ?? [])].join(' ').split(/\s+/).filter(Boolean).length;
}

/** A classic from an old edition: its language is harder to read than a text of today. */
const isClassic = (text: ReadingText) => text.source.kind !== 'own';

/**
 * Three texts like in the real test, in random order: at least one umelecký and one vecný or
 * nesúvislý; two long ones first (LONG_TEXT_WORDS), then a third that brings the three to
 * MOCK_TEXT_WORDS – so a short text still comes up, next to two longer ones; at most one classic,
 * because the real test has none and two would make the reading much harder.
 */
function pickTexts(random: Random): ReadingText[] {
  const length = (texts: ReadingText[]) => texts.reduce((sum, t) => sum + textWords(t), 0);
  const genres = (texts: ReadingText[]) => texts.some((t) => t.genre === 'umelecky') && texts.some((t) => t.genre !== 'umelecky');
  const oneClassic = (texts: ReadingText[]) => texts.filter(isClassic).length <= 1;

  const long = shuffle(READING_TEXTS.filter((t) => textWords(t) >= LONG_TEXT_WORDS), random);
  const chosen: ReadingText[] = [];
  for (const text of long) {
    if (chosen.length < Math.min(MOCK_LONG_TEXTS, SJL_MOCK_TEXTS_NEEDED) && oneClassic([...chosen, text])) chosen.push(text);
  }
  // The rest: texts that keep the test in shape, the ones that also make it long enough first.
  while (chosen.length < SJL_MOCK_TEXTS_NEEDED) {
    const last = chosen.length === SJL_MOCK_TEXTS_NEEDED - 1;
    const free = shuffle(READING_TEXTS.filter((t) => !chosen.includes(t)), random);
    const fits = free.filter((t) => oneClassic([...chosen, t]) && (!last || genres([...chosen, t])));
    const pool = fits.length ? fits : free;
    const enough = pool.filter((t) => !last || length([...chosen, t]) >= MOCK_TEXT_WORDS);
    // No text makes it long enough (only with very few texts): the longest one that fits.
    chosen.push(enough.length ? enough[0] : pool.reduce((a, b) => (textWords(b) > textWords(a) ? b : a)));
  }
  return shuffle(chosen, random);
}

/** How much more likely a medium or hard task of a text is taken into a mock test than an easy one. */
const TEXT_TASK_WEIGHT: Record<Difficulty, number> = { 1: 1, 2: 5, 3: 10 };
/**
 * … and a task about what the text says (reading comprehension, a chart or a table) than a
 * language or literature task of the text: a third of the real test is reading, and only the
 * texts' own tasks can ask about it – language tasks are also generated.
 */
const READING_TASK_WEIGHT = 5;
const isReadingTask = (task: Task) => task.area === 'citanie' || task.topic === 'nesuvisle-texty';

/**
 * The tasks of one reading text that go into a mock test (MOCK_TEXT_TASKS of its seven), in the
 * text's own order. The harder tasks and the tasks about the text itself are much more likely to
 * be taken, but not always the same four: an easy „find it in the text“ task appears now and then,
 * as it does in the real test.
 */
function mockTextTasks(textId: string, random: Random): Task[] {
  const all = textDrill(textId, random).map((item) => item.task);
  const weight = (t: Task) => TEXT_TASK_WEIGHT[t.difficulty] * (isReadingTask(t) ? READING_TASK_WEIGHT : 1);
  const pick = (type: TaskType, count: number) => {
    const left = all.filter((t) => t.type === type);
    const taken: Task[] = [];
    while (taken.length < count && left.length) taken.push(...left.splice(left.indexOf(pickWeighted(left, weight, random)), 1));
    return taken;
  };
  const chosen = new Set([...pick('mc', MOCK_TEXT_TASKS[1]), ...pick('open', MOCK_TEXT_TASKS[0])]);
  return all.filter((t) => chosen.has(t));
}

/**
 * SJL mock test in the shape of the real one: three reading texts, each with a block of seven tasks
 * (5 MC, then 2 open), and nine free tasks (5 MC + 4 open) in random order – 20 MC + 10 open.
 *
 * A block has four tasks about its text (3 MC + 1 open of the text's seven, see mockTextTasks) and
 * three language tasks (2 MC + 1 open). The language tasks and the free tasks are generated – areas
 * as in MOCK_AREAS, a generator at most once, difficulties dealt from the MOCK_MIX deck after the
 * text tasks have taken their cards.
 */
export function sjlMockTest(random: Random = Math.random): SessionItem[] {
  const texts = pickTexts(random);
  // The tasks about the texts, drawn again (a few times) while they alone would use up the easy cards.
  const easyOf = (tasks: Task[][]) => tasks.flat().filter((t) => t.difficulty === 1).length;
  let about = texts.map((text) => mockTextTasks(text.id, random));
  for (let tries = 0; tries < 8 && easyOf(about) >= MOCK_MIX.sjl[0]; tries++) {
    const again = texts.map((text) => mockTextTasks(text.id, random));
    if (easyOf(again) < easyOf(about)) about = again;
  }

  const deck = difficultyDeck(MOCK_MIX.sjl, random);
  const used = new Set<string>();
  const perTopic = new Map<string, number>();
  const covered = new Set<string>();
  for (const task of about.flat()) {
    deck.deal([task.difficulty]);
    used.add(keyOf(task));
    // A text's own language task (a synonym from the text) stands for that topic's task in the test.
    if (LANGUAGE_AREAS.includes(task.area)) covered.add(task.topic);
  }
  const slots = [...planSlots('sjl', 'open', perTopic, [], random, covered), ...planSlots('sjl', 'mc', perTopic, [], random, covered)];
  const generated = fillSlots('sjl', slots, deck, used, random);

  // Language tasks for the blocks; what is left (with sloh and literatúra) are the free tasks.
  const language = shuffle(generated.filter((t) => LANGUAGE_AREAS.includes(t.area)), random);
  const take = (type: TaskType, count: number) => {
    const tasks = language.filter((t) => t.type === type).slice(0, count);
    for (const t of tasks) language.splice(language.indexOf(t), 1);
    return tasks;
  };
  const blocks = about.map((tasks) => {
    const [open, mc] = [take('open', BLOCK_LANGUAGE_TASKS[0]), take('mc', BLOCK_LANGUAGE_TASKS[1])];
    return [...tasks.filter((t) => t.type === 'mc'), ...mc, ...tasks.filter((t) => t.type === 'open'), ...open];
  });
  const inBlocks = new Set(blocks.flat());
  const free = shuffle(generated.filter((t) => !inBlocks.has(t)), random);
  return [...blocks.flat(), ...free].map((t) => toItem(t, random));
}

export function mockTest(subject: Subject, random: Random = Math.random): SessionItem[] {
  return subject === 'math' ? mathMockTest(random) : sjlMockTest(random);
}
