import { fill, fmtNum, fmtUnit } from '../../format';
import { NOUNS, withCount } from '../../forms';
import type { Difficulty } from '../../types';
import { noWrap } from '../expr';
import { gcd, lcm, type Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface ZlomkyVariant extends Variant {
  kind: 'arith' | 'of';
  unit?: string;
}

const VARIANTS: ZlomkyVariant[] = [
  { id: 'vypocitaj', text: 'Vypočítaj {expr}. Výsledok zapíš ako zlomok v základnom tvare.', types: ['open'], kind: 'arith' },
  { id: 'ktory-zlomok', text: 'Ktorý zlomok je výsledkom {expr}?', types: ['mc'], kind: 'arith' },
  { id: 'kolko-je', text: 'Koľko je {expr}?', types: ['mc'], kind: 'arith' },
  { id: 'ziaci', text: 'Školu navštevuje {n} žiakov. Na nejaký krúžok chodí {frac} z nich. Koľko žiakov chodí na krúžok?', kind: 'of' },
  { id: 'kniha', text: 'Kniha má {pages}. Jakub už prečítal {frac} knihy. Koľko strán už prečítal?', kind: 'of' },
  { id: 'cesta', text: 'Cesta na chatu meria {km}. Prvý deň prešli {frac} cesty. Koľko kilometrov prešli prvý deň?', kind: 'of', unit: 'km' },
];

interface Fraction {
  num: number;
  den: number;
}

const reduce = (num: number, den: number): Fraction => {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
};
const show = (f: Fraction) => `${f.num}/${f.den}`;
const value = (f: Fraction) => f.num / f.den;

type Op = '+' | '−' | '·' | ':';

function arithmetic(rng: Rng): {
  expr: string;
  result: Fraction;
  wrong: Fraction[];
  steps: string;
  mistake: string;
  difficulty: Difficulty;
} {
  return retry(() => {
    const op = rng.pick<Op>(['+', '−', '·', ':']);
    const b = rng.int(2, 12);
    const d = rng.int(2, 12);
    const a = rng.int(1, b - 1);
    const c = rng.int(1, d - 1);
    if (gcd(a, b) !== 1 || gcd(c, d) !== 1 || (a === c && b === d)) return null;
    let result: Fraction;
    if (op === '+') result = reduce(a * d + c * b, b * d);
    else if (op === '−') result = reduce(a * d - c * b, b * d);
    else if (op === '·') result = reduce(a * c, b * d);
    else result = reduce(a * d, b * c);
    if (result.num <= 0 || result.den === 1 || result.den > 60 || result.num > 100) return null;

    const expr = `${a}/${b} ${op} ${c}/${d}`;
    const L = lcm(b, d);
    let steps: string;
    let wrong: Fraction[];
    let mistake: string;
    if (op === '+' || op === '−') {
      const n1 = (a * L) / b;
      const n2 = (c * L) / d;
      const raw = op === '+' ? n1 + n2 : n1 - n2;
      const rawText = `${raw}/${L}`;
      steps =
        `Spoločný menovateľ je ${L}: ${a}/${b} = ${n1}/${L} a ${c}/${d} = ${n2}/${L}. ` +
        `${op === '+' ? 'Súčet' : 'Rozdiel'}: ${n1}/${L} ${op} ${n2}/${L} = ${rawText}${rawText === show(result) ? '' : ` = ${show(result)}`}.`;
      wrong =
        op === '+'
          ? [reduce(a + c, b + d), reduce(a * c, b * d), reduce(a + c, b * d)]
          : [reduce(a - c, b - d), reduce(a * d + c * b, b * d), reduce(a - c, b * d)];
      mistake = 'Zlomky s rôznymi menovateľmi najprv uprav na spoločného menovateľa. Čitatele a menovatele sa nesčítavajú zvlášť.';
    } else if (op === '·') {
      steps = `Čitateľ násobíme čitateľom a menovateľ menovateľom: (${a} · ${c})/(${b} · ${d}) = ${a * c}/${b * d}${a * c === result.num ? '' : ` = ${show(result)}`}.`;
      wrong = [reduce(a * d, b * c), reduce(a + c, b + d), reduce(a * c, b + d)];
      mistake = 'Pri násobení zlomkov netreba spoločného menovateľa – násobí sa čitateľ čitateľom a menovateľ menovateľom.';
    } else {
      steps = `Delíme tak, že násobíme prevrátenou hodnotou deliteľa: ${a}/${b} · ${d}/${c} = ${a * d}/${b * c}${a * d === result.num && b * c === result.den ? '' : ` = ${show(result)}`}.`;
      wrong = [reduce(a * c, b * d), reduce(b * c, a * d), reduce(a + d, b + c)];
      mistake = 'Pri delení prevráť druhý zlomok (deliteľa), nie prvý, a potom násob.';
    }
    const difficulty: Difficulty = op === '·' ? 1 : op === ':' ? 3 : 2;
    return { expr, result, wrong, steps, mistake, difficulty };
  });
}

export const zlomky: MathTemplate = {
  id: 'zlomky',
  title: 'Počítanie so zlomkami',
  topic: 'zlomky',
  params: 'menovatele 2–12, pravé zlomky v základnom tvare; sčítanie, odčítanie, násobenie, delenie; zlomok z čísla (žiaci, strany, kilometre)',
  constraints: 'výsledok je kladný zlomok v základnom tvare, ktorý nie je celé číslo (najviac 100/60); pri zlomku z čísla vyjde celé číslo',
  mistakes: 'sčítané čitatele aj menovatele; zlá operácia; prevrátený nesprávny zlomok; pri zlomku z čísla len delenie menovateľom',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    if (variant.kind === 'arith') {
      const t = arithmetic(rng);
      const { num, den } = t.result;
      const fallbacks = [reduce(den, num), ...[1, 2, 3, 4].flatMap((k) => [reduce(num + k, den), reduce(num, den + k), reduce(num * k + 1, den * k)])];
      return {
        prompt: fill(variant.text, { expr: noWrap(t.expr) }),
        correct: show(t.result),
        distractors: [...t.wrong, ...fallbacks]
          .filter((f) => f.num > 0 && f.den > 1 && Number.isFinite(value(f)) && Math.abs(value(f) - value(t.result)) > 1e-9)
          .map(show),
        explanation: t.steps,
        commonMistake: t.mistake,
        difficulty: t.difficulty,
        answerKind: 'fraction',
      };
    }

    const { n, a, b } = retry(() => {
      const b = rng.int(3, 9);
      const a = rng.int(2, b - 1);
      if (gcd(a, b) !== 1) return null;
      const n = b * rng.int(variant.unit ? 20 : 15, variant.unit ? 80 : 90);
      return { n, a, b };
    });
    const answer = (n * a) / b;
    const u = (x: number) => (variant.unit ? fmtUnit(x, variant.unit) : fmtNum(x));
    const candidates = [n / b, (n * b) / a, n - answer, n * a, answer + n / b];
    return {
      prompt: fill(variant.text, { n, frac: `${a}/${b}`, pages: withCount(n, NOUNS.strana), km: fmtUnit(n, 'km') }),
      correct: u(answer),
      distractors: candidates.filter((x) => Number.isInteger(x) && x > 0).map(u),
      explanation: `${a}/${b} z čísla ${fmtNum(n)}: najprv vydeľ menovateľom, ${fmtNum(n)} : ${b} = ${fmtNum(n / b)}, potom vynásob čitateľom, ${fmtNum(n / b)} · ${a} = ${fmtNum(answer)}.`,
      commonMistake: `Výsledok ${fmtNum(n / b)} je len 1/${b}. Treba ho ešte vynásobiť čitateľom ${a}.`,
      difficulty: 1,
      unit: variant.unit,
    };
  },
};
