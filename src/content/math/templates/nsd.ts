import { fill, fmtNum, fmtUnit } from '../../format';
import { gcd, lcm, range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

/**
 * Greatest common divisor in practice: as many equal bunches as possible, the largest square tile,
 * the longest equal pieces, and how many of one kind go into each package.
 * Counts are at least 5, so the nouns after them keep one form ("ruží", "tulipánov").
 */
const VARIANTS: Variant[] = [
  {
    id: 'kytice',
    text: 'Kvetinárka má {a} ruží a {b} tulipánov. Chce z nich uviazať čo najviac rovnakých kytíc tak, aby jej žiadny kvet nezostal. Koľko kytíc uviaže?',
  },
  {
    id: 'dlazdice',
    text: 'Podlaha chodby má tvar obdĺžnika s rozmermi {a} a {b}. Chceme ju vydláždiť čo najväčšími štvorcovými dlaždicami rovnakej veľkosti bez rezania. Aká dlhá je strana jednej dlaždice v centimetroch?',
  },
  {
    id: 'stuhy',
    text: 'Dve stuhy sú dlhé {a} a {b}. Chceme ich rozstrihať na rovnako dlhé kúsky čo najväčšej dĺžky tak, aby nič nezostalo. Aký dlhý bude jeden kúsok v centimetroch?',
  },
  {
    id: 'balicky',
    text: 'Na školský výlet kúpili {a} jabĺk a {b} hrušiek. Rozdelia ich do čo najväčšieho počtu rovnakých balíčkov tak, aby nič nezostalo. Koľko jabĺk bude v jednom balíčku?',
  },
];

/** Largest divisor of n smaller than n (n > 1). */
const largestProperDivisor = (n: number) => range(1, n - 1).filter((d) => n % d === 0).pop() ?? 1;

export const nsd: MathTemplate = {
  id: 'nsd',
  title: 'Najväčší spoločný deliteľ v praxi',
  topic: 'delitelnost',
  params:
    'kytice a balíčky: NSD 3–12, počty 10–120; dlaždice: NSD 20–60 cm (po 5), rozmery do 600 cm; stuhy: NSD 6–30 cm, dĺžky do 300 cm',
  constraints: 'obe čísla sú násobky NSD s nesúdeliteľnými podielmi 2–9 (rôznymi); počty sú aspoň 5',
  mistakes: 'najmenší spoločný násobok namiesto deliteľa; menší spoločný deliteľ; rozdiel čísel; pri balíčkoch počet balíčkov namiesto počtu jabĺk',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const [gMin, gMax, gStep, max] =
      variant.id === 'dlazdice' ? [20, 60, 5, 600] : variant.id === 'stuhy' ? [6, 30, 1, 300] : [3, 12, 1, 120];
    const { g, x, y } = retry(() => {
      const g = rng.pick(range(gMin, gMax, gStep));
      const x = rng.int(2, 9);
      const y = rng.int(2, 9);
      if (x === y || gcd(x, y) !== 1 || g * x > max || g * y > max || g * x < 10 || g * y < 10) return null;
      return { g, x, y };
    });
    const a = g * x;
    const b = g * y;
    const cm = (v: number) => fmtUnit(v, 'cm');
    const smaller = largestProperDivisor(g);

    if (variant.id === 'balicky') {
      return {
        prompt: fill(variant.text, { a, b }),
        correct: fmtNum(x),
        distractors: [g, y, a / smaller, x + 1, x - 1].filter((v) => v > 0).map((v) => fmtNum(v)),
        explanation: `Najväčší počet balíčkov je NSD(${a}, ${b}) = ${g}. Počet jabĺk v jednom balíčku: ${a} : ${g} = ${x} (počet hrušiek: ${b} : ${g} = ${y}).`,
        commonMistake: `NSD(${a}, ${b}) = ${g} je počet balíčkov. Otázka sa pýta, koľko jabĺk bude v jednom balíčku: ${a} : ${g}.`,
        difficulty: 3,
      };
    }
    const show = variant.id === 'kytice' ? (v: number) => fmtNum(v) : cm;
    return {
      prompt: fill(variant.text, { a: variant.id === 'kytice' ? a : cm(a), b: variant.id === 'kytice' ? b : cm(b) }),
      correct: show(g),
      distractors: [lcm(a, b), smaller, Math.abs(a - b), Math.min(a, b), g * 2].filter((v) => v !== g && v > 0).map(show),
      explanation: `Hľadáme najväčšie číslo, ktorým sa dá vydeliť ${a} aj ${b}: ${a} = ${g} · ${x}, ${b} = ${g} · ${y}, teda NSD(${a}, ${b}) = ${g}.`,
      commonMistake: `${fmtNum(lcm(a, b))} je najmenší spoločný násobok – ten sa hodí, keď hľadáme, kedy sa niečo opäť stretne. Tu delíme na rovnaké časti, preto treba spoločný deliteľ.`,
      difficulty: 2,
      unit: variant.id === 'kytice' ? undefined : 'cm',
    };
  },
};
