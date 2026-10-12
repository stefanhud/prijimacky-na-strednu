import { clean, fill, fmtNum, isInt } from '../../format';
import type { NumberLine } from '../../types';
import { NOUNS, withCount } from '../../forms';
import { range, type Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * The number line and the order of numbers (T9 2023, 2026 ask it): the number at a point when
 * only two ticks are numbered, which statement about a number a is true from where a lies, and
 * decimals, a fraction and a percentage in order.
 */
interface LineVariant extends Variant {
  kind: 'bod' | 'pravdive' | 'nepravdive' | 'poradie';
}

const VARIANTS: LineVariant[] = [
  { id: 'bod', kind: 'bod', text: 'Číselná os je rozdelená na zhodné dieliky. Aké číslo je obrazom bodu A?' },
  { id: 'pravdive', kind: 'pravdive', text: 'Na číselnej osi je vyznačený obraz čísla a. Ktoré z tvrdení je pravdivé?', types: ['mc'] },
  { id: 'nepravdive', kind: 'nepravdive', text: 'Na číselnej osi je vyznačený obraz čísla a. Ktoré z tvrdení je nepravdivé?', types: ['mc'] },
  { id: 'poradie', kind: 'poradie', text: 'V ktorej možnosti sú čísla usporiadané od najmenšieho po najväčšie?', types: ['mc'] },
];

/** A statement „lhs op rhs“ about a, with both sides as functions of a. */
interface Claim {
  text: string;
  left: (a: number) => number;
  right: (a: number) => number;
  op: '<' | '>';
}

const CLAIMS: Claim[] = [
  { text: 'a > 0', left: (a) => a, right: () => 0, op: '>' },
  { text: 'a < −1', left: (a) => a, right: () => -1, op: '<' },
  { text: 'a > 1', left: (a) => a, right: () => 1, op: '>' },
  { text: 'a² > a', left: (a) => a * a, right: (a) => a, op: '>' },
  { text: 'a² < a', left: (a) => a * a, right: (a) => a, op: '<' },
  { text: 'a² > 1', left: (a) => a * a, right: () => 1, op: '>' },
  { text: 'a² < 1', left: (a) => a * a, right: () => 1, op: '<' },
  { text: '−a > 0', left: (a) => -a, right: () => 0, op: '>' },
  { text: '−a > 1', left: (a) => -a, right: () => 1, op: '>' },
  { text: 'a³ < 0', left: (a) => a ** 3, right: () => 0, op: '<' },
  { text: 'a + 1 > 0', left: (a) => a + 1, right: () => 0, op: '>' },
  { text: 'a − 1 > 0', left: (a) => a - 1, right: () => 0, op: '>' },
  { text: '2 · a < a', left: (a) => 2 * a, right: (a) => a, op: '<' },
  { text: 'a : 2 > a', left: (a) => a / 2, right: (a) => a, op: '>' },
];

const holds = (c: Claim, a: number) => (c.op === '<' ? c.left(a) < c.right(a) : c.left(a) > c.right(a));

/** Points a can be at: between two ticks of the line −2 … 2 with ticks every 0,5. */
const POSITIONS = [-1.7, -1.3, -0.8, -0.3, 0.3, 0.8, 1.3, 1.7];

/** Steps of the ticks, and how far apart the two numbered ticks are. */
const STEPS = [0.1, 0.2, 0.25, 0.5, 2, 2.5, 5, 20];

interface Fraction {
  num: number;
  den: number;
}
const FRACTIONS: Fraction[] = [
  { num: 1, den: 2 },
  { num: 3, den: 4 },
  { num: 2, den: 5 },
  { num: 3, den: 5 },
  { num: 4, den: 5 },
  { num: 3, den: 8 },
  { num: 5, den: 8 },
  { num: 7, den: 10 },
  { num: 2, den: 3 },
  { num: 1, den: 3 },
];

/** One number to put in order: how it is written and its value. */
interface Shown {
  text: string;
  value: number;
  /** A decimal written with three places (compared wrongly by its number of digits). */
  long?: boolean;
  /** Value when the percentage is read as a plain number. */
  plain: number;
}

function orderSet(rng: Rng): Shown[] {
  return retry(() => {
    // With the trap the longer decimal is the smaller one (0,705 < 0,75); without it, the larger.
    const trap = rng.chance(0.6);
    const base = rng.int(30, 80) / 100;
    const d2 = clean(base);
    const d3 = clean(base + (trap ? -1 : 1) * (rng.int(0, 4) / 100 + rng.int(1, 9) / 1000));
    const f = rng.pick(FRACTIONS);
    const pct = Math.round((base + rng.int(-8, 8) / 100) * 100);
    const items: Shown[] = [
      { text: fmtNum(d2), value: d2, plain: d2 },
      { text: fmtNum(d3), value: d3, plain: d3, long: true },
      { text: `${f.num}/${f.den}`, value: f.num / f.den, plain: f.num / f.den },
      { text: `${pct} %`, value: pct / 100, plain: pct },
    ];
    const values = items.map((i) => i.value).sort((a, b) => a - b);
    const gaps = values.slice(1).map((v, i) => v - values[i]);
    const ok = d3 > 0 && d3 < 1 && pct > 0 && pct < 100 && !isInt(d2 * 10) && gaps.every((g) => g >= 0.004);
    return ok ? rng.shuffle(items) : null;
  });
}

export const ciselnaOs: MathTemplate = {
  id: 'ciselna-os',
  title: 'Číselná os a usporiadanie čísel',
  topic: 'desatinne-cisla',
  params:
    'bod: os so 6–10 dielikmi po 0,1 až 20, očíslované sú len dva dieliky 2–5 dielikov od seba; tvrdenia: os od −2 po 2 s dielikmi po 0,5, číslo a medzi dvoma dielikmi; poradie: desatinné číslo s 2 a s 3 desatinnými miestami, zlomok a percentá medzi 0 a 1',
  constraints:
    'bod A nie je na očíslovanom dieliku; pri tvrdeniach rozhoduje o pravdivosti len úsek, v ktorom a leží (overené pre celý úsek); pri poradí sú čísla navzájom vzdialené aspoň o 0,004 a porovnanie cifier za čiarkou (0,705 > 0,75) dá iné poradie',
  mistakes:
    'bod: dielik = 1, počítané čiarky namiesto dielikov, posun o jeden dielik; tvrdenia: a² je vždy väčšie ako a, −a je vždy záporné; poradie: dlhšie desatinné číslo je väčšie, percentá ako celé číslo, zámena dvoch blízkych čísel',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'bod': {
        const { s, k, i1, g, j, min } = retry(() => {
          const s = rng.pick(STEPS);
          const k = rng.int(6, 10);
          const g = rng.int(2, 5);
          const i1 = rng.int(0, k - g);
          // The numbered ticks are multiples of g · s, as on a real ruler.
          const label1 = clean(g * s * rng.int(-3, 3));
          const min = clean(label1 - i1 * s);
          const j = rng.int(0, k);
          return j !== i1 && j !== i1 + g ? { s, k, i1, g, j, min } : null;
        });
        const at = (i: number) => clean(min + i * s);
        const answer = at(j);
        const [l1, l2] = [at(i1), at(i1 + g)];
        const line: NumberLine = { min, max: at(k), step: s, labels: [l1, l2], points: [{ at: answer, label: 'A' }] };
        const ticksWrong = clean(l1 + ((j - i1) * (l2 - l1)) / (g + 1));
        return {
          prompt: variant.text,
          correct: fmtNum(answer),
          distractors: [l1 + (j - i1), ticksWrong, answer + s, answer - s, g > 2 ? l1 + ((j - i1) * (l2 - l1)) / (g - 1) : answer + 2 * s]
            .map(clean)
            .filter((x) => x !== answer && isInt(x * 1000))
            .map((x) => fmtNum(x)),
          explanation: `Úsek od ${fmtNum(l1)} po ${fmtNum(l2)} je rozdelený na ${withCount(g, NOUNS.dielik)}, jeden dielik je teda (${fmtNum(l2)} − ${l1 < 0 ? `(${fmtNum(l1)})` : fmtNum(l1)}) : ${g} = ${fmtNum(s)}. Bod A je o ${withCount(Math.abs(j - i1), NOUNS.dielik)} ${j > i1 ? 'vpravo' : 'vľavo'} od čísla ${fmtNum(l1)}: ${fmtNum(l1)} ${j > i1 ? '+' : '−'} ${Math.abs(j - i1)} · ${fmtNum(s)} = ${fmtNum(answer)}.`,
          commonMistake: 'Počítaj dieliky (medzery medzi čiarkami), nie čiarky – a veľkosť jedného dielika zisti z dvoch očíslovaných čísel.',
          difficulty: 2,
          numberLine: line,
        };
      }
      case 'pravdive':
      case 'nepravdive': {
        const wantTrue = variant.kind === 'pravdive';
        const { a, pick } = retry(() => {
          const a = rng.pick(POSITIONS);
          const lo = Math.floor(a * 2) / 2;
          const samples = range(1, 9).map((i) => lo + (i * 0.5) / 10);
          // Only statements whose truth is the same anywhere in the gap where a lies.
          const decided = CLAIMS.filter((c) => samples.every((x) => holds(c, x) === holds(c, samples[0])));
          const yes = decided.filter((c) => holds(c, a));
          const no = decided.filter((c) => !holds(c, a));
          const [one, many] = wantTrue ? [yes, no] : [no, yes];
          if (!one.length || many.length < 3) return null;
          return { a, pick: [rng.pick(one), ...rng.shuffle(many).slice(0, 3)] };
        });
        const lo = Math.floor(a * 2) / 2;
        // The drawn point itself: a is about −1,7 (its square and cube have few decimals).
        const sample = a;
        const line: NumberLine = { min: -2, max: 2, step: 0.5, labels: [-2, -1, 0, 1, 2], points: [{ at: a, label: 'a' }] };
        const check = (c: Claim) => `„${c.text}“: ${fmtNum(clean(c.left(sample)))} ${c.op} ${fmtNum(clean(c.right(sample)))} ${holds(c, sample) ? 'platí' : 'neplatí'}`;
        return {
          prompt: variant.text,
          correct: pick[0].text,
          distractors: pick.slice(1).map((c) => c.text),
          explanation: `Číslo a leží medzi ${fmtNum(lo)} a ${fmtNum(lo + 0.5)}. Overíme tvrdenia pre číslo z tohto úseku, napríklad a = ${fmtNum(sample)} (pre ostatné čísla z úseku vyjde to isté): ${pick.map(check).join('; ')}. ${wantTrue ? 'Pravdivé' : 'Nepravdivé'} je tvrdenie „${pick[0].text}“.`,
          commonMistake:
            a > 0 && a < 1
              ? 'Pre číslo medzi 0 a 1 je a² menšie ako a (napríklad 0,5² = 0,25).'
              : a < 0
                ? 'Pre záporné číslo a je −a kladné a a² je kladné.'
                : 'Over každé tvrdenie dosadením čísla z úseku, v ktorom a leží.',
          difficulty: 3,
          numberLine: line,
        };
      }
      default: {
        const items = orderSet(rng);
        const by = (key: (s: Shown) => number) => [...items].sort((a, b) => key(a) - key(b));
        const show = (xs: Shown[]) => xs.map((s) => s.text).join(' < ');
        const sorted = by((s) => s.value);
        // Two neighbours swapped – each of the three pairs, closest first.
        const swaps = [0, 1, 2]
          .sort((i, j) => sorted[i + 1].value - sorted[i].value - (sorted[j + 1].value - sorted[j].value))
          .map((i) => {
            const xs = [...sorted];
            [xs[i], xs[i + 1]] = [xs[i + 1], xs[i]];
            return xs;
          });
        const decimal = (s: Shown) => {
          if (!s.text.includes('/') && !s.text.includes('%')) return null;
          const rounded = Math.round(s.value * 1000) / 1000;
          return `${s.text} ${isInt(s.value * 1000) ? '=' : '≐'} ${fmtNum(rounded)}`;
        };
        // Longer decimals taken as larger: the three-place decimal moves to the end of the decimals.
        const long = items.find((s) => s.long)!;
        const naive = sorted.filter((s) => s !== long);
        naive.splice(naive.findLastIndex((s) => !s.text.includes('/') && !s.text.includes('%')) + 1, 0, long);
        return {
          prompt: variant.text,
          correct: show(sorted),
          distractors: [show(naive), show(by((s) => s.plain)), show(swaps[0]), show([...sorted].reverse()), ...swaps.slice(1).map(show)],
          explanation: `Zlomok a percentá zapíšeme ako desatinné čísla: ${items
            .map(decimal)
            .filter(Boolean)
            .join('; ')}. Desatinné čísla porovnávame rád po ráde: najprv desatiny, potom stotiny, tisíciny. Poradie: ${show(sorted)}.`,
          commonMistake: 'Desatinné číslo s viac ciframi nemusí byť väčšie: 0,705 < 0,75, lebo v stotinách je 0 < 5. Zlomky a percentá najprv zapíš ako desatinné čísla.',
          difficulty: 3,
        };
      }
    }
  },
};
