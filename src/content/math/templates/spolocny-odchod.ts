import { fill, fmtNum } from '../../format';
import { NOUNS, withCount } from '../../forms';
import { gcd, lcm } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface NsnVariant extends Variant {
  /** Interval unit in the reviewed word-form table, used for {ta}/{tb}. */
  time: 'minuta' | 'sekunda';
  /** Clock-time answer ("7.36"); only as MC, because the open answer is a single number. */
  clock?: boolean;
  /** Realistic interval range and the largest ratio between the two intervals. */
  min: number;
  max: number;
  maxRatio?: number;
}

const VARIANTS: NsnVariant[] = [
  {
    id: 'autobusy',
    text: 'Z autobusovej stanice odchádzajú autobusy linky 4 v intervale {a} minút a autobusy linky 9 v intervale {b} minút. O 6.00 odišli autobusy oboch liniek naraz. Najskôr o koľko minút znova odídu naraz?',
    time: 'minuta',
    min: 6,
    max: 30,
  },
  {
    id: 'beh',
    text: 'Ema obehne okruh v parku za {ta} a Jakub za {tb}. Vybehli spolu zo štartu a bežia stále rovnakým tempom. Najskôr o koľko minút budú znova spolu na štarte?',
    time: 'minuta',
    min: 6,
    max: 20,
    maxRatio: 2,
  },
  {
    id: 'majaky',
    text: 'Prvý maják blikne raz za {ta}, druhý raz za {tb}. Práve teraz blikli oba naraz. Najskôr o koľko sekúnd bliknú znova naraz?',
    time: 'sekunda',
    min: 4,
    max: 30,
  },
  {
    id: 'elektricky',
    text: 'Električky linky 3 odchádzajú zo zastávky v intervale {a} minút a električky linky 7 v intervale {b} minút. O {start} odišli obe naraz. O koľkej najskôr znova odídu zo zastávky naraz?',
    time: 'minuta',
    min: 6,
    max: 30,
    clock: true,
    types: ['mc'],
  },
];

const SUPERSCRIPT: Record<number, string> = { 2: '²', 3: '³', 4: '⁴', 5: '⁵' };

/** "2² · 3" */
export function factorize(n: number): string {
  const parts: string[] = [];
  for (let p = 2; n > 1; p++) {
    let e = 0;
    while (n % p === 0) {
      n /= p;
      e++;
    }
    if (e) parts.push(`${p}${e > 1 ? SUPERSCRIPT[e] : ''}`);
  }
  return parts.join(' · ');
}

/** Minutes after midnight → "7.05" */
function clock(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h}.${String(m).padStart(2, '0')}`;
}

export const spolocnyOdchod: MathTemplate = {
  id: 'spolocny-odchod',
  title: 'Spoločný odchod (NSN)',
  topic: 'delitelnost',
  params: 'intervaly 4–30 (minút alebo sekúnd), rôzne; beh 6–20 minút a najviac dvojnásobný rozdiel; pri električkách začiatok 6.00–8.00',
  constraints: 'intervaly sú súdeliteľné a ani jeden nie je násobkom druhého (inak by súčin alebo väčší interval dal správny výsledok); NSN najviac 180',
  mistakes: 'súčin intervalov; NSD namiesto NSN; súčet intervalov',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { a, b } = retry(() => {
      const a = rng.int(variant.min, variant.max);
      const b = rng.int(variant.min, variant.max);
      if (a === b || gcd(a, b) < 2 || a % b === 0 || b % a === 0 || lcm(a, b) > 180) return null;
      if (variant.maxRatio && Math.max(a, b) / Math.min(a, b) > variant.maxRatio) return null;
      return { a, b };
    });
    const n = lcm(a, b);
    const d = gcd(a, b);
    const wrong = [a * b, d, a + b, n * 2, n + d, n - d];
    const explanation =
      `Hľadáš najmenší spoločný násobok čísel ${a} a ${b}. ` +
      `${a} = ${factorize(a)}, ${b} = ${factorize(b)}, teda n(${a}, ${b}) = ${factorize(n)} = ${n}.`;
    const commonMistake =
      `Súčin ${a} · ${b} = ${fmtNum(a * b)} je tiež spoločný násobok, ale nie najmenší. ` +
      `D(${a}, ${b}) = ${d} je najväčší spoločný deliteľ, nie násobok.`;

    if (variant.clock) {
      const start = 6 * 60 + rng.int(0, 24) * 5;
      return {
        prompt: fill(variant.text, { a, b, start: clock(start) }),
        correct: clock(start + n),
        distractors: wrong.map((w) => clock(start + w)),
        explanation: `${explanation} Od ${clock(start)} uplynie ${withCount(n, NOUNS.minuta)}, teda odídu znova naraz o ${clock(start + n)}.`,
        commonMistake,
        difficulty: 3,
      };
    }
    return {
      prompt: fill(variant.text, { a, b, ta: withCount(a, NOUNS[variant.time]), tb: withCount(b, NOUNS[variant.time]) }),
      correct: fmtNum(n),
      distractors: wrong.map((w) => fmtNum(w)),
      explanation,
      commonMistake,
      difficulty: 2,
    };
  },
};
