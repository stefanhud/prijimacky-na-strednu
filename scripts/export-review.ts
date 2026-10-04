/**
 * Exports all content into review/ for the teacher reviewers:
 *   review/matematika.md   – sample tasks, every template with its wording variants and example tasks
 *   review/slovencina.md   – reading texts and their tasks
 *   review/tvary-slov.md   – the word-form tables used by the generators
 *   review/ulohy.csv       – every task in one sheet (opens in Excel / Google Sheets)
 *
 * Run: npm run export:review
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { MATH_SAMPLES, MATH_TEMPLATES, READING_TEXTS, SJL_TASKS } from '../src/content';
import { BAG_ITEMS, NOUNS, DIGIT_COUNT_WORDS } from '../src/content/forms';
import { generateTask } from '../src/content/math/template';
import { SUBJECT_TITLES } from '../src/content/topics';
import type { Task, TaskType } from '../src/content/types';
import { DIFFICULTY, LETTERS, TYPE, taskMarkdown, topicLabel } from './format-task';

const OUT = join(__dirname, '..', 'review');
/** Fixed seeds, so the examples stay the same between exports. */
const EXAMPLE_SEEDS: [TaskType, number][] = [
  ['open', 101],
  ['open', 202],
  ['open', 303],
  ['mc', 404],
  ['mc', 505],
  ['mc', 606],
];

const today = new Date().toLocaleDateString('sk-SK');
const checklistNote =
  'Pri každej úlohe použite kontrolný zoznam z obsahového plánu. Pripomienky píšte s kódom úlohy (napr. `m-ukazka-3` alebo `rovnica:mc:404`) – ten istý kód vidíte aj v aplikácii pod každou úlohou.';

function mathMarkdown(): string {
  const out = [
    `# Matematika – úlohy na kontrolu`,
    '',
    `_Vygenerované ${today}. Neoficiálna cvičná aplikácia, nie je spojená s NIVaM._`,
    '',
    checklistNote,
    '',
    'Poradie možností A–D je tu poradie, v akom sú zapísané v dátach. V aplikácii sa možnosti pri každom zobrazení náhodne premiešajú.',
    '',
    '## Ukážkové úlohy',
    '',
    ...MATH_SAMPLES.map((t, i) => taskMarkdown(t, `### Úloha ${i + 1} · \`${t.id}\``)),
    '## Šablóny generátora',
    '',
    'Pri šablónach kontrolujte hlavne **znenia situácií** (každá úloha zo šablóny použije jedno z nich) a **príklady úloh** pod nimi. Správnu odpoveď vždy počíta kód; testy ju pri každej úlohe nezávisle prepočítajú zo zadania.',
    '',
  ];
  for (const template of MATH_TEMPLATES) {
    out.push(
      `### ${template.title} · \`${template.id}\``,
      '',
      `- **Parametre:** ${template.params}`,
      `- **Obmedzenia:** ${template.constraints}`,
      `- **Nesprávne možnosti z typických chýb:** ${template.mistakes}`,
      '',
      '**Znenia situácií** (v {zátvorkách} sú miesta pre čísla):',
      '',
      ...template.variants.map(
        (v) => `${template.variants.indexOf(v) + 1}. ${v.text}${v.types ? ` _(len ${v.types.map((t) => TYPE[t]).join(', ')})_` : ''}`,
      ),
      '',
      '**Príklady úloh:**',
      '',
      ...EXAMPLE_SEEDS.map(([type, seed]) => {
        const task = generateTask(template, type, seed);
        return taskMarkdown(task, `#### \`${task.id}\``);
      }),
    );
  }
  return out.join('\n');
}

