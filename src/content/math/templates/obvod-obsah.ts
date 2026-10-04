import { fill, fmtNum, fmtUnit } from '../../format';
import type { Difficulty } from '../../types';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface ObvodVariant extends Variant {
  form: 'oplotenie' | 'podlaha' | 'stvorec' | 'trojuholnik' | 'lichobeznik';
}

const VARIANTS: ObvodVariant[] = [
  {
    id: 'oplotenie',
    text: 'Záhrada má tvar obdĺžnika s rozmermi {a} a {b}. Koľko metrov pletiva treba na jej oplotenie?',
    form: 'oplotenie',
  },
  { id: 'podlaha', text: 'Podlaha izby má tvar obdĺžnika s rozmermi {a} a {b}. Aký veľký je jej obsah?', form: 'podlaha' },
  { id: 'stvorec', text: 'Pozemok tvaru štvorca má obvod {o}. Aký veľký je jeho obsah?', form: 'stvorec' },
  {
    id: 'trojuholnik',
    text: 'Trojuholník má stranu a = {a} a výšku na túto stranu vₐ = {v}. Vypočítaj obsah trojuholníka.',
    form: 'trojuholnik',
  },
  {
    id: 'lichobeznik',
    text: 'Lichobežník má základne a = {a}, c = {c} a výšku v = {v}. Vypočítaj obsah lichobežníka.',
    form: 'lichobeznik',
  },
];

interface Problem {
  vars: Record<string, string>;
  answer: number;
  unit: string;
  wrong: number[];
  steps: string;
  mistakeNote: string;
  difficulty: Difficulty;
}

export const obvodObsah: MathTemplate = {
  id: 'obvod-obsah',
  title: 'Obvod a obsah rovinných útvarov',
  topic: 'trojuholniky',
  params: 'obdĺžnik (záhrada 8–40 m × 5–30 m; podlaha 2–6,5 m po 0,5), štvorec z obvodu (strana 3–25 m), trojuholník (a 4–20 cm, vₐ 3–15 cm), lichobežník (a 6–20 cm, c < a, v 3–12 cm)',
  constraints: 'výsledok má najviac 2 desatinné miesta',
  mistakes: 'obsah namiesto obvodu a naopak; zabudnuté delenie dvomi pri trojuholníku a lichobežníku; obvod ako a + b',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const p = retry((): Problem | null => {
      switch (variant.form) {
        case 'oplotenie': {
          const a = rng.int(8, 40);
          const b = rng.int(5, 30);
          if (a === b) return null;
          const o = 2 * (a + b);
          return {
            vars: { a: fmtUnit(a, 'm'), b: fmtUnit(b, 'm') },
            answer: o,
            unit: 'm',
            wrong: [a * b, a + b, 2 * a + b, 4 * a],
            steps: `Pletivo vedie okolo celej záhrady, ide o obvod obdĺžnika: o = 2 · (a + b) = 2 · (${a} + ${b}) = ${o}. Odpoveď: ${fmtUnit(o, 'm')}.`,
            mistakeNote: 'Na oplotenie treba obvod, nie obsah. Obvod obdĺžnika je 2 · (a + b), nie len a + b.',
            difficulty: 1,
          };
        }
        case 'podlaha': {
          const a = rng.pick(range(4, 13)) / 2;
          const b = rng.pick(range(4, 13)) / 2;
          if (a === b) return null;
          const s = a * b;
          return {
            vars: { a: fmtUnit(a, 'm'), b: fmtUnit(b, 'm') },
            answer: s,
            unit: 'm²',
            wrong: [2 * (a + b), a + b, 2 * s],
            steps: `Obsah obdĺžnika: S = a · b = ${fmtNum(a)} · ${fmtNum(b)} = ${fmtNum(s)}. Odpoveď: ${fmtUnit(s, 'm²')}.`,
            mistakeNote: 'Obsah obdĺžnika je a · b. Vzorec 2 · (a + b) je obvod.',
            difficulty: 1,
          };
        }
        case 'stvorec': {
          const side = rng.int(3, 25);
          const o = 4 * side;
          return {
            vars: { o: fmtUnit(o, 'm') },
            answer: side * side,
            unit: 'm²',
            wrong: [side, (o / 2) ** 2, o * o, 2 * side],
            steps: `Strana štvorca: a = o : 4 = ${o} : 4 = ${side}. Obsah: S = a · a = ${side} · ${side} = ${side * side}. Odpoveď: ${fmtUnit(side * side, 'm²')}.`,
            mistakeNote: `Najprv z obvodu zisti stranu (${o} : 4 = ${side}) a až potom ju umocni na druhú.`,
            difficulty: 2,
          };
        }
        case 'trojuholnik': {
          const a = rng.int(4, 20);
          const v = rng.int(3, 15);
          if ((a * v) % 2 !== 0) return null;
          const s = (a * v) / 2;
          return {
            vars: { a: fmtUnit(a, 'cm'), v: fmtUnit(v, 'cm') },
            answer: s,
            unit: 'cm²',
            wrong: [a * v, a + v, 2 * (a + v), s / 2],
            steps: `S = (a · vₐ) : 2 = (${a} · ${v}) : 2 = ${s}. Odpoveď: ${fmtUnit(s, 'cm²')}.`,
            mistakeNote: 'Obsah trojuholníka je polovica súčinu strany a výšky – nezabudni deliť dvomi.',
            difficulty: 1,
          };
        }
        case 'lichobeznik': {
          const a = rng.int(6, 20);
          const c = rng.int(2, a - 1);
          const v = rng.int(3, 12);
          if (((a + c) * v) % 2 !== 0) return null;
          const s = ((a + c) * v) / 2;
          return {
            vars: { a: fmtUnit(a, 'cm'), c: fmtUnit(c, 'cm'), v: fmtUnit(v, 'cm') },
            answer: s,
            unit: 'cm²',
            wrong: [(a + c) * v, ((a - c) * v) / 2, (a * c * v) / 2, a * v],
            steps: `S = (a + c) · v : 2 = (${a} + ${c}) · ${v} : 2 = ${s}. Odpoveď: ${fmtUnit(s, 'cm²')}.`,
            mistakeNote: 'Obsah lichobežníka je (a + c) · v : 2 – súčet základní krát výška a deleno dvomi.',
            difficulty: 2,
          };
        }
      }
    });
    return {
      prompt: fill(variant.text, p.vars),
      correct: fmtUnit(p.answer, p.unit),
      distractors: [...p.wrong, p.answer + 2, p.answer * 2]
        .filter((x) => x > 0 && Number.isFinite(x))
        .map((x) => fmtUnit(Math.round(x * 100) / 100, p.unit)),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: p.unit,
    };
  },
};
