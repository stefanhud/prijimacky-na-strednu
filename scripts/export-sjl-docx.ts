/**
 * Word documents for the SJL teacher reviewer, made from the Markdown review sheets:
 *   review/SJL-1-ukazky-a-ulohy.docx       – the reading texts with their tasks and the free tasks
 *   review/SJL-2-zoznamy-a-cvicenia.docx   – the word lists behind the generators and sample tasks
 *
 * Run: npm run export:review && npm run export:sjl-docx
 */
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type ParagraphChild,
} from 'docx';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const REVIEW = join(__dirname, '..', 'review');
const GREY = '888780';

// ── the small Markdown subset the review export writes ──────────────────────

type Block =
  | { kind: 'h'; level: 1 | 2 | 3 | 4; text: string }
  | { kind: 'p'; lines: string[] }
  | { kind: 'quote'; paras: string[][] }
  | { kind: 'table'; rows: string[][] }
  | { kind: 'list'; ordered: boolean; items: string[][] };

const LIST = /^(- |\d+\. )/;

function parse(md: string): Block[] {
  const lines = md.split('\n');
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const h = /^(#{1,4}) (.*)$/.exec(line);
    if (h) {
      out.push({ kind: 'h', level: h[1].length as 1 | 2 | 3 | 4, text: h[2] });
      i++;
    } else if (line.startsWith('>')) {
      const paras: string[][] = [[]];
      for (; i < lines.length && lines[i].startsWith('>'); i++) {
        const l = lines[i].replace(/^> ?/, '');
        if (!l.trim()) paras.push([]);
        else paras[paras.length - 1].push(l);
      }
      out.push({ kind: 'quote', paras: paras.filter((p) => p.length) });
    } else if (line.startsWith('|')) {
      const rows: string[][] = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) {
        const cells = lines[i].replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
      }
      out.push({ kind: 'table', rows });
    } else if (LIST.test(line)) {
      const items: string[][] = [];
      for (; i < lines.length && (LIST.test(lines[i]) || (/^ {2,}\S/.test(lines[i]) && items.length)); i++) {
        if (LIST.test(lines[i])) items.push([lines[i].replace(LIST, '')]);
        else items[items.length - 1].push(lines[i].trim());
      }
      out.push({ kind: 'list', ordered: /^\d+\. /.test(line), items });
    } else {
      const buf: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4} |>|\|)/.test(lines[i]) && !LIST.test(lines[i])) buf.push(lines[i++]);
      out.push({ kind: 'p', lines: buf });
    }
  }
  return out;
}

/** **bold**, _italic_, `code` → runs. Lines of one paragraph are joined with line breaks. */
function runs(lines: string[], base: { size?: number; font?: string; color?: string; bold?: boolean } = {}): ParagraphChild[] {
  const out: ParagraphChild[] = [];
  lines.forEach((raw, n) => {
    const line = raw.replace(/ {2}$/, '');
    const re = /(\*\*[^*]+\*\*|`[^`]+`|(?<=^|[\s(])_[^_]+_(?=$|[\s).,:;]))/g;
    let last = 0;
    let first = true;
    const push = (text: string, extra: object = {}) => {
      if (!text) return;
      out.push(new TextRun({ text, ...base, ...extra, break: n > 0 && first ? 1 : undefined }));
      first = false;
    };
    for (const m of line.matchAll(re)) {
      push(line.slice(last, m.index));
      const t = m[0];
      if (t.startsWith('**')) push(t.slice(2, -2), { bold: true });
      else if (t.startsWith('`')) push(t.slice(1, -1), { color: GREY, size: 18 });
      else push(t.slice(1, -1), { italics: true });
      last = (m.index ?? 0) + t.length;
    }
    push(line.slice(last));
    if (first && n > 0) out.push(new TextRun({ text: '', break: 1 }));
  });
  return out;
}

const border = { style: BorderStyle.SINGLE, size: 4, color: 'B4B2A9' };

function toDocx(blocks: Block[]): (Paragraph | Table)[] {
  const out: (Paragraph | Table)[] = [];
  const HEADING = { 1: HeadingLevel.HEADING_1, 2: HeadingLevel.HEADING_2, 3: HeadingLevel.HEADING_3, 4: HeadingLevel.HEADING_4 } as const;
  for (const b of blocks) {
    if (b.kind === 'h') {
      out.push(new Paragraph({ heading: HEADING[b.level], children: runs([b.text]), keepNext: true }));
    } else if (b.kind === 'p') {
      out.push(new Paragraph({ children: runs(b.lines), spacing: { after: 120 } }));
    } else if (b.kind === 'quote') {
      for (const p of b.paras) {
        out.push(new Paragraph({ children: runs(p, { font: 'Georgia', size: 23 }), indent: { left: 360 }, spacing: { after: 120 } }));
      }
    } else if (b.kind === 'list') {
      b.items.forEach((item, n) => {
        out.push(
          new Paragraph({
            children: [new TextRun({ text: b.ordered ? `${n + 1}. ` : '• ' }), ...runs(item)],
            indent: { left: 360, hanging: 360 },
            spacing: { after: 60 },
          }),
        );
      });
    } else {
      const [head, ...body] = b.rows;
      const cell = (text: string, header: boolean) =>
        new TableCell({
          children: [new Paragraph({ children: runs([text], { size: 19, bold: header || undefined }) })],
          shading: header ? { type: ShadingType.CLEAR, fill: 'F1EFE8', color: 'auto' } : undefined,
          borders: { top: border, bottom: border, left: border, right: border },
          margins: { top: 40, bottom: 40, left: 80, right: 80 },
        });
      out.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({ tableHeader: true, children: head.map((c) => cell(c, true)) }),
            ...body.map((r) => new TableRow({ children: head.map((_, k) => cell(r[k] ?? '', false)) })),
          ],
        }),
        new Paragraph({ text: '', spacing: { after: 120 } }),
      );
    }
  }
  return out;
}

