/**
 * Exports all content into review/ for the teacher reviewers:
 *   review/matematika.md   – sample tasks, logic tasks, every template with its wording variants and example tasks
 *   review/slovencina.md   – reading texts and their tasks
 *   review/tvary-slov.md   – the word-form tables used by the generators
 *   review/zoznamy-slov.md – the word lists and sentences behind the SJL generators
 *   review/prehlad.md      – the reference sheets (vzorce, teória literatúry a jazyka)
 *   review/ulohy.csv       – every task in one sheet (opens in Excel / Google Sheets)
 *
 * Run: npm run export:review
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { MATH_LOGIC, MATH_SAMPLES, MATH_SETS, MATH_TEMPLATES, READING_TEXTS, SET_TEMPLATES, SJL_GENERATORS, SJL_TASKS } from '../src/content';
import { templatesOfSet } from '../src/content/math/sets';
import * as LISTS from '../src/content/sjl/word-lists';
import * as LIT from '../src/content/sjl/literature-lists';
import * as FORMS from '../src/content/sjl/forms-lists';
import * as GRAM from '../src/content/sjl/grammar-lists';
import * as SNIP from '../src/content/sjl/snippet-lists';
import { MATH_REFERENCE } from '../src/content/reference/math';
import { SJL_REFERENCE } from '../src/content/reference/sjl';
import type { RefSection } from '../src/content/reference/types';
import { BAG_ITEMS, DIGIT_COUNT_WORDS, MONTHS, NOUNS, QUADRANTS, QUADRANTS_IN, SPORTS, WEEKDAYS } from '../src/content/forms';
import { generateTask } from '../src/content/math/template';
import { SUBJECT_TITLES } from '../src/content/topics';
import type { Task, TaskType } from '../src/content/types';
import { dataMarkdown, dataText, DIFFICULTY, LETTERS, stimulusMarkdown, stimulusText, TYPE, taskMarkdown, topicLabel } from './format-task';

const OUT = join(__dirname, '..', 'review');
const MOOD_NAMES = { ozn: 'oznamovací', rozk: 'rozkazovací', podm: 'podmieňovací' } as const;
const TENSE_NAMES = { pritomny: 'prítomný', minuly: 'minulý', buduci: 'budúci' } as const;
/** Fixed seeds, so the examples stay the same between exports. */
const EXAMPLE_SEEDS: [TaskType, number][] = [
  ['open', 101],
  ['open', 202],
  ['open', 303],
  ['mc', 404],
  ['mc', 505],
  ['mc', 606],
];

