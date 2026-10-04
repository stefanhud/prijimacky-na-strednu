import { findText } from '../src/content';
import { findTopic, areasOf } from '../src/content/topics';
import type { Task, TextChart, TextTable } from '../src/content/types';

export const LETTERS = ['A', 'B', 'C', 'D'];
export const DIFFICULTY = { 1: 'ľahká', 2: 'stredná', 3: 'ťažká' } as const;
export const TYPE = { open: 'otvorená', mc: 'uzavretá' } as const;

export function topicLabel(task: Task): string {
  const area = areasOf(task.subject).find((a) => a.id === task.area)?.title ?? task.area;
  const topic = findTopic(task.subject, task.topic)?.title ?? task.topic;
  return `${area} – ${topic}`;
}

/** A table or chart shown with a task or a reading text, as Markdown. */
export function dataMarkdown(data: { table?: TextTable; chart?: TextChart }): string[] {
  const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
  const out: string[] = [];
  if (data.table) out.push(row(data.table.header), row(data.table.header.map(() => '---')), ...data.table.rows.map(row), '');
  if (data.chart) {
    out.push(`**Graf: ${data.chart.title}**`, '', '| | počet |', '| --- | --- |', ...data.chart.bars.map((b) => `| ${b.label} | ${b.value} |`), '');
  }
  return out;
}

/** The same data as plain text (for the CSV). */
export function dataText(data: { table?: TextTable; chart?: TextChart }): string {
  if (data.table) return [data.table.header, ...data.table.rows].map((r) => r.join(' | ')).join('\n');
  if (data.chart) return [data.chart.title, ...data.chart.bars.map((b) => `${b.label}: ${b.value}`)].join('\n');
  return '';
}

/** One task as a Markdown block for the review sheet. */
export function taskMarkdown(task: Task, heading = `#### ${task.id}`): string {
  const lines = [
    heading,
    '',
    `${TYPE[task.type]} · ${topicLabel(task)} · náročnosť: ${DIFFICULTY[task.difficulty]} · stav: ${task.reviewStatus}` +
      (task.textId ? ` · ukážka: ${findText(task.textId)?.title ?? task.textId}` : ''),
    '',
    ...dataMarkdown(task),
    task.prompt.replace(/\n/g, '  \n'),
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