// ── the documents ───────────────────────────────────────────────────────────

const INTRO = `Prijímačky na strednú – neoficiálna cvičná aplikácia na prípravu na Testovanie 9. Nie je spojená s NIVaM. Stav k {date}.

Ďakujeme, že nám pomôžete! Všetky úlohy a vlastné texty sme napísali sami; ukážky z diel klasikov sú zo starých vydaní, pri ktorých je vždy uvedený zdroj a úpravy pravopisu.

**Čo prosíme skontrolovať**

1. Správna odpoveď je jednoznačná a žiadnu inú možnosť nemožno rozumne obhájiť – na to sa pozrite najprísnejšie.
2. Ukážky aj zadania sú bez pravopisných a štylistických chýb vrátane úvodzoviek a interpunkcie.
3. Pri otvorených úlohách sú uvedené všetky odpovede, ktoré treba uznať („Uznať aj“).
4. Pojmy zodpovedajú terminológii, ktorú žiaci poznajú zo školy.
5. Text je dĺžkou aj témou primeraný 9. ročníku a náročnosť úlohy (ľahká – stredná – ťažká) sedí.
6. Úloha sa nepodobá na konkrétnu úlohu z testov NIVaM.

**Ako písať pripomienky:** priamo do tohto dokumentu – komentárom (Revízia → Nový komentár) alebo so zapnutým sledovaním zmien. Každá úloha má sivý kód (napríklad \`sjl-rano-1\`); ten istý kód je v aplikácii pod každou úlohou, takže chybu presne nájdeme.

V aplikácii sa poradie možností A – D pri každom zobrazení náhodne premieša. Tu sú v poradí, v akom ich máme uložené.

{extra}
`;

async function write(name: string, title: string, extra: string, bodyMd: string) {
  const intro = INTRO.replace('{date}', new Date().toLocaleDateString('sk-SK')).replace('{extra}', extra);
  // Reviewers do not need the internal status ("stav: draft") in every task header.
  const body = bodyMd.replace(/ · stav: \w+/g, '');
  const doc = new Document({
    creator: 'Prijímačky na strednú',
    title,
    styles: {
      default: { document: { run: { font: 'Arial', size: 22 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', run: { size: 36, bold: true, color: '534AB7' }, paragraph: { spacing: { after: 200 } } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', run: { size: 30, bold: true, color: '993C1D' }, paragraph: { spacing: { before: 400, after: 160 } } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', run: { size: 24, bold: true }, paragraph: { spacing: { before: 280, after: 100 } } },
        { id: 'Heading4', name: 'Heading 4', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true }, paragraph: { spacing: { before: 200, after: 80 } } },
      ],
    },
    sections: [
      {
        properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } },
        children: [
          new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.LEFT, children: [new TextRun(title)] }),
          ...toDocx(parse(intro)),
          ...toDocx(parse(body)),
        ],
      },
    ],
  });
  writeFileSync(join(REVIEW, name), await Packer.toBuffer(doc));
  console.log(`review/${name}`);
}

async function main() {
  const sjl = readFileSync(join(REVIEW, 'slovencina.md'), 'utf8');
  const lists = readFileSync(join(REVIEW, 'zoznamy-slov.md'), 'utf8');
  const start = sjl.indexOf('## Ukážka:');
  const generators = sjl.indexOf('## Generátory zo zoznamov slov');
  if (start < 0 || generators < 0) throw new Error('review/slovencina.md has an unexpected structure – run npm run export:review');

  await write(
    'SJL-1-ukazky-a-ulohy.docx',
    'Slovenčina 1 – ukážky a úlohy na kontrolu',
    'Dokument obsahuje všetky ukážky (vlastné texty aj úryvky z diel klasikov), ku každej 7 úloh – 5 uzavretých a 2 otvorené ako v teste – a na konci voľné úlohy.',
    sjl.slice(start, generators),
  );
  await write(
    'SJL-2-zoznamy-a-cvicenia.docx',
    'Slovenčina 2 – zoznamy slov a cvičenia na kontrolu',
    'Väčšinu cvičení (pravopis, gramatika, sloh, literatúra) aplikácia skladá zo zoznamov slov, viet a ukážok, ktoré sme pripravili ručne. Jedna oprava v zozname preto opraví veľa úloh naraz – tieto zoznamy sú v prvej časti. V druhej časti sú znenia cvičení a ukážky úloh, ktoré z nich vznikajú.',
    `${lists.slice(lists.indexOf('\n') + 1)}\n\n${sjl.slice(generators)}`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
