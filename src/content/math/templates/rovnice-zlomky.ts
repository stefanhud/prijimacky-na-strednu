import { fill, fmtNum } from '../../format';
import { lcm, type Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Linear equations with a fraction or decimal coefficients, as in the real test (T9 2024, 2025),
 * besides the integer ones of `rovnica`. The solution is a whole number; the equation is built
 * from it, so it is always computed, never typed.
 */
interface EqVariant extends Variant {
  kind: 'zlomok' | 'desatinne' | 'sucet';
}

const VARIANTS: EqVariant[] = [
  { id: 'zlomok', kind: 'zlomok', text: 'Vyrieš rovnicu {eq}.', types: ['open'] },
  { id: 'zlomok-mc', kind: 'zlomok', text: 'Ktoré číslo je riešením rovnice {eq}?', types: ['mc'] },
  { id: 'desatinne', kind: 'desatinne', text: 'Vyrieš rovnicu {eq}.', types: ['open'] },
  { id: 'desatinne-mc', kind: 'desatinne', text: 'Ktoré číslo je riešením rovnice {eq}?', types: ['mc'] },
  { id: 'sucet', kind: 'sucet', text: 'Nájdi číslo x, pre ktoré platí {eq}.' },
];

const NO_SOLUTION = 'Rovnica nemá riešenie.';

/** " + 5", " − 3" */
const signed = (n: number, decimals = false) => (n < 0 ? ` − ${fmtNum(-n)}` : ` + ${fmtNum(n)}`) + (decimals ? '' : '');
/** "3x", "x", "0,5x" */
const coef = (a: number) => (a === 1 ? 'x' : `${fmtNum(a)}x`);

interface Built {
  eq: string;
  x: number;
  wrong: number[];
  steps: string;
  mistake: string;
}

function fractionEquation(rng: Rng): Built {
  return retry(() => {
    const x = rng.int(-6, 10);
    const c = rng.int(2, 5);
    const a = rng.int(2, 9);
    const d = rng.int(1, 5);
    const e = rng.int(-9, 9);
    const b = c * (d * x + e) - a * x;
    if (a === c * d || e === 0 || b === 0 || Math.abs(b) > 40 || x === 0) return null;
    const eq = `(${coef(a)}${signed(b)})/${c} = ${coef(d)}${signed(e)}`;
    // Typical mistake: only the left side multiplied by c → a·x + b = d·x + e.
    const forgot = a !== d && (e - b) % (a - d) === 0 ? (e - b) / (a - d) : null;
    const wrong = [forgot, -x, x + 1, (c * e - b) / (a + c * d), x * c].filter((v): v is number => v !== null && Number.isInteger(v));
    return {
      eq,
      x,
      wrong,
      steps: `Obe strany vynásobíme číslom ${c}: ${coef(a)}${signed(b)} = ${coef(c * d)}${signed(c * e)}. Potom ${fmtNum(a - c * d)}x = ${fmtNum(c * e - b)}, teda x = ${fmtNum(x)}.`,
      mistake: `Číslom ${c} treba vynásobiť obe strany rovnice – aj ${coef(d)}${signed(e)}, nielen ľavú stranu.`,
    };
  });
}

function decimalEquation(rng: Rng): Built {
  return retry(() => {
    const x = rng.int(-6, 8);
    const k = rng.pick([0.1, 0.2, 0.5]);
    const a = rng.int(2, 9);
    const b = rng.int(-9, 9);
    const m = Math.round((k * a + rng.pick([-0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.4])) * 10) / 10;
    const n = Math.round((k * (a * x + b) - m * x) * 100) / 100;
    if (b === 0 || m <= 0 || x === 0 || Math.abs(n) < 0.05 || Math.abs(n * 10 - Math.round(n * 10)) > 1e-9) return null;
    const eq = `${fmtNum(k)} · (${coef(a)}${signed(b)}) = ${coef(m)}${signed(n)}`;
    // Typical mistake: k multiplies only a·x → k·a·x + b = m·x + n.
    const ka = Math.round(k * a * 10) / 10;
    const forgotX = ka !== m ? (n - b) / (ka - m) : null;
    const forgot = forgotX !== null && Number.isInteger(Math.round(forgotX * 1e6) / 1e6) ? Math.round(forgotX) : null;
    const wrong = [forgot, -x, x + 1, x - 1, x * 10].filter((v): v is number => v !== null);
    return {
      eq,
      x,
      wrong,
      steps: `Roznásobíme zátvorku: ${coef(ka)}${signed(Math.round(k * b * 10) / 10)} = ${coef(m)}${signed(n)}. Potom ${fmtNum(Math.round((ka - m) * 10) / 10)}x = ${fmtNum(Math.round((n - k * b) * 100) / 100)}, teda x = ${fmtNum(x)}. (Pomôže aj vynásobiť celú rovnicu číslom 10.)`,
      mistake: `Číslom ${fmtNum(k)} treba vynásobiť oba členy v zátvorke, aj ${fmtNum(b)}.`,
    };
  });
}

function sumEquation(rng: Rng): Built {
  return retry(() => {
    const p = rng.int(2, 6);
    const q = rng.int(2, 6);
    if (p >= q) return null;
    const L = lcm(p, q);
    const x = L * rng.int(1, 6);
    const r = x / p + x / q;
    if (x === r) return null;
    const eq = `x/${p} + x/${q} = ${fmtNum(r)}`;
    const wrong = [r * (p + q), r * p * q, (r * (p + q)) / 2, r * 2, x + L, x / 2].filter((v) => Number.isInteger(v) && v > 0);
    return {
      eq,
      x,
      wrong,
      steps: `Spoločný menovateľ je ${L}: ${L / p}x/${L} + ${L / q}x/${L} = ${fmtNum(r)}, teda ${(L / p + L / q)}x = ${fmtNum(r * L)} a x = ${fmtNum(x)}.`,
      mistake: `x/${p} + x/${q} nie je x/${p + q}. Zlomky treba najprv previesť na spoločného menovateľa ${L}.`,
    };
  });
}

export const rovniceZlomky: MathTemplate = {
  id: 'rovnice-zlomky',
  title: 'Rovnice so zlomkom a desatinnými číslami',
  topic: 'rovnice',
  params:
    'zlomok: (ax + b)/c = dx + e, c = 2–5; desatinné: k · (ax + b) = mx + n, k = 0,1; 0,2; 0,5; súčet: x/p + x/q = r, p < q ≤ 6',
  constraints: 'riešenie je celé číslo (zlomok a desatinné od −6 do 10, súčet kladné), rovnica má práve jedno riešenie',
  mistakes:
    'zlomok: číslom c sa vynásobí len ľavá strana; desatinné: k sa vynásobí len prvý člen v zátvorke; súčet: x/p + x/q = x/(p + q); chyba v znamienku',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const built = variant.kind === 'zlomok' ? fractionEquation(rng) : variant.kind === 'desatinne' ? decimalEquation(rng) : sumEquation(rng);
    const wrong = built.wrong.filter((v) => v !== built.x).map((v) => fmtNum(v));
    return {
      prompt: fill(variant.text, { eq: built.eq }),
      correct: fmtNum(built.x),
      // „Rovnica nemá riešenie.“ only sometimes, so it doesn't become the option that is never right.
      distractors: rng.chance(0.35) ? [...wrong.slice(0, 2), NO_SOLUTION, ...wrong.slice(2)] : [...wrong, NO_SOLUTION],
      explanation: built.steps,
      commonMistake: built.mistake,
      difficulty: variant.kind === 'sucet' ? 2 : 3,
    };
  },
};
