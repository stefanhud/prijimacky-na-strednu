import { fill, fmtNum, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface KvaderVariant extends Variant {
  /** Realistic ranges in cm (step 5) for the three dimensions. */
  a: [number, number];
  b: [number, number];
  c: [number, number];
}

const VARIANTS: KvaderVariant[] = [
  {
    id: 'nadoba',
    text: 'Nádoba na dažďovú vodu má tvar kvádra. Jej vnútorné rozmery sú {a}, {b} a {c}. Koľko litrov vody sa do nej zmestí?',
    a: [40, 100],
    b: [30, 80],
    c: [50, 100],
  },
  {
    id: 'akvarium',
    text: 'Martin nalial do akvária tvaru kvádra vodu do výšky {c}. Dno akvária má rozmery {a} a {b}. Koľko litrov vody nalial?',
    a: [40, 100],
    b: [20, 50],
    c: [15, 45],
  },
  {
    id: 'truhlik',
    text: 'Truhlík na kvety má tvar kvádra s vnútornými rozmermi {a}, {b} a {c}. Koľko litrov zeminy treba na jeho úplné naplnenie?',
    a: [40, 100],
    b: [15, 25],
    c: [10, 25],
  },
  {
    id: 'chladiaci-box',
    text: 'Chladiaci box má vnútorný priestor tvaru kvádra s rozmermi {a}, {b} a {c}. Aký je objem tohto priestoru v litroch?',
    a: [30, 60],
    b: [20, 40],
    c: [20, 40],
  },
];

export const kvaderLitre: MathTemplate = {
  id: 'kvader-litre',
  title: 'Kváder a litre',
  topic: 'telesa',
  params: 'rozmery 10–100 cm po 5; každá situácia má vlastný realistický rozsah',
  constraints: 'objem v litroch (cm³ : 1 000) má najviac 1 desatinné miesto',
  mistakes: 'posun desatinnej čiarky o jedno alebo dve miesta pri premene cm³ na litre',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { a, b, c, volume } = retry(() => {
      const a = rng.pick(range(variant.a[0], variant.a[1], 5));
      const b = rng.pick(range(variant.b[0], variant.b[1], 5));
      const c = rng.pick(range(variant.c[0], variant.c[1], 5));
      const volume = a * b * c;
      return volume % 100 === 0 ? { a, b, c, volume } : null;
    });
    const litres = volume / 1000;
    const l = (x: number) => fmtUnit(x, 'l');
    const shifts = rng.chance(0.5) ? [litres / 10, litres * 10, litres * 100] : [litres * 10, litres / 10, litres / 100];
    const cm = (x: number) => fmtUnit(x, 'cm');

    return {
      prompt: fill(variant.text, { a: cm(a), b: cm(b), c: cm(c) }),
      correct: l(litres),
      distractors: [...shifts, litres * 1000, litres / 1000].map(l),
      explanation: `Objem: ${a} · ${b} · ${c} = ${fmtUnit(volume, 'cm³')}. Keďže 1 l = 1 dm³ = ${fmtNum(1000)} cm³, platí ${fmtNum(volume)} : ${fmtNum(1000)} = ${fmtNum(litres)}. Odpoveď: ${l(litres)}.`,
      commonMistake: `Pri premene cm³ na litre deľ číslom ${fmtNum(1000)}, lebo 1 l = ${fmtUnit(1000, 'cm³')}. Pozor na posun desatinnej čiarky.`,
      difficulty: 2,
      unit: 'l',
    };
  },
};
