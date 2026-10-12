import { fill, fmtNum } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Numbers in the form a · 10ⁿ (1 ≤ a < 10), which the real test asks every year or two
 * (T9 2024, 2026): writing a large number in this form, its exponent, the number back without
 * the power, and which number lies between two powers of ten.
 */
interface SciVariant extends Variant {
  kind: 'zapis' | 'exponent' | 'naspat' | 'medzi';
}

const VARIANTS: SciVariant[] = [
  { id: 'zapis', kind: 'zapis', text: '{context} Ako zapíšeme číslo {big} v tvare a · 10ⁿ, kde 1 ≤ a < 10?', types: ['mc'] },
  {
    id: 'exponent',
    kind: 'exponent',
    text: '{context} Číslo {big} zapíšeme v tvare a · 10ⁿ, kde 1 ≤ a < 10. Aké číslo je exponent n?',
    types: ['open'],
  },
  { id: 'naspat', kind: 'naspat', text: 'Zapíš číslo {sci} bez mocniny desiatich.' },
  { id: 'medzi', kind: 'medzi', text: 'Ktoré z čísel je väčšie ako {low} a zároveň menšie ako {high}?', types: ['mc'] },
];

/** Contexts for {big} with realistic exponents: a sentence with the number, then the question. */
const CONTEXTS: { text: string; min: number; max: number }[] = [
  { text: 'Webovú stránku s predpoveďou počasia navštívilo za rok {big} ľudí.', min: 5, max: 7 },
  { text: 'Továreň vyrobila za rok {big} plastových vrchnákov.', min: 6, max: 8 },
  { text: 'Online hru si za prvý mesiac stiahlo {big} hráčov.', min: 4, max: 6 },
  { text: 'Do mestskej knižnice prišlo za desať rokov {big} návštevníkov.', min: 4, max: 5 },
];

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (n: number) => [...String(n)].map((c) => SUP[c]).join('');
/** "1,018 · 10⁷" */
const sci = (a: number, n: number) => `${fmtNum(a)} · 10${sup(n)}`;

/** 10³ … 10⁸ in words, for „medzi“. */
const NAMES: Record<number, string> = { 3: 'tisíc', 4: '10 tisíc', 5: '100 tisíc', 6: '1 milión', 7: '10 miliónov', 8: '100 miliónov' };

export const vedeckyZapis: MathTemplate = {
  id: 'vedecky-zapis',
  title: 'Zápis čísla v tvare a · 10ⁿ',
  topic: 'mocniny',
  params: 'a s 2–4 platnými ciframi, n = 3–8; „medzi“: hranice 10³ až 10⁸',
  constraints: '1 ≤ a < 10, posledná platná cifra nie je nula; číslo bez mocniny je celé',
  mistakes: 'exponent o jedno menší alebo väčší, exponent = počet núl na konci, k cifrám čísla a sa pripíše n núl',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    if (variant.kind === 'medzi') {
      const e = rng.int(3, 7);
      const k = rng.int(2, 9);
      const others = [e - 2, e - 1, e + 1, e + 2].filter((x) => x >= 1);
      return {
        prompt: fill(variant.text, { low: NAMES[e], high: NAMES[e + 1] }),
        correct: sci(k, e),
        distractors: rng.shuffle(others).map((o) => sci(rng.int(2, 9), o)),
        explanation: `${NAMES[e]} = 10${sup(e)} a ${NAMES[e + 1]} = 10${sup(e + 1)}. Medzi nimi sú čísla s exponentom n = ${e}, napríklad ${sci(k, e)} = ${fmtNum(k * 10 ** e)}.`,
        commonMistake: `Rozhoduje exponent: 10${sup(e)} = ${fmtNum(10 ** e)}. Číslo a (od 1 do 10) mení hodnotu len v rámci jedného rádu.`,
        difficulty: 2,
      };
    }
    // m with 2–4 digits, not ending in 0: a = 1,018 for m = 1018; the number is a · 10ⁿ.
    const ctx = rng.pick(CONTEXTS);
    const { m, digits, n } = retry(() => {
      const digits = rng.int(2, 4);
      const m = rng.int(10 ** (digits - 1), 10 ** digits - 1);
      const n = variant.kind === 'naspat' ? rng.int(3, 8) : rng.int(ctx.min, ctx.max);
      return m % 10 !== 0 && n >= digits - 1 ? { m, digits, n } : null;
    });
    const a = m / 10 ** (digits - 1);
    const big = m * 10 ** (n - digits + 1);
    const zeros = n - digits + 1;
    if (variant.kind === 'naspat') {
      const appended = m * 10 ** n; // the digits of a followed by n zeros
      return {
        prompt: fill(variant.text, { sci: sci(a, n) }),
        correct: fmtNum(big),
        distractors: [appended, big * 10, big / 10, big * 100].map((x) => fmtNum(x)),
        explanation: `Vynásobiť číslom 10${sup(n)} znamená posunúť desatinnú čiarku o ${n} miest doprava: ${fmtNum(a)} → ${fmtNum(big)}.`,
        commonMistake: `K cifrám ${m} sa nepripisuje ${n} núl – desatinná čiarka sa posúva o ${n} miest a ${digits - 1} z nich zaberú cifry za čiarkou.`,
        difficulty: 2,
      };
    }
    const context = fill(ctx.text, { big: fmtNum(big) });
    if (variant.kind === 'exponent') {
      return {
        prompt: fill(variant.text, { context, big: fmtNum(big) }),
        correct: String(n),
        distractors: [n - 1, n + 1, zeros, n + 2, n - 2].filter((x) => x > 0).map(String),
        explanation: `${fmtNum(big)} = ${sci(a, n)}: desatinnú čiarku posunieme o ${n} miest doľava, aby pred ňou zostala jedna cifra. Exponent je n = ${n}.`,
        commonMistake: `Exponent nie je počet núl na konci čísla (${zeros}). Je to počet miest, o ktoré sa posunie desatinná čiarka.`,
        difficulty: 2,
      };
    }
    return {
      prompt: fill(variant.text, { context, big: fmtNum(big) }),
      correct: sci(a, n),
      distractors: [sci(a, n - 1), sci(a, n + 1), sci(a, zeros), sci(a, n - 2), sci(a, n + 2)],
      explanation: `${fmtNum(big)} = ${sci(a, n)}: desatinnú čiarku posunieme o ${n} miest doľava, aby pred ňou zostala jedna cifra (1 ≤ a < 10).`,
      commonMistake: `Exponent nie je počet núl na konci čísla (${zeros}) – je to počet miest, o ktoré sa posunie desatinná čiarka (${n}).`,
      difficulty: 2,
    };
  },
};
