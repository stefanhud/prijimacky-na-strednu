import { MATH_LOGIC } from './math/logic';
import { MATH_SAMPLES } from './math/samples';
import { MATH_SETS, SET_TEMPLATES } from './math/sets';
import { generateTask, parseTaskId, type MathTemplate } from './math/template';
import { MATH_TEMPLATES } from './math/templates';
import { SJL_GENERATORS } from './sjl/generators';
import { READING_TEXTS } from './sjl/texts';
import { SJL_TASKS } from './sjl/tasks';
import { topicsOf, type Topic } from './topics';
import type { ReadingText, Subject, Task } from './types';

export { MATH_LOGIC, MATH_SAMPLES, MATH_SETS, MATH_TEMPLATES, READING_TEXTS, SET_TEMPLATES, SJL_GENERATORS, SJL_TASKS };

/** All generators; topic ids are unique across subjects. */
const ALL_GENERATORS: MathTemplate[] = [...MATH_TEMPLATES, ...SJL_GENERATORS];

/** Hand-written tasks (math samples and logic tasks, SJL tasks). */
export function staticTasks(subject: Subject): Task[] {
  return subject === 'math' ? [...MATH_SAMPLES, ...MATH_LOGIC] : SJL_TASKS;
}

export function templatesForTopic(topicId: string): MathTemplate[] {
  return ALL_GENERATORS.filter((t) => t.topic === topicId);
}

/**
 * A generator by its id – also the generators of set tasks („zadanie-cyklotrasa-2“), which belong to
 * no topic drill (`templatesForTopic` leaves them out) but must be found again from a task's id.
 */
export function findTemplate(id: string): MathTemplate | undefined {
  return ALL_GENERATORS.find((t) => t.id === id) ?? SET_TEMPLATES.find((t) => t.id === id);
}

export function findText(id: string): ReadingText | undefined {
  return READING_TEXTS.find((t) => t.id === id);
}

/** Any task by id, including generated ones ("zlava-zdrazenie:mc:12345" is rebuilt from its seed). */
let staticIds: Set<string> | null = null;

/** Whether a task id still exists – a content update can rename or remove tasks and templates. */
export function taskExists(id: string): boolean {
  staticIds ??= new Set([...staticTasks('math'), ...SJL_TASKS].map((t) => t.id));
  if (staticIds.has(id)) return true;
  const parsed = parseTaskId(id);
  return !!parsed && !!findTemplate(parsed.templateId);
}

export function findTask(id: string): Task | undefined {
  const fixed = [...staticTasks('math'), ...SJL_TASKS].find((t) => t.id === id);
  if (fixed) return fixed;
  const parsed = parseTaskId(id);
  const template = parsed && findTemplate(parsed.templateId);
  return parsed && template ? generateTask(template, parsed.type, parsed.seed) : undefined;
}

export interface TopicContent {
  topic: Topic;
  staticCount: number;
  generated: boolean;
}

/** Topics that have at least one task, in the order of the content plan. */
export function topicsWithContent(subject: Subject): TopicContent[] {
  const fixed = staticTasks(subject);
  return topicsOf(subject)
    .map((topic) => ({
      topic,
      staticCount: fixed.filter((t) => t.topic === topic.id).length,
      generated: templatesForTopic(topic.id).length > 0,
    }))
    .filter((c) => c.staticCount > 0 || c.generated);
}

/**
 * The SJL mock test needs 3 reading texts (3 × 7 tasks: 15 MC + 6 open) and 9 standalone tasks
 * (5 MC + 4 open), which adds up to the official 20 MC + 10 open – see the content plan.
 */
export const SJL_MOCK_TEXTS_NEEDED = 3;
export const SJL_STANDALONE_MIX = { mc: 5, open: 4 } as const;

export function mockTestAvailable(subject: Subject): boolean {
  if (subject === 'math') return true;
  const standalone = SJL_TASKS.filter((t) => !t.textId);
  return (
    READING_TEXTS.length >= SJL_MOCK_TEXTS_NEEDED &&
    standalone.filter((t) => t.type === 'mc').length >= SJL_STANDALONE_MIX.mc &&
    standalone.filter((t) => t.type === 'open').length >= SJL_STANDALONE_MIX.open
  );
}