function sjlMarkdown(): string {
  const out = [
    '# Slovenský jazyk a literatúra – ukážky a úlohy na kontrolu',
    '',
    `_Vygenerované ${today}. Neoficiálna cvičná aplikácia, nie je spojená s NIVaM._`,
    '',
    checklistNote,
    '',
  ];
  for (const text of READING_TEXTS) {
    const source =
      text.source.kind === 'own'
        ? 'vlastný text'
        : `${text.source.author} (zomrel ${text.source.yearOfDeath}), ${text.source.work}, ${text.source.edition}`;
    out.push(`## Ukážka: ${text.title} · \`${text.id}\``, '', `_Zdroj: ${source}_`, '');
    if (text.factSources) out.push(`_Fakty overené v zdrojoch: ${text.factSources.join(', ')}_`, '');
    // Hard line breaks keep the verses of a poem on separate lines.
    out.push(...text.body.map((p) => `> ${p.split('\n').join('  \n> ')}\n>`), '');
    if (text.table) {
      const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
      out.push(row(text.table.header), row(text.table.header.map(() => '---')), ...text.table.rows.map(row), '');
    }
    if (text.chart) {
      out.push(`**Graf: ${text.chart.title}**`, '', '| | počet |', '| --- | --- |', ...text.chart.bars.map((b) => `| ${b.label} | ${b.value} |`), '');
    }
    if (text.notes) out.push(...text.notes.map((n) => `_* ${n}_  `), '');
    text.taskIds.forEach((id, i) => {
      const task = SJL_TASKS.find((t) => t.id === id);
      if (task) out.push(taskMarkdown(task, `### Úloha ${i + 1} · \`${task.id}\``));
    });
  }
  const standalone = SJL_TASKS.filter((t) => !t.textId);
  if (standalone.length) {
    out.push('## Voľné úlohy', '', ...standalone.map((t) => taskMarkdown(t, `### \`${t.id}\``)));
  }
  return out.join('\n');
}

function formsMarkdown(): string {
  const row = (forms: { one: string; few: string; many: string }) => `| ${forms.one} | ${forms.few} | ${forms.many} |`;
  const out = [
    '# Tvary slov pre generátor',
    '',
    'Kód nikdy netvorí tvary slov podľa pravidiel – berie ich len z týchto tabuliek. Stĺpec vyberá podľa čísla pred slovom: **1** · **2 – 4** · **0 a 5 a viac**. Prosím, skontrolujte každý tvar.',
    '',
    '## Podstatné mená po čísle',
    '',
    '| kľúč | 1 | 2 – 4 | 5 a viac |',
    '|---|---|---|---|',
    ...Object.entries(NOUNS).map(([key, forms]) => `| ${key} ${row(forms)}`),
    '',
    '## Predmety vo vrecku (akuzatív: „vložila do vrecka …“, „vytiahne …“)',
    '',
  ];
  for (const [key, set] of Object.entries(BAG_ITEMS)) {
    out.push(`### ${key}`, '', '| 1 | 2 – 4 | 5 a viac |', '|---|---|---|', ...Object.values(set.kinds).map(row), '');
  }
  out.push(
    '## Počet cifier',
    '',
    '| cifry | čísla (nominatív) | čísel (genitív) | kód |',
    '|---|---|---|---|',
    ...Object.entries(DIGIT_COUNT_WORDS).map(([n, w]) => `| ${n} | ${w.nomPl} | ${w.genPl} | ${w.codeAdj} |`),
    '',
  );
  return out.join('\n');
}

function csv(tasks: Task[]): string {
  const header = ['kód', 'predmet', 'téma', 'typ', 'náročnosť', 'ukážka', 'zadanie', 'možnosti', 'správna odpoveď', 'uznať aj', 'vysvetlenie', 'typická chyba', 'stav'];
  const rows = tasks.map((t) => [
    t.id,
    SUBJECT_TITLES[t.subject],
    topicLabel(t),
    TYPE[t.type],
    DIFFICULTY[t.difficulty],
    t.textId ?? '',
    t.prompt,
    t.type === 'mc' ? t.options.map((o, i) => `${LETTERS[i]}) ${o}`).join('\n') : '',
    t.correct,
    t.type === 'open' ? (t.acceptedAnswers ?? []).join(', ') : '',
    t.explanation,
    t.commonMistake ?? '',
    t.reviewStatus,
  ]);
  const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;
  // Semicolons and a BOM, so Excel with Slovak settings opens it correctly.
  return '﻿' + [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n';
}

mkdirSync(OUT, { recursive: true });
const generated = MATH_TEMPLATES.flatMap((t) => EXAMPLE_SEEDS.map(([type, seed]) => generateTask(t, type, seed)));
writeFileSync(join(OUT, 'matematika.md'), mathMarkdown());
writeFileSync(join(OUT, 'slovencina.md'), sjlMarkdown());
writeFileSync(join(OUT, 'tvary-slov.md'), formsMarkdown());
writeFileSync(join(OUT, 'ulohy.csv'), csv([...MATH_SAMPLES, ...generated, ...SJL_TASKS]));
console.log(`Hotovo: ${OUT}/ (matematika.md, slovencina.md, tvary-slov.md, ulohy.csv)`);
