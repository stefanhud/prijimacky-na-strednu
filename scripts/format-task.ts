import { findText } from '../src/content';
import { findTopic, areasOf } from '../src/content/topics';
import type { Task } from '../src/content/types';

export const LETTERS = ['A', 'B', 'C', 'D'];
export const DIFFICULTY = { 1: 'ľahká', 2: 'stredná', 3: 'ťažká' } as const;
export const TYPE = { open: 'otvorená', mc: 'uzavretá' } as const;

export function topicLabel(task: Task): string {
  const area = areasOf(task.subject).find((a) => a.id === task.area)?.title ?? task.area;
  const topic = findTopic(task.subject, task.topic)?.title ?? task.topic;
  return `${area} – ${topic}`;
}

/** One task as a Markdown block for the review sheet. */
export function taskMarkdown(task: Task, heading = `#### ${task.id}`): string {
  const lines = [
    heading,
    '',
    `${TYPE[task.type]} · ${topicLabel(task)} · náročnosť: ${DIFFICULTY[task.difficulty]} · stav: ${task.reviewStatus}` +
      (task.textId ? ` · ukážka: ${findText(task.textId)?.title ?? task.textId}` : ''),
    '',
    task.prompt,
    '',
  ];
  if (task.type === 'mc') {
    lines.push(task.options.map((o, i) => `${LETTERS[i]}) ${o}`).join(' · '), '');
    lines.push(`**Správna odpoveď:** ${LETTERS[task.options.indexOf(task.correct)]}) ${task.correct}  `);
  } else {
    lines.push(`**Správna odpoveď:** ${task.correct}  `);
    if (task.acceptedAnswers?.length) lines.push(`**Uznať aj:** ${task.acceptedAnswers.join(', ')}  `);
  }
  lines.push(`**Vysvetlenie:** ${task.explanation}  `);
  if (task.commonMistake) lines.push(`**Typická chyba:** ${task.commonMistake}`);
  lines.push('');
  return lines.join('\n');
}
