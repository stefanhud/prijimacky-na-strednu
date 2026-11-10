import { fill, fmtNum, MINUS } from '../../format';
import type { Difficulty } from '../../types';
import { noWrap, num } from '../expr';
import type { Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

const VARIANTS: Variant[] = [
  { id: 'vypocitaj', text: 'Vypočítaj hodnotu výrazu {expr}.', types: ['open'] },
  { id: 'aka-hodnota', text: 'Aká je hodnota výrazu {expr}?', types: ['open'] },
  { id: 'ktore-cislo', text: 'Ktoré číslo je výsledkom výpočtu {expr}?', types: ['mc'] },
  { id: 'kolko', text: 'Koľko je {expr}?', types: ['mc'] },
];

interface Expression {
  text: string;
  value: number;
  steps: string;
  /** Results of typical mistakes; non-integers are dropped. */
  mistakes: number[];
  mistakeNote: string;
  difficulty: Difficulty;
}

const isWhole = (x: number) => Number.isInteger(x);

/** a + b · c − d */
function precedence(rng: Rng): Expression {
  const a = rng.int(2, 30);
  const b = rng.int(2, 9);
  const c = rng.int(2, 9);
  const d = rng.int(1, 30);
  const value = a + b * c - d;
  return {
    text: `${a} + ${b} · ${c} ${MINUS} ${d}`,
    value,
    steps: `Najprv násobíme: ${b} · ${c} = ${b * c}. Potom sčítame a odčítame zľava doprava: ${a} + ${b * c} ${MINUS} ${d} = ${fmtNum(value)}.`,
    mistakes: [(a + b) * c - d, a + b * c + d, a + b + c - d],
    mistakeNote: 'Násobenie a delenie má prednosť pred sčítaním a odčítaním. Nepočítaj len zľava doprava.',
    difficulty: 1,
  };
}

/** (a + b) · c − d : e */
function brackets(rng: Rng): Expression {
  return retry(() => {
    const a = rng.int(1, 15);
    const b = rng.int(1, 15);
    const c = rng.int(2, 9);
    const e = rng.int(2, 6);
    const d = e * rng.int(2, 9);
    const value = (a + b) * c - d / e;
    if (value < -50 || value > 200) return null;
    const leftToRight = ((a + b) * c - d) / e;
    return {
      text: `(${a} + ${b}) · ${c} ${MINUS} ${d} : ${e}`,
      value,
      steps: `Zátvorka: ${a} + ${b} = ${a + b}. Násobenie a delenie: ${a + b} · ${c} = ${(a + b) * c} a ${d} : ${e} = ${d / e}. Nakoniec: ${(a + b) * c} ${MINUS} ${d / e} = ${fmtNum(value)}.`,
      mistakes: [a + b * c - d / e, leftToRight, (a + b) * (c - d) / e],
      mistakeNote: 'Najprv vypočítaj zátvorku, potom násob a deľ, a až nakoniec sčítaj a odčítaj.',
      difficulty: 2,
    };
  });
}

/** a − b · (c − d) : e with a negative bracket */
function negativeBracket(rng: Rng): Expression {
  return retry(() => {
    const a = rng.int(5, 40);
    const b = rng.int(2, 9);
    const e = rng.int(2, 6);
    const c = rng.int(1, 15);
    const d = c + rng.int(1, 9);
    const inner = c - d;
    if ((b * inner) % e !== 0) return null;
    const q = (b * inner) / e;
    const value = a - q;
    return {
      text: `${a} ${MINUS} ${b} · (${c} ${MINUS} ${d}) : ${e}`,
      value,
      steps:
        `Zátvorka: ${c} ${MINUS} ${d} = ${fmtNum(inner)}. Násobenie a delenie zľava doprava: ${b} · ${num(inner)} = ${fmtNum(b * inner)}, ` +
        `${fmtNum(b * inner)} : ${e} = ${fmtNum(q)}. Nakoniec: ${a} ${MINUS} ${num(q)} = ${fmtNum(value)}.`,
      mistakes: [a + q, ((a - b) * inner) / e, a - b * c - d / e],
      mistakeNote: `Pozor na znamienko: v zátvorke vyjde záporné číslo ${fmtNum(inner)}. Odčítať záporné číslo znamená pripočítať.`,
      difficulty: 2,
    };
  });
}

/** −a + b · (−c) − (−d) */
function negatives(rng: Rng): Expression {
  const a = rng.int(2, 20);
  const b = rng.int(2, 9);
  const c = rng.int(2, 9);
  const d = rng.int(2, 20);
  const value = -a - b * c + d;
  return {
    text: `${MINUS}${a} + ${b} · (${MINUS}${c}) ${MINUS} (${MINUS}${d})`,
    value,
    steps:
      `Násobenie: ${b} · (${MINUS}${c}) = ${fmtNum(-b * c)}. Odčítať záporné číslo znamená pripočítať: ${MINUS}(${MINUS}${d}) = +${d}. ` +
      `Spolu: ${fmtNum(-a)} ${MINUS} ${b * c} + ${d} = ${fmtNum(value)}.`,
    mistakes: [-a + b * c + d, -a - b * c - d, (-a + b) * -c + d],
    mistakeNote: 'Súčin kladného a záporného čísla je záporný. Mínus pred zátvorkou so záporným číslom dáva plus.',
    difficulty: 2,
  };
}

export const poradieOperacii: MathTemplate = {
  id: 'poradie-operacii',
  title: 'Poradie počtových operácií',
  topic: 'cele-cisla',
  params: 'celé čísla do 40; tvary a + b · c − d, (a + b) · c − d : e, a − b · (c − d) : e, −a + b · (−c) − (−d)',
  constraints: 'všetky medzivýsledky aj výsledok sú celé čísla',
  mistakes: 'počítanie zľava doprava bez prednosti násobenia; ignorovaná zátvorka; chyba v znamienku pri zápornom čísle',
  variants: VARIANTS,
  generate(rng, type) {
    const form = rng.pick([precedence, brackets, negativeBracket, negatives]);
    const e = form(rng);
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const fallbacks = [e.value + 1, e.value - 1, e.value + 10, e.value - 10, -e.value];
    return {
      prompt: fill(variant.text, { expr: noWrap(e.text) }),
      correct: fmtNum(e.value),
      distractors: [...e.mistakes.filter(isWhole), ...fallbacks].map((v) => fmtNum(v)),
      explanation: e.steps,
      commonMistake: e.mistakeNote,
      difficulty: e.difficulty,
    };
  },
};
