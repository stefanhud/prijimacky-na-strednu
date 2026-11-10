import { fill, fmtNum, MINUS, NBSP } from '../../format';
import type { Difficulty } from '../../types';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

const VARIANTS: Variant[] = [
  { id: 'vyries', text: 'Vyrieš rovnicu {eq}.', types: ['open'] },
  { id: 'najdi', text: 'Nájdi číslo x, pre ktoré platí {eq}.', types: ['open'] },
  { id: 'urci', text: 'Urči riešenie rovnice {eq}.', types: ['open'] },
  { id: 'ktore-cislo', text: 'Ktoré číslo je riešením rovnice {eq}?', types: ['mc'] },
  { id: 'pre-ktore', text: 'Pre ktoré x platí {eq}?', types: ['mc'] },
];

/** "3x", "x", "−x" */
function xTerm(coef: number): string {
  if (coef === 1) return 'x';
  if (coef === -1) return `${MINUS}x`;
  return `${fmtNum(coef)}x`;
}

/** "3x − 12", "x + 6", "2x", "−7" */
export function linear(coef: number, constant: number): string {
  if (coef === 0) return fmtNum(constant);
  if (constant === 0) return xTerm(coef);
  return `${xTerm(coef)} ${constant < 0 ? MINUS : '+'} ${fmtNum(Math.abs(constant))}`;
}

/** "(x − 4)" for shift 4, "(x + 4)" for shift −4 */
function bracket(shift: number): string {
  return `(x ${shift < 0 ? '+' : MINUS} ${fmtNum(Math.abs(shift))})`;
}

const nonZero = (rng: { int(a: number, b: number): number }, max: number) => {
  const v = rng.int(1, max);
  return rng.int(0, 1) ? v : -v;
};
const isWhole = (x: number) => Number.isFinite(x) && Number.isInteger(x);

interface Equation {
  text: string;
  x: number;
  steps: string;
  /** Wrong answers from typical mistakes (may be non-integers, filtered later). */
  mistakes: number[];
  mistakeNote: string;
  difficulty: Difficulty;
}

/** a·x + b = c·x + d */
function simple(rng: Parameters<MathTemplate['generate']>[0]): Equation {
  return retry(() => {
    const x = rng.int(-10, 10);
    const a = rng.int(2, 9);
    const c = rng.int(1, a - 1);
    const b = nonZero(rng, 20);
    const d = (a - c) * x + b;
    if (Math.abs(d) > 60) return null;
    const k = a - c;
    return {
      text: `${linear(a, b)} = ${linear(c, d)}`,
      x,
      steps:
        `Členy s neznámou prenes na ľavú stranu, čísla na pravú: ${xTerm(a)} ${MINUS} ${xTerm(c)} = ${fmtNum(d)} ${b < 0 ? '+' : MINUS} ${fmtNum(Math.abs(b))}, ` +
        `teda ${xTerm(k)} = ${fmtNum(d - b)}` +
        (k === 1 ? '.' : `. Vydeľ číslom ${k}: x = ${fmtNum(x)}.`),
      mistakes: [(d + b) / k, d - b, (d - b) / (a + c), -x],
      mistakeNote: 'Pri prenášaní člena na druhú stranu rovnice zmeň jeho znamienko.',
      difficulty: 1,
    };
  });
}

