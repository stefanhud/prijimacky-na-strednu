import { findText } from '../src/content';
import { findTopic, areasOf } from '../src/content/topics';
import { fmtNum } from '../src/content/format';
import type { Figure, GridFigure, NumberLine, Stimulus, Task, TextChart, TextTable } from '../src/content/types';

export const LETTERS = ['A', 'B', 'C', 'D'];
export const DIFFICULTY = { 1: 'ľahká', 2: 'stredná', 3: 'ťažká' } as const;
export const TYPE = { open: 'otvorená', mc: 'uzavretá' } as const;

export function topicLabel(task: Task): string {
  const area = areasOf(task.subject).find((a) => a.id === task.area)?.title ?? task.area;
  const topic = findTopic(task.subject, task.topic)?.title ?? task.topic;
  return `${area} – ${topic}`;
}

/**
 * A grid figure as text: █ drawn cell, ░ cell added in the solution, · empty; │ / ─ the axis o,
 * S the centre (shown in the cell whose top-left corner it is).
 */
export function gridLines(grid: GridFigure): string[] {
  if (grid.polygon) {
    const points = grid.polygon.map(([x, y]) => `[${x}; ${y}]`).join(', ');
    return [`Sieť ${grid.cols} × ${grid.rows} štvorčekov, mnohouholník s vrcholmi ${points} (bod [x; y]: x čiar zľava, y čiar zhora)`];
  }
  const at = (cells: [number, number][] | undefined, x: number, y: number) => cells?.some(([a, b]) => a === x && b === y);
  const text = (x: number, y: number) => grid.labels?.find(({ cell }) => cell[0] === x && cell[1] === y)?.text;
  const lines: string[] = [];
  for (let y = 0; y < grid.rows; y++) {
    if (grid.axis?.dir === 'h' && grid.axis.at === y) lines.push('─'.repeat(grid.cols * 2 - 1) + ' o');
    let line = '';
    for (let x = 0; x < grid.cols; x++) {
      if (grid.axis?.dir === 'v' && grid.axis.at === x) line += '│ ';
      const centre = grid.center && grid.center[0] === x && grid.center[1] === y;
      line += (text(x, y) ?? (at(grid.cells, x, y) ? '█' : at(grid.solution, x, y) ? '░' : centre ? 'S' : '·')) + ' ';
    }
    lines.push(line.trimEnd());
  }
  if (grid.points?.length) {
    lines.push(`body (x čiar zľava, y čiar zhora): ${grid.points.map(({ at: [x, y], label }) => `${label} [${x}; ${y}]`).join(', ')}`);
  }
  return lines;
}

/** A number line in words, with the true values of its points (the student sees them only as marks). */
export function numberLineText(line: NumberLine): string {
  const points = line.points.map((p) => `${p.label} = ${fmtNum(p.at)}`).join(', ');
  return `od ${fmtNum(line.min)} po ${fmtNum(line.max)}, dieliky po ${fmtNum(line.step)}, čísla pod dielikmi ${line.labels.map((x) => fmtNum(x)).join('; ')}; vyznačené body: ${points}`;
}

/** A table or chart shown with a task or a reading text, as Markdown. */
export function dataMarkdown(data: { table?: TextTable; chart?: TextChart; grid?: GridFigure; numberLine?: NumberLine; figure?: Figure }): string[] {
  const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
  const out: string[] = [];
  if (data.table) out.push(row(data.table.header), row(data.table.header.map(() => '---')), ...data.table.rows.map(row), '');
  if (data.chart) {
    out.push(`**Graf: ${data.chart.title}**`, '', '| | počet |', '| --- | --- |', ...data.chart.bars.map((b) => `| ${b.label} | ${b.value} |`), '');
  }
  if (data.numberLine) out.push(`**Číselná os:** ${numberLineText(data.numberLine)}`, '');
  // A drawn figure in words: what it shows and every number written in it.
  if (data.figure) out.push(`**Obrázok:** ${data.figure.description}`, '');
  if (data.grid?.polygon) {
    out.push('**Obrázok:**', '', ...gridLines(data.grid), '');
  } else if (data.grid) {
    const legend = data.grid.labels?.length
      ? '(█ štvorček siete, písmeno alebo číslo = čo je v štvorčeku napísané, · prázdne)'
      : '(█ vyfarbené, ░ doplnené v riešení, │ ─ os o, S stred súmernosti – je v ľavom hornom rohu svojho políčka)';
    out.push(`**Obrázok** ${legend}:`, '', '```', ...gridLines(data.grid), '```', '');
  }
  return out;
}

/** The same data as plain text (for the CSV). */
export function dataText(data: { table?: TextTable; chart?: TextChart; grid?: GridFigure; numberLine?: NumberLine; figure?: Figure }): string {
  if (data.numberLine) return numberLineText(data.numberLine);
  if (data.figure) return `Obrázok: ${data.figure.description}`;
  if (data.grid) return gridLines(data.grid).join('\n');
  if (data.table) return [data.table.header, ...data.table.rows].map((r) => r.join(' | ')).join('\n');
  if (data.chart) return [data.chart.title, ...data.chart.bars.map((b) => `${b.label}: ${b.value}`)].join('\n');
  return '';
}

/** The „zadanie“ of a math set as Markdown: its title, text and table, chart or figure. */
export function stimulusMarkdown(stimulus: Stimulus): string[] {
  return [`**Zadanie ${stimulus.title}**`, '', ...stimulus.body.flatMap((p) => [p, '']), ...dataMarkdown(stimulus)];
}

/** The same as plain text (for the CSV). */
export function stimulusText(stimulus: Stimulus): string {
  return [`Zadanie ${stimulus.title}`, ...stimulus.body, dataText(stimulus)].filter(Boolean).join('\n');
}

/**
 * One task as a Markdown block for the review sheet. A task of a math set comes with its „zadanie“,
 * unless the sheet has already printed it above the set's tasks (`withStimulus: false`).
 */
export function taskMarkdown(task: Task, heading = `#### ${task.id}`, withStimulus = true): string {
  const lines = [
    heading,
    '',
    `${TYPE[task.type]} · ${topicLabel(task)} · náročnosť: ${DIFFICULTY[task.difficulty]} · stav: ${task.reviewStatus}` +
      (task.textId ? ` · ukážka: ${findText(task.textId)?.title ?? task.textId}` : ''),
    '',
    ...(task.stimulus && withStimulus ? stimulusMarkdown(task.stimulus) : []),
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