/** Seeds of the two examples printed for every math set. */
const SET_EXAMPLE_SEEDS = [101, 404];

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
    '## Výroky a logické úlohy',
    '',
    'Ručne písané úlohy (správne odpovede hádaniek testy overujú vyskúšaním všetkých možností). V cvičnom teste je vždy jedna otvorená a jedna uzavretá z nich.',
    '',
    ...MATH_LOGIC.map((t) => taskMarkdown(t, `### \`${t.id}\``)),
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
  out.push(
    '## Zadania s viacerými úlohami',
    '',
    'Jedno zadanie (krátky text s tabuľkou, diagramom alebo obrázkom v sieti) a k nemu tri úlohy, ako v skutočnom teste. Zadanie aj všetky jeho úlohy vznikajú z jedného náhodného čísla, takže sedia spolu; v cvičnom teste sú dve zadania (jedno s tromi a jedno s dvoma úlohami). Pri každom zadaní sú dva príklady.',
    '',
  );
  for (const set of MATH_SETS) {
    out.push(
      `### Zadanie ${set.title} · \`${set.id}\``,
      '',
      `- **Čo ukazuje:** ${set.about}`,
      `- **Úlohy:** ${set.tasks.map((t, i) => `${i + 1}. ${t.title}`).join('; ')}`,
      `- **Parametre:** ${set.params}`,
      `- **Obmedzenia:** ${set.constraints}`,
      `- **Nesprávne možnosti z typických chýb:** ${set.mistakes}`,
      '',
    );
    for (const [k, seed] of SET_EXAMPLE_SEEDS.entries()) {
      // Open and MC tasks alternate, the other way round in the second example.
      const tasks = templatesOfSet(set.id).map((t, i) => generateTask(t, (i + k) % 2 === 0 ? 'open' : 'mc', seed));
      out.push(`**Príklad ${k + 1}**`, '', ...stimulusMarkdown(tasks[0].stimulus!), ...tasks.map((task) => taskMarkdown(task, `#### \`${task.id}\``, false)));
    }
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
        : `${text.source.author} (rok úmrtia ${text.source.yearOfDeath}), ${text.source.work}. Vydanie: ${text.source.edition}`;
    out.push(`## Ukážka: ${text.title} · \`${text.id}\``, '', `_Zdroj: ${source}_`, '');
    if (text.factSources) out.push(`_Fakty overené v zdrojoch: ${text.factSources.join(', ')}_`, '');
    // Hard line breaks keep the verses of a poem on separate lines.
    out.push(...text.body.map((p) => `> ${p.split('\n').join('  \n> ')}\n>`), '');
    out.push(...dataMarkdown(text));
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
  out.push(
    '## Generátory zo zoznamov slov',
    '',
    'Tieto úlohy vznikajú zo zoznamov v súbore zoznamy-slov.md – skontrolujte hlavne tie zoznamy. Kód nevytvára žiadne slovné tvary; mení len i ↔ y na vyznačenom mieste, veľké a malé písmeno v názve, alebo vynechá čiarku zo zoznamu či pridá čiarku na miesto označené ako chybné.',
    '',
  );
  for (const g of SJL_GENERATORS) {
    out.push(
      `### ${g.title} · \`${g.id}\``,
      '',
      `- **Z čoho:** ${g.params}`,
      `- **Obmedzenia:** ${g.constraints}`,
      `- **Nesprávne možnosti:** ${g.mistakes}`,
      '',
      '**Znenia zadaní:**',
      '',
      ...g.variants.map((v, i) => `${i + 1}. ${v.text}${v.types ? ` _(len ${v.types.map((t) => TYPE[t]).join(', ')})_` : ''}`),
      '',
      '**Príklady úloh:**',
      '',
      ...EXAMPLE_SEEDS.map(([type, seed]) => {
        const task = generateTask(g, type, seed);
        return taskMarkdown(task, `#### \`${task.id}\``);
      }),
    );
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
    '## Mesiace (popis v grafe · „O koľko kníh viac si požičali … ako …?“)',
    '',
    '| nominatív | s predložkou |',
    '|---|---|',
    ...MONTHS.map((m) => `| ${m.nom} | ${m.in} |`),
    '',
    '## Dni v týždni (riadok tabuľky · „O koľko stupňov bolo ráno … teplejšie?“)',
    '',
    '| nominatív | s predložkou |',
    '|---|---|',
    ...WEEKDAYS.map((d) => `| ${d.nom} | ${d.in} |`),
    '',
    '## Športy v ankete (riadok tabuľky · „Koľko percent žiakov si vybralo …?“)',
    '',
    '| nominatív | akuzatív |',
    '|---|---|',
    ...SPORTS.map((s) => `| ${s.nom} | ${s.acc} |`),
    '',
    '## Kvadranty (možnosť odpovede · vysvetlenie „Bod leží …“)',
    '',
    '| nominatív | s predložkou |',
    '|---|---|',
    ...QUADRANTS.map((q, i) => `| ${q} | ${QUADRANTS_IN[i]} |`),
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
    [t.stimulus ? stimulusText(t.stimulus) : '', dataText(t), t.prompt].filter(Boolean).join('\n\n'),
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
const generated = [
  ...MATH_TEMPLATES.flatMap((t) => EXAMPLE_SEEDS.map(([type, seed]) => generateTask(t, type, seed))),
  ...SET_TEMPLATES.flatMap((t) => SET_EXAMPLE_SEEDS.map((seed, k) => generateTask(t, k === 0 ? 'open' : 'mc', seed))),
  ...SJL_GENERATORS.flatMap((t) => EXAMPLE_SEEDS.map(([type, seed]) => generateTask(t, type, seed))),
];
writeFileSync(join(OUT, 'matematika.md'), mathMarkdown());
writeFileSync(join(OUT, 'slovencina.md'), sjlMarkdown());
writeFileSync(join(OUT, 'tvary-slov.md'), formsMarkdown());
writeFileSync(join(OUT, 'zoznamy-slov.md'), wordListsMarkdown());
writeFileSync(join(OUT, 'prehlad.md'), referenceMarkdown());
writeFileSync(join(OUT, 'ulohy.csv'), csv([...MATH_SAMPLES, ...MATH_LOGIC, ...generated, ...SJL_TASKS]));
console.log(`Hotovo: ${OUT}/ (matematika.md, slovencina.md, tvary-slov.md, zoznamy-slov.md, prehlad.md, ulohy.csv)`);

function wordListsMarkdown(): string {
  const bold = (text: string) => text.replace(/\[([iíyý])\]/, '**$1**');
  const out = [
    '# Zoznamy slov pre generátory slovenčiny',
    '',
    'Z týchto zoznamov aplikácia skladá úlohy. Každý riadok, tvar a vysvetlenie prosím skontrolujte – chyba v zozname sa objaví vo všetkých úlohách, ktoré z neho vzniknú.',
    '',
    '## Vybrané slová (vyznačené je písmeno, ktoré žiak dopĺňa)',
    '',
    ...LISTS.VYBRANE_SLOVA.map((s, i) => `${i + 1}. ${bold(s.text)} – _${s.why}_`),
    '',
    '## i/y v koncovkách',
    '',
    ...LISTS.KONCOVKY.map((s, i) => `${i + 1}. ${bold(s.text)} – _${s.why}_`),
    '',
    '## Spodobovanie a rytmické krátenie',
    '',
    '| správne | typická chyba | vysvetlenie |',
    '|---|---|---|',
    ...LISTS.SPODOBOVANIE.map((p) => `| ${p.correct} | ${p.wrong} | ${p.why} |`),
    '',
    '## Vlastné mená (veľké písmená)',
    '',
    '| názov | pravidlo |',
    '|---|---|',
    ...LISTS.VLASTNE_MENA.map((n) => `| ${n.name} | ${n.rule} |`),
    '',
    '## Synonymá a antonymá',
    '',
    '| slovo | slovný druh | synonymá | antonymá | otvorená úloha |',
    '|---|---|---|---|---|',
    ...LISTS.VYZNAM_SLOV.map(
      (e) => `| ${e.word} | ${e.pos} | ${e.synonyms.join(', ') || '–'} | ${e.antonyms.join(', ') || '–'} | ${e.openAntonyms ? 'áno' : 'nie'} |`,
    ),
    '',
    '## Tvorenie slov',
    '',
    '**Zložené slová (skladanie):** ' + LISTS.ZLOZENE_SLOVA.map((w) => `${w.word} (${w.parts})`).join('; '),
    '',
    '**Odvodené slová (odvodzovanie):** ' + LISTS.ODVODENE_SLOVA.map((w) => `${w.word} (${w.how})`).join('; '),
    '',
    '**Skratky:** ' + LISTS.SKRATKY.map((a) => `${a.abbr} = ${a.full}`).join('; '),
    '',
    '## Vety so slovnými druhmi a vetnými členmi',
    '',
    'Pri každom slove je slovný druh. Pomlčka neznamená, že slovo nemá slovný druh – len že sa naň aplikácia nepýta, lebo by sa dal obhájiť aj iný druh (napr. už, naozaj: príslovka alebo častica; zvratné sa).',
    '',
  ];
  LISTS.VETY.forEach((s, i) => {
    out.push(`${i + 1}. ${s.text}`);
    out.push(`   ${s.words.map(([w, c]) => `${w} _(${c ? LISTS.WORD_CLASS_NAMES[c] : '–'})_`).join(', ')}`);
    if (s.prisudok) out.push(`   podmet: **${s.podmet ?? `nevyjadrený (${s.podmetHint})`}**, prísudok: **${s.prisudok}**`);
    out.push('');
  });
  out.push(
    '## Čiarky',
    '',
    'Pri každej čiarke je pravidlo. Znak ^ označuje miesto, kam žiaci často chybne píšu čiarku – aplikácia ho nezobrazuje, ale na tom mieste vytvára chybnú možnosť. Prosím overte, že každá čiarka je povinná a na miestach s ^ čiarka naozaj nepatrí.',
    '',
    ...LISTS.CIARKY.map((s, i) => {
      const why = [...s.commas.map((r) => `čiarka: ${LISTS.COMMA_RULES[r].label}`), ...(s.traps ?? []).map((r) => `^: ${LISTS.NO_COMMA_RULES[r]}`)];
      return `${i + 1}. ${s.text.replace(/\^/g, ' **^**')}  \n   _${why.join('; ')}_`;
    }),
    '',
    '## Frazeologizmy a príslovia',
    '',
    'V hranatých zátvorkách je slovo, ktoré žiak dopĺňa; v stĺpci „uznať aj“ sú ďalšie bežné znenia. Doslovný výklad je nesprávna možnosť (typická chyba). Spojenia v rovnakej skupine majú podobný význam, preto ich aplikácia nikdy nedá ako možnosti k sebe.',
    '',
    '| spojenie | uznať aj | druh | význam | doslovný výklad | skupina |',
    '|---|---|---|---|---|---|',
    ...LISTS.FRAZEOLOGIZMY.map((p) => `| ${p.text} | ${p.accepted?.join(', ') ?? '–'} | ${p.kind} | ${p.meaning} | ${p.literal ?? '–'} | ${p.group ?? '–'} |`),
    '',
    '## Spisovné, citovo zafarbené, cudzie, odborné, nárečové a slangové slová',
    '',
    `Nesprávne možnosti pri určovaní skupiny: ${(Object.keys(LISTS.LAYER_CONFUSIONS) as LISTS.WordLayer[])
      .map((l) => `${LISTS.LAYERS[l].label} → ${LISTS.LAYER_CONFUSIONS[l].map((o) => LISTS.LAYERS[o].label).join(', ')}`)
      .join('; ')}. Pri otázke „Ktoré z týchto slov je cudzie?“ sa nikdy neponúkajú slangové ani nárečové slová, lebo aj tie často pochádzajú z iného jazyka (fotr, krumple).`,
    '',
    '| slovo | skupina | náhrada (uznávané odpovede) |',
    '|---|---|---|',
    ...LISTS.SLOVNA_ZASOBA.map((w) => `| ${w.word} | ${LISTS.LAYERS[w.layer].label} | ${w.neutral?.join(', ') ?? '–'} |`),
    '',
    '## Slovesá',
    '',
    'V stĺpci neurčitok sú všetky uznávané odpovede (oddelené lomkou). Zvratné slovesá sa uznávajú len so sa/si (smiať sa); pri zápornom tvare sa uznáva neurčitok s ne- aj bez neho (nezabudnúť / zabudnúť). Prosím, potvrďte, či to tak chcete aj vy.',
    '',
    '| veta | tvar | osoba, číslo | spôsob, čas | neurčitok |',
    '|---|---|---|---|---|',
    ...LISTS.SLOVESA.map(
      (v) =>
        `| ${v.sentence} | ${v.form} | ${v.person}. ${v.number === 'j' ? 'jedn.' : 'mn.'} č. | ${MOOD_NAMES[v.mood]}${v.tense ? `, ${TENSE_NAMES[v.tense]}` : ''} | ${[v.infinitive, ...(v.alsoInfinitive ?? [])].join(' / ')} |`,
    ),
    '',
    '## Zámená',
    '',
    `Osobné a privlastňovacie zámená aplikácia nikdy nedáva ako možnosti proti sebe.`,
    '',
    '| veta | zámeno | druh |',
    '|---|---|---|',
    ...LISTS.ZAMENA.map((z) => `| ${z.sentence} | ${z.word} | ${LISTS.PRONOUN_KINDS[z.kind].label} |`),
    '',
    '## Číslovky',
    '',
    'Pri neurčitých číslovkách sa neponúka možnosť „základná“ (veľa, málo sú aj základné neurčité).',
    '',
    '| veta | číslovka | druh |',
    '|---|---|---|',
    ...LISTS.CISLOVKY.map((c) => `| ${c.sentence} | ${c.word} | ${LISTS.NUMERAL_KINDS[c.kind].label} |`),
    '',
    '## Druhy viet',
    '',
    '| veta | jednoduchá veta: zámer hovoriaceho | súvetie: vety | priraďovacie / podraďovacie |',
    '|---|---|---|---|',
    ...LISTS.DRUHY_VIET.map(
      (s) =>
        `| ${s.text} | ${s.intent ? `${LISTS.INTENTS[s.intent].label}${s.note ? ` – _${s.note}_` : ''}` : '–'} | ${s.clauses?.join(' / ') ?? '–'} | ${s.link ?? '–'} |`,
    ),
    '',
    '## Podstatné mená',
    '',
    '| veta | slovo | základný tvar | rod | číslo | pád | vzor | pádová otázka |',
    '|---|---|---|---|---|---|---|---|',
    ...LISTS.PODSTATNE_MENA.map(
      (n) =>
        `| ${n.sentence} | ${n.word} | ${n.lemma} | ${LISTS.GENDERS[n.gender]} | ${n.number === 'j' ? 'jedn.' : 'mn.'} | ${LISTS.CASES[n.case].name} | ${n.pattern} | ${n.ask} |`,
    ),
    '',
    '## Prídavné mená',
    '',
    '| veta | prídavné meno | druh | vzor | stupeň |',
    '|---|---|---|---|---|',
    ...LISTS.PRIDAVNE_MENA.map((a) => `| ${a.sentence} | ${a.word} | ${LISTS.ADJ_KINDS[a.kind].label} | ${a.pattern} | ${a.degree ?? '–'} |`),
    '',
    '**Stupňovanie** (posledný stĺpec je chybný tvar, ktorý aplikácia ponúka ako nesprávnu možnosť):',
    '',
    '| 1. stupeň | 2. stupeň | 3. stupeň | chybný tvar |',
    '|---|---|---|---|',
    ...LISTS.STUPNOVANIE.map((c) => `| ${c.base} | ${c.comparative} | ${c.superlative} | ${c.wrong} |`),
    '',
    '## Predmet, príslovkové určenie, prívlastok',
    '',
    '| veta | časť vety | vetný člen | otázka |',
    '|---|---|---|---|',
    ...LISTS.VETNE_CLENY.map(
      (p) =>
        `| ${p.sentence} | ${p.part} | ${p.adverbial ? LISTS.ADVERBIALS[p.adverbial].label : p.attribute ? LISTS.ATTRIBUTES[p.attribute].label : LISTS.SENTENCE_PARTS[p.member].label} | ${p.ask} |`,
    ),
    '',
    '## Umelecké prostriedky',
    '',
    'Stĺpec „aj“: prostriedky, ktoré sú v ukážke tiež (alebo by sa to dalo obhájiť). Nie sú to uznávané odpovede – aplikácia ich pri tejto ukážke len nikdy neponúkne ako nesprávnu možnosť.',
    '',
    '| ukážka | prostriedok | slová | aj |',
    '|---|---|---|---|',
    ...LIT.PROSTRIEDKY.map((e) => `| ${e.text} | ${LIT.DEVICES[e.device].label} | ${e.part} | ${(e.also ?? []).map((d) => LIT.DEVICES[d].label).join(', ') || '–'} |`),
    '',
    '## Strofy (rým)',
    '',
    ...LIT.STROFY.map((st, i) => `${i + 1}. ${st.verses.join(' / ')} – **${LIT.RHYMES[st.scheme].label} (${st.scheme})**`),
    '',
    '## Literárne druhy – ukážky',
    '',
    ...LIT.UKAZKY_DRUHOV.map((u, i) => `${i + 1}. ${u.text} – **${u.kind === 'vecny' ? 'vecný text (len nesprávna možnosť)' : LIT.LITERARY_KINDS[u.kind].label}**`),
    '',
    '## Literárne žánre',
    '',
    '| žáner | druh | opis | rada po chybe |',
    '|---|---|---|---|',
    ...LIT.ZANRE.map((z) => `| ${z.name} | ${z.kind ? LIT.LITERARY_KINDS[z.kind].label : '– (nepýtame sa)'} | ${z.description} | ${z.tip} |`),
    '',
    '## Slohové postupy',
    '',
    ...Object.values(LIT.METHODS).map((m) => `- **${m.label}**: útvary ${m.forms.join(', ')}`),
    '',
    ...LIT.UKAZKY_POSTUPOV.map((u, i) => `${i + 1}. ${u.text} – **${LIT.METHODS[u.method].label}**`),
    '',
    '## Jazykové štýly',
    '',
    ...Object.values(LIT.STYLES).map((st) => `- **${st.label}**: útvary ${st.forms.join(', ') || '–'}`),
    '',
    ...LIT.UKAZKY_STYLOV.map((u, i) => `${i + 1}. ${u.text} – **${LIT.STYLES[u.style].label}**`),
    '',
    '## Fakt a názor',
    '',
    ...LIT.FAKTY_NAZORY.map((f, i) => `${i + 1}. ${f.text} – **${f.kind === 'fakt' ? 'fakt' : 'názor'}**${f.note ? ` _(${f.note})_` : ''}`),
    '',
    '## Pravopis vo vete – viac vynechaných písmen',
    '',
    'Tučné sú písmená, ktoré žiak dopĺňa (i/y alebo veľké či malé písmeno); za vetou je vysvetlenie každého z nich v poradí.',
    '',
    ...FORMS.PRAVOPIS_VETY.map(
      (s, i) => `${i + 1}. ${s.text.replace(/\[([iíyý])\]|\{(\p{L})\}/gu, (_, a: string, b: string) => `**${a ?? b}**`)} – _${s.why.join('; ')}_`,
    ),
    '',
    '## Vykanie',
    '',
    `_${FORMS.VYKANIE_RULE}_`,
    '',
    '| správne | chybné zápisy |',
    '|---|---|',
    ...FORMS.VYKANIE.map((v) => `| ${v.correct} | ${v.wrong.join(' · ')} |`),
    '',
    '## Tvary slov vo vete',
    '',
    'Žiak dopĺňa tvar slova v zátvorke (otvorená úloha) alebo vyberá z možností (správny tvar a uvedené nesprávne).',
    '',
    '| zadanie | veta | správne | nesprávne možnosti | vysvetlenie |',
    '|---|---|---|---|---|',
    ...FORMS.TVARY.map(
      (t) =>
        `| ${t.instruction} | ${t.sentence.replace('___', '_____')} (${t.base}) | **${[t.answer, ...(t.accepted ?? [])].join(' / ')}** | ${t.wrong.join(', ')} | ${t.why} |`,
    ),
    '',
    '## Neurčitky slovies',
    '',
    '| tvar | správny neurčitok | nesprávny (lákavý) |',
    '|---|---|---|',
    ...FORMS.NEURCITKY.map((n) => `| ${n.form} | ${n.infinitive} | ${n.wrong} |`),
    '',
    '## Slovný druh podľa vety',
    '',
    '| veta | slovo | slovný druh | vysvetlenie |',
    '|---|---|---|---|',
    ...GRAM.SLOVNE_DRUHY_KONTEXT.map((w) => `| ${w.sentence} | ${w.word} | ${LISTS.WORD_CLASS_NAMES[w.cls]} | ${w.why} |`),
    '',
    '## Tvary podstatných mien a ich vzory',
    '',
    GRAM.TVARY_PODSTATNYCH_MIEN.map((f) => `${f.form} (${f.lemma} – ${f.pattern})`).join(' · '),
    '',
    '## Pomnožné a nesklonné podstatné mená',
    '',
    ...GRAM.POMNOZNE_VETY.map((v) => `- ${v.sentence} – **${v.word}** (pomnožné)`),
    ...GRAM.NESKLONNE_VETY.map((v) => `- ${v.sentence} – **${v.word}** (nesklonné)`),
    '',
    `Pomnožné: ${GRAM.POMNOZNE_SLOVA.join(', ')}. Nesprávne možnosti (bežné množné číslo): ${GRAM.OBYCAJNE_MNOZNE.join(', ')}.`,
    '',
    `Nesklonné: ${GRAM.NESKLONNE_SLOVA.join(', ')}. Nesprávne možnosti (skloňujú sa): ${GRAM.SKLONNE_CUDZIE.join(', ')}.`,
    '',
    '## Zámená jej, ich',
    '',
    ...GRAM.JEJ_ICH.map((z) => `- ${z.sentence} – **${z.word}**: ${z.kind === 'osobne' ? 'osobné' : 'privlastňovacie'}`),
    '',
    '## Prisudzovací sklad',
    '',
    '| veta | prisudzovací sklad | nesprávne možnosti |',
    '|---|---|---|',
    ...GRAM.PRISUDZOVACIE_SKLADY.map((p) => `| ${p.sentence} | **${p.sklad}** | ${p.wrong.join(' · ')} |`),
    '',
    '## Prístavok a podobné vety',
    '',
    ...GRAM.PRISTAVKY.map((p) => `- ${p.sentence} – ${p.kind === 'pristavok' ? `prístavok: **${p.part}**` : p.kind === 'vedlajsia' ? 'vedľajšia veta' : p.kind}`),
    '',
    '## Jednočlenné a dvojčlenné vety',
    '',
    ...GRAM.CLENNOST_VIET.map((v) => `- ${v.sentence} – **${v.jednoclenna ? 'jednočlenná' : 'dvojčlenná'}** _(${v.note})_`),
    '',
    '## Slabikotvorné spoluhlásky a spodobovanie vo výslovnosti',
    '',
    `So slabikotvornou spoluhláskou: ${GRAM.SLABIKOTVORNE.join(', ')}. Bez nej: ${GRAM.BEZ_SLABIKOTVORNEJ.join(', ')}.`,
    '',
    ...GRAM.DVE_SLABIKY_JEDNA_SAMOHLASKA.map((v) => `- ${v.sentence} – **${v.word}** (${v.split})`),
    '',
    `Spodobovanie (píšeme – vyslovujeme): ${GRAM.SPODOBOVANIE_VYSLOVNOST.map((w) => `${w.word} – ${w.heard}`).join(', ')}. Bez spodobovania: ${GRAM.BEZ_SPODOBOVANIA.join(', ')}.`,
    '',
    '## Častice istoty a pochybnosti',
    '',
    `Istota: ${GRAM.CASTICE.istota.join(', ')}. Pochybnosť: ${GRAM.CASTICE.pochybnost.join(', ')}. Vety (hodí sa do nich každá z častíc):`,
    '',
    ...GRAM.CASTICE_VETY.map((v) => `- ${v}`),
    '',
    '## Literárne žánre – ukážky',
    '',
    'Žiak určuje žáner podľa ukážky (nie podľa definície). Ukážka nikdy neobsahuje názov svojho žánru.',
    '',
    ...(Object.keys(SNIP.GENRES) as SNIP.GenreKey[]).flatMap((k) => [
      `**${SNIP.GENRES[k].name}** – _${SNIP.GENRES[k].feature}_`,
      '',
      ...SNIP.UKAZKY_ZANROV.filter((u) => u.genre === k).map((u) => `- ${u.text}`),
      '',
    ]),
    '## Bájky a príslovia (ponaučenie)',
    '',
    ...SNIP.BAJKY.map((b) => `- ${b.text} – **${b.proverb}**${b.alsoFits ? ` _(hodia sa aj: ${b.alsoFits.join(' · ')} – nikdy nie sú nesprávnou možnosťou)_` : ''}`),
    '',
    '## Rozprávač – ich-forma a er-forma',
    '',
    '| ukážka | forma | časť, podľa ktorej to poznáš | nesprávne možnosti |',
    '|---|---|---|---|',
    ...SNIP.ROZPRAVAC_UKAZKY.map((u) => `| ${u.text} | ${u.form}-forma | ${u.clue} | ${u.others.join(' · ')} |`),
    '',
    '## Synonymá, antonymá a význam slov vo vete',
    '',
    '| veta | úloha | odpoveď | nahradenie (synonymum) | nesprávne náhrady |',
    '|---|---|---|---|---|',
    ...SNIP.SLOVA_VO_VETE.map((w) => `| ${w.sentence} | ${w.kind}: ${w.of} | **${[w.answer, ...(w.accepted ?? [])].join(' / ')}** | ${w.replace ?? ''} | ${(w.wrong ?? []).join(', ')} |`),
    '',
  );
  return out.join('\n');
}

function referenceMarkdown(): string {
  const section = (title: string, sections: RefSection[]) => [
    `# ${title}`,
    '',
    ...sections.flatMap((sec) => [
      `## ${sec.title}`,
      '',
      ...sec.items.flatMap((i) => [
        `### ${i.title}`,
        '',
        ...(i.formula ? [`**${i.formula.split('\n').join('**  \n**')}**`, ''] : []),
        i.text,
        '',
        `> Príklad: ${i.example.split('\n').join('  \n> ')}${i.source ? `  \n> — ${i.source}` : ''}`,
        '',
      ]),
    ]),
  ];
  return [
    ...section('Prehľad vzorcov (matematika)', MATH_REFERENCE),
    '',
    ...section('Teória literatúry a jazyka (slovenčina)', SJL_REFERENCE),
  ].join('\n');
}
