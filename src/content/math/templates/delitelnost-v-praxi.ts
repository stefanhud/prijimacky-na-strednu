import { fill, fmtNum } from '../../format';
import { clock } from '../expr';
import { lcm, range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * The least common multiple as one step of a longer task (2026-11-10): the topic had no task with
 * more than two steps. Here the multiple is only the start – how many times two events meet in a
 * given time (a unit conversion and a division with a remainder follow), and how many pupils there
 * are when the same number is left over in groups of two sizes. Our own contexts.
 */
interface DivVariant extends Variant {
  kind: 'svetla' | 'linky' | 'zvysok';
}

const VARIANTS: DivVariant[] = [
  {
    id: 'svetla',
    kind: 'svetla',
    text: 'Na výstražnom zariadení blikajú dve svetlá: prvé blikne každých {a} sekúnd, druhé každých {b} sekúnd. Práve teraz blikli obe naraz. Koľkokrát ešte bliknú obe naraz počas nasledujúcich {m} minút?',
  },
  {
    id: 'linky',
    kind: 'linky',
    text: 'Z konečnej zastávky odchádza autobus linky 1 každých {a} minút a autobus linky 2 každých {b} minút. O 6.00 odišli oba naraz. Koľkokrát ešte odídu oba naraz do {end}?',
  },
  {
    id: 'kruzok',
    kind: 'zvysok',
    text: 'Na krúžok chodí viac ako {lo} a menej ako {hi} žiakov. Keď ich vedúci rozdelí do skupín po {a}, {rest}. Keď ich rozdelí do skupín po {b}, znova {rest}. Koľko žiakov chodí na krúžok?',
  },
];

/** Periods (seconds or minutes) – at least 6, so the noun after them keeps one form („každých 9 sekúnd“). */
const PERIODS = [6, 8, 9, 10, 12, 15, 18, 20, 24, 25, 30, 36, 40, 45];
/** Group sizes whose least common multiple is small enough for a school club. */
const GROUPS: readonly (readonly [number, number])[] = [
  [3, 4],
  [3, 5],
  [4, 5],
  [4, 6],
  [4, 10],
  [6, 8],
  [6, 9],
  [5, 6],
  [3, 8],
  [4, 7],
  [5, 7],
  [6, 10],
];
/** Pupils left over – written out, the verb and the noun change with the count. */
export const LEFT_OVER: Record<number, string> = {
  1: 'zostane jeden žiak navyše',
  2: 'zostanú dvaja žiaci navyše',
  3: 'zostanú traja žiaci navyše',
};

/**
 * Two different periods with their least common multiple: neither is a multiple of the other and
 * they share a divisor, so the multiple is neither the larger period nor the product.
 */
function periods(rng: { pick<T>(items: readonly T[]): T }, max: number) {
  return retry(() => {
    const [a, b] = [rng.pick(PERIODS), rng.pick(PERIODS)];
    const l = lcm(a, b);
    return a < b && b % a !== 0 && l !== a * b && l >= 24 && l <= max ? { a, b, l } : null;
  });
}

export const delitelnostVPraxi: MathTemplate = {
  id: 'delitelnost-v-praxi',
  title: 'Najmenší spoločný násobok v úlohách: koľkokrát naraz, rovnaký zvyšok',
  topic: 'delitelnost',
  params:
    'svetlá: intervaly 6–45 sekúnd, 5–30 minút; autobusy: intervaly 8–45 minút, od 6.00 do 9.00–18.00; krúžok: skupiny po 3–10, navyše 1–3 žiaci, 13–45 žiakov',
  constraints:
    'žiadny interval nie je násobkom druhého a intervaly majú spoločného deliteľa (násobok nie je ich súčin); koniec sledovaného času nepadne presne na spoločný okamih (nedá sa pomýliť o jedno); počet žiakov je v danom rozmedzí jediný a väčší ako obe veľkosti skupín',
  mistakes:
    'súčin intervalov namiesto najmenšieho spoločného násobku; započítaný aj začiatok; nepremenené minúty na sekundy alebo hodiny na minúty; pri krúžku násobok bez žiakov navyše alebo číslo, ktoré spĺňa len jednu podmienku',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const num = (x: number) => fmtNum(x);

    if (variant.kind === 'zvysok') {
      const { a, b, l, r, n, lo, hi } = retry(() => {
        const [a, b] = rng.pick(GROUPS);
        const l = lcm(a, b);
        const r = rng.int(1, Math.min(3, a - 1));
        const n = l * rng.int(1, 2) + r;
        const lo = Math.floor((n - 1) / 5) * 5 - rng.pick([0, 5]);
        const hi = lo + rng.pick([10, 15, 20]);
        const fits = range(lo + 1, hi - 1).filter((x) => x % a === r && x % b === r);
        return n <= 45 && n < hi && lo >= b && fits.length === 1 ? { a, b, l, r, n, lo, hi } : null;
      });
      const between = range(lo + 1, hi - 1);
      const onlyA = between.find((x) => x % a === r && x !== n);
      const onlyB = between.find((x) => x % b === r && x !== n);
      return {
        prompt: fill(variant.text, { lo, hi, a, b, rest: LEFT_OVER[r] }),
        correct: num(n),
        distractors: [n - r, onlyA, onlyB, n + 1, n - 1, n + 2, n - 2]
          .filter((x): x is number => x !== undefined && x !== n && x > 0)
          .map(num),
        explanation:
          `Bez žiakov, ktorí zostali navyše, by sa počet dal rozdeliť po ${a} aj po ${b}, bol by teda násobkom čísla n(${a}; ${b}) = ${l}: ${l}, ${2 * l}, ${3 * l}, … ` +
          `Skutočný počet je o ${r} väčší: ${l + r}, ${2 * l + r}, ${3 * l + r}, … Medzi ${lo} a ${hi} leží len ${n}.`,
        commonMistake: `${n - r} sa dá rozdeliť do skupín po ${a} aj po ${b} bezo zvyšku – žiaci navyše by nezostali. A číslo, ktoré vyhovuje len jednej veľkosti skupín, nestačí.`,
        difficulty: 3,
      };
    }

    if (variant.kind === 'svetla') {
      const { a, b, l, m } = retry(() => {
        const p = periods(rng, 180);
        const m = rng.pick([5, 10, 15, 20, 30]);
        return (m * 60) % p.l !== 0 && Math.floor((m * 60) / p.l) >= 3 ? { ...p, m } : null;
      });
      const total = m * 60;
      const answer = Math.floor(total / l);
      return {
        prompt: fill(variant.text, { a, b, m }),
        correct: num(answer),
        distractors: [answer + 1, Math.floor(total / (a * b)), Math.floor(total / b), Math.floor(total / a), answer - 1, answer + 2].filter((x) => x > 0 && x !== answer).map(num),
        explanation:
          `Obe svetlá bliknú naraz vždy po n(${a}; ${b}) = ${l} sekundách. ${m} minút je ${m} · 60 = ${num(total)} sekúnd. ` +
          `${num(total)} : ${l} = ${answer}, zvyšok ${total % l} – naraz bliknú ešte ${answer}-krát, naposledy po ${num(answer * l)} sekundách.`,
        commonMistake: `Spoločné bliknutie neprichádza po ${a} · ${b} = ${num(a * b)} sekundách, ale už po najmenšom spoločnom násobku (${l} s). Terajšie bliknutie sa nepočíta – pýtame sa, koľkokrát bliknú ešte.`,
        difficulty: 3,
      };
    }

    const { a, b, l, hours } = retry(() => {
      const p = periods(rng, 180);
      const hours = rng.pick([3, 4, 6, 8, 10, 12]);
      return (hours * 60) % p.l !== 0 && Math.floor((hours * 60) / p.l) >= 2 && p.a >= 8 ? { ...p, hours } : null;
    });
    const total = hours * 60;
    const answer = Math.floor(total / l);
    const end = clock((6 + hours) * 60);
    return {
      prompt: fill(variant.text, { a, b, end }),
      correct: num(answer),
      distractors: [answer + 1, Math.floor(total / (a * b)), Math.floor(total / b), Math.floor(total / a), answer - 1, answer + 2].filter((x) => x > 0 && x !== answer).map(num),
      explanation:
        `Oba autobusy odídu naraz vždy po n(${a}; ${b}) = ${l} minútach. Od 6.00 do ${end} je to ${hours} · 60 = ${num(total)} minút. ` +
        `${num(total)} : ${l} = ${answer}, zvyšok ${total % l} – naraz odídu ešte ${answer}-krát, naposledy o ${clock(360 + answer * l)}.`,
      commonMistake: `Spoločný odchod neprichádza po ${a} · ${b} = ${num(a * b)} minútach, ale už po najmenšom spoločnom násobku (${l} min). Odchod o 6.00 sa nepočíta – pýtame sa, koľkokrát odídu ešte.`,
      difficulty: 3,
    };
  },
};
