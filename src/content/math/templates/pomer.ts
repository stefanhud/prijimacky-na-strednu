import { fill, fmtUnit } from '../../format';
import { gcd } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface PomerVariant extends Variant {
  /** Which part of the ratio the question asks for. */
  ask: 'a' | 'b';
  unit: string;
  /** Realism, e.g. less syrup than water. */
  aLessThanB?: boolean;
  /** Realism: smallest sensible total (e.g. at least 200 ml of lemonade). */
  minTotal?: number;
}

const VARIANTS: PomerVariant[] = [
  {
    id: 'sestry',
    text: 'Sestry Lucia a Mária si rozdelili {total} v pomere {a} : {b}. Koľko eur dostala Mária?',
    ask: 'b',
    unit: '€',
  },
  {
    id: 'zber-papiera',
    text: 'Triedy 9. A a 9. B nazbierali spolu {total} papiera. Množstvá papiera, ktoré nazbierali, sú v pomere {a} : {b}. Koľko kilogramov papiera nazbierala trieda 9. A?',
    ask: 'a',
    unit: 'kg',
  },
  {
    id: 'kluby',
    text: 'Obec rozdelila {total} medzi futbalový a hokejový klub v pomere {a} : {b}. Koľko eur dostal hokejový klub?',
    ask: 'b',
    unit: '€',
  },
  {
    id: 'limonada',
    text: 'Adam pripravil {total} limonády. Sirup a vodu zmiešal v pomere {a} : {b}. Koľko mililitrov sirupu použil?',
    ask: 'a',
    unit: 'ml',
    aLessThanB: true,
    minTotal: 200,
  },
];

export const pomer: MathTemplate = {
  id: 'pomer',
  title: 'Rozdelenie v pomere',
  topic: 'pomer',
  params: 'a, b od 1 do 9, nesúdeliteľné a rôzne; celok = k · (a + b), k od 2 do 50',
  constraints: 'podiely sú vždy celé čísla',
  mistakes: 'vymenené podiely; celok : a; jeden diel namiesto podielu; polovica celku',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { a, b, k } = retry(() => {
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const k = rng.int(2, 50);
      if (a === b || gcd(a, b) !== 1) return null;
      if (variant.aLessThanB && a >= b) return null;
      if (k * (a + b) < (variant.minTotal ?? 0)) return null;
      return { a, b, k };
    });
    const parts = a + b;
    const total = k * parts;
    const askedRatio = variant.ask === 'a' ? a : b;
    const otherRatio = variant.ask === 'a' ? b : a;
    const answer = k * askedRatio;
    const other = k * otherRatio;

    const u = (x: number) => fmtUnit(x, variant.unit);
    const candidates = [other];
    if (total % askedRatio === 0) candidates.push(total / askedRatio);
    candidates.push(k);
    if (total % 2 === 0) candidates.push(total / 2);
    candidates.push(answer + k, answer + 2 * k, answer - k, answer + 3 * k, answer + 5, answer + 10, answer - 5);

    return {
      prompt: fill(variant.text, { total: u(total), a, b }),
      correct: u(answer),
      distractors: candidates.filter((x) => x > 0).map(u),
      explanation:
        `Počet dielov: ${a} + ${b} = ${parts}. Jeden diel: ${total} : ${parts} = ${k}. ` +
        `Hľadaná časť: ${askedRatio} · ${k} = ${u(answer)}.`,
      commonMistake:
        `Prvé číslo pomeru patrí k tomu, čo je v zadaní uvedené ako prvé, druhé číslo k tomu, čo je uvedené ako druhé. ` +
        `Ak ich vymeníš, vyjde ${u(other)}.`,
      difficulty: 1,
      unit: variant.unit,
    };
  },
};
