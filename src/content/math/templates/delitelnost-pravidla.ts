import { fill, fmtNum, joinList } from '../../format';
import { lcm, range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Divisibility beyond NSD/NSN of two numbers (T9 2024, 2026): the missing digit that makes a
 * number divisible by several numbers at once, and the least common multiple of three periods.
 */
interface DivVariant extends Variant {
  kind: 'cifra' | 'nsn3';
}

const VARIANTS: DivVariant[] = [
  { id: 'cifra', kind: 'cifra', text: 'Ktorou cifrou treba nahradiť hviezdičku, aby bolo číslo {pattern} deliteľné {divisors} bezo zvyšku?' },
  {
    id: 'cifra-kod',
    kind: 'cifra',
    text: 'Kód od trezoru je číslo {pattern}, v ktorom Peter zabudol jednu cifru (hviezdička). Vie, že kód je deliteľný {divisors}. Ktorá cifra chýba?',
  },
  {
    id: 'bezci',
    kind: 'nsn3',
    text: 'Traja bežci štartujú naraz zo štartu okruhu. Prvý ho obehne za {a} minút, druhý za {b} minút a tretí za {c} minút. Bežia stále rovnakým tempom. Najskôr o koľko minút budú všetci traja znova naraz na štarte?',
  },
  {
    id: 'linky',
    kind: 'nsn3',
    text: 'Z námestia odchádzajú tri autobusové linky: prvá v intervale {a} minút, druhá {b} minút a tretia {c} minút. O 6.00 odišli všetky tri naraz. Najskôr o koľko minút odídu znova všetky tri naraz?',
  },
];

/** Sets of divisors with the case after „deliteľné“: „tromi aj štyrmi“. */
const DIVISOR_SETS: { divs: number[]; words: string[] }[] = [
  { divs: [2, 3], words: ['dvomi', 'tromi'] },
  { divs: [3, 5], words: ['tromi', 'piatimi'] },
  { divs: [4, 3], words: ['štyrmi', 'tromi'] },
  { divs: [2, 9], words: ['dvomi', 'deviatimi'] },
  { divs: [5, 9], words: ['piatimi', 'deviatimi'] },
  { divs: [4, 9], words: ['štyrmi', 'deviatimi'] },
  { divs: [2, 3, 5], words: ['dvomi', 'tromi', 'piatimi'] },
  { divs: [3, 4, 5], words: ['tromi', 'štyrmi', 'piatimi'] },
];

const RULES: Record<number, string> = {
  2: 'deliteľné 2, keď je posledná cifra párna',
  3: 'deliteľné 3, keď je ciferný súčet deliteľný 3',
  4: 'deliteľné 4, keď je dvojčíslie na konci deliteľné 4',
  5: 'deliteľné 5, keď končí cifrou 0 alebo 5',
  9: 'deliteľné 9, keď je ciferný súčet deliteľný 9',
};

export const delitelnostPravidla: MathTemplate = {
  id: 'delitelnost-pravidla',
  title: 'Znaky deliteľnosti a NSN troch čísel',
  topic: 'delitelnost',
  params: 'cifra: štvor- až päťciferné číslo s jednou hviezdičkou, deliteľnosť 2 až 3 číslami z {2, 3, 4, 5, 9}; NSN: tri intervaly 5–30 minút',
  constraints: 'cifra: práve jedna cifra 0–9 vyhovuje (aj nula, ak nie je na začiatku); NSN troch čísel je najviac 360 a líši sa od NSN každých dvoch',
  mistakes:
    'cifra: splnená len jedna z podmienok; NSN: súčin čísel, NSN len dvoch z nich, súčet čísel',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    if (variant.kind === 'cifra') {
      const found = retry(() => {
        const set = rng.pick(DIVISOR_SETS);
        const length = rng.int(4, 5);
        const digits = Array.from({ length }, (_, i) => (i === 0 ? rng.int(1, 9) : rng.int(0, 9)));
        const pos = rng.int(1, length - 1);
        const fits = range(0, 9).filter((d) => {
          const n = Number(digits.map((x, i) => (i === pos ? d : x)).join(''));
          return set.divs.every((k) => n % k === 0);
        });
        if (fits.length !== 1) return null;
        // Digits that satisfy only some of the conditions make the best distractors.
        const partly = range(0, 9).filter((d) => {
          const n = Number(digits.map((x, i) => (i === pos ? d : x)).join(''));
          return d !== fits[0] && set.divs.some((k) => n % k === 0);
        });
        return { set, digits, pos, digit: fits[0], partly };
      });
      const pattern = found.digits.map((x, i) => (i === found.pos ? '*' : String(x))).join('');
      const full = Number(found.digits.map((x, i) => (i === found.pos ? found.digit : x)).join(''));
      const others = range(0, 9).filter((d) => d !== found.digit);
      return {
        prompt: fill(variant.text, { pattern, divisors: joinList(found.set.words, 'a').replace(/ a ([^ ]+)$/, ' aj $1') }),
        correct: String(found.digit),
        distractors: [...rng.shuffle(found.partly), ...rng.shuffle(others)].map(String),
        explanation: `Číslo je ${found.set.divs.map((k) => RULES[k]).join('; ')}. To platí len pre cifru ${found.digit}: ${fmtNum(full)}.`,
        commonMistake: 'Číslo musí spĺňať všetky podmienky naraz – over každú z nich, nielen jednu.',
        difficulty: 2,
      };
    }
    const { a, b, c } = retry(() => {
      // At least 5, so „za 6 minút“ (never „za 3 minút“), and realistic for laps and bus intervals.
      const [a, b, c] = [rng.int(5, 30), rng.int(5, 30), rng.int(5, 30)].sort((x, y) => x - y);
      const all = lcm(lcm(a, b), c);
      const pairs = [lcm(a, b), lcm(a, c), lcm(b, c)];
      return a < b && b < c && all <= 360 && pairs.every((p) => p !== all) && all !== a * b * c ? { a, b, c } : null;
    });
    const all = lcm(lcm(a, b), c);
    return {
      prompt: fill(variant.text, { a, b, c }),
      correct: fmtNum(all),
      distractors: [a * b * c, lcm(a, b), lcm(b, c), lcm(a, c), a + b + c].map((x) => fmtNum(x)),
      explanation: `Hľadáme najmenší spoločný násobok čísel ${a}, ${b} a ${c}: n(${a}; ${b}) = ${lcm(a, b)} a n(${lcm(a, b)}; ${c}) = ${all}.`,
      commonMistake: `Súčin ${a} · ${b} · ${c} = ${fmtNum(a * b * c)} je spoločný násobok, ale nie najmenší. A násobok len dvoch z čísel nestačí.`,
      difficulty: 2,
    };
  },
};