/** a·(x − p) = c·x + d */
function oneBracket(rng: Parameters<MathTemplate['generate']>[0]): Equation {
  return retry(() => {
    const x = rng.int(-10, 10);
    const a = rng.int(2, 6);
    const c = rng.int(0, a - 1);
    const p = nonZero(rng, 9);
    const d = a * (x - p) - c * x;
    if (Math.abs(d) > 50 || (c === 0 && d === 0)) return null;
    const k = a - c;
    const ap = a * p;
    return {
      text: `${a} · ${bracket(p)} = ${linear(c, d)}`,
      x,
      steps:
        `Roznásob zátvorku: ${linear(a, -ap)} = ${linear(c, d)}. ` +
        `Členy s neznámou prenes na ľavú stranu, čísla na pravú: ${xTerm(k)} = ${fmtNum(d + ap)}` +
        (k === 1 ? '.' : `. Vydeľ číslom ${k}: x = ${fmtNum(x)}.`),
      mistakes: [(d - ap) / k, (d + p) / k, d + ap, -x],
      mistakeNote: `Pri roznásobení zátvorky vynásob číslom ${a} oba členy: ${a} · ${bracket(p)} = ${linear(a, -ap)}. Pri prenášaní člena na druhú stranu zmeň jeho znamienko.`,
      difficulty: 2,
    };
  });
}

/** a·(x − p) = c·(x − q) */
function twoBrackets(rng: Parameters<MathTemplate['generate']>[0]): Equation {
  return retry(() => {
    const x = rng.int(-10, 10);
    const a = rng.int(3, 7);
    const c = rng.int(2, a - 1);
    const p = nonZero(rng, 9);
    // a(x − p) = c(x − q)  ⇒  q = x − a(x − p)/c
    const rest = a * (x - p);
    if (rest % c !== 0) return null;
    const q = x - rest / c;
    // q = p would put the same bracket on both sides (7 · (x − 3) = 6 · (x − 3)): solved at a glance.
    if (q === 0 || q === p || Math.abs(q) > 12) return null;
    const k = a - c;
    const ap = a * p;
    const cq = c * q;
    return {
      text: `${a} · ${bracket(p)} = ${c} · ${bracket(q)}`,
      x,
      steps:
        `Roznásob obe zátvorky: ${linear(a, -ap)} = ${linear(c, -cq)}. ` +
        `Členy s neznámou prenes na ľavú stranu, čísla na pravú: ${xTerm(k)} = ${fmtNum(ap - cq)}` +
        (k === 1 ? '.' : `. Vydeľ číslom ${k}: x = ${fmtNum(x)}.`),
      mistakes: [(p - q) / k, (cq - ap) / k, ap - cq, x + 1],
      mistakeNote: 'Pri roznásobení zátvorky vynásob číslom pred zátvorkou oba členy v zátvorke. Pri prenášaní člena na druhú stranu zmeň jeho znamienko.',
      difficulty: 3,
    };
  });
}

export const rovnica: MathTemplate = {
  id: 'rovnica',
  title: 'Lineárna rovnica',
  topic: 'rovnice',
  params: 'riešenie x je celé číslo od −10 do 10; tvary a·x + b = c·x + d, a·(x − p) = c·x + d, a·(x − p) = c·(x − q)',
  constraints: 'koeficienty sa dopočítajú od riešenia; a ≠ c, takže rovnica má jediné riešenie',
  mistakes: 'chyba v znamienku pri prenášaní; nevynásobená zátvorka (len prvý člen); zabudnuté delenie koeficientom; opačné znamienko výsledku',
  variants: VARIANTS,
  generate(rng, type) {
    const kind = rng.pick([simple, oneBracket, oneBracket, twoBrackets]);
    const eq = kind(rng);
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const fallbacks = [eq.x + 1, eq.x - 1, eq.x + 2, eq.x - 2, -eq.x];
    return {
      // Non-breaking spaces keep the equation on one line in the app.
      prompt: fill(variant.text, { eq: eq.text.replace(/ /g, NBSP) }),
      correct: fmtNum(eq.x),
      distractors: [...eq.mistakes.filter(isWhole), ...fallbacks].map((v) => fmtNum(v)),
      explanation: `${eq.steps}${eq.steps.endsWith(`x = ${fmtNum(eq.x)}.`) ? '' : ` Riešenie: x = ${fmtNum(eq.x)}.`}`,
      commonMistake: eq.mistakeNote,
      difficulty: eq.difficulty,
    };
  },
};
