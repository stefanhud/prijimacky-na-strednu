import { fill, fmtMoney, fmtNum, fmtPercent, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

const VARIANTS: Variant[] = [
  {
    id: 'bicykel',
    text: 'Bicykel stál {price}. Počas výpredaja ho zlacnili o {discount}. Po skončení výpredaja jeho novú cenu zvýšili o {increase}. Koľko eur stál bicykel po skončení výpredaja?',
  },
  {
    id: 'tenisky',
    text: 'Tenisky stáli {price}. V máji ich zlacnili o {discount}. V júni ich novú cenu zvýšili o {increase}. Koľko eur stáli tenisky v júni?',
  },
  {
    id: 'stolova-hra',
    text: 'Stolová hra stála {price}. Pred Vianocami ju zlacnili o {discount}. V januári jej novú cenu zvýšili o {increase}. Koľko eur stála stolová hra v januári?',
  },
  {
    id: 'sluchadla',
    text: 'Slúchadlá stáli v internetovom obchode {price}. Obchod ich zlacnil o {discount}. O týždeň ich novú cenu zvýšil o {increase}. Koľko eur stáli slúchadlá po zdražení?',
  },
];

export const zlavaZdrazenie: MathTemplate = {
  id: 'zlava-zdrazenie',
  title: 'Zľava a zdraženie',
  topic: 'percenta',
  params: 'cena 20–300 € (celé eurá), zľava 10–50 % (po 5), zdraženie 5–20 % (po 5)',
  constraints: 'výsledná cena = cena · (1 − zľava) · (1 + zdraženie) má najviac 2 desatinné miesta',
  mistakes: 'percentá sa len odčítajú (cena · (1 − zľava + zdraženie)); zabudnuté zdraženie; zdraženie počítané ako ďalšia zľava; len zdraženie',
  variants: VARIANTS,
  generate(rng, type) {
    // All amounts in cents, so every price is an exact integer.
    const { price, d, z, finalCents } = retry(() => {
      const price = rng.int(20, 300);
      const d = rng.pick(range(10, 50, 5));
      const z = rng.pick(range(5, 20, 5));
      const scaled = price * (100 - d) * (100 + z); // = final price in cents · 100
      return scaled % 100 === 0 ? { price, d, z, finalCents: scaled / 100 } : null;
    });
    const afterDiscountCents = price * (100 - d);
    const subtractedCents = price * (100 - d + z);
    const bothDiscountsCents = Math.round((price * (100 - d) * (100 - z)) / 100);
    const onlyIncreaseCents = price * (100 + z);

    const variant = rng.pick(variantsFor(VARIANTS, type));
    const euros = (cents: number) => fmtMoney(cents / 100);
    return {
      prompt: fill(variant.text, { price: fmtUnit(price, '€'), discount: fmtPercent(d), increase: fmtPercent(z) }),
      correct: euros(finalCents),
      distractors: [subtractedCents, afterDiscountCents, bothDiscountsCents, onlyIncreaseCents].map(euros),
      explanation:
        `Cena po zľave ${fmtPercent(d)}: ${price} · ${fmtNum((100 - d) / 100)} = ${euros(afterDiscountCents)}. ` +
        `Cena po zdražení o ${fmtPercent(z)}: ${fmtNum(afterDiscountCents / 100, 2)} · ${fmtNum((100 + z) / 100)} = ${euros(finalCents)}.`,
      commonMistake:
        `Zdraženie sa počíta z novej, už zníženej ceny, nie z pôvodnej. Preto percentá nestačí odčítať: ` +
        `${price} · ${fmtNum((100 - d + z) / 100)} = ${euros(subtractedCents)} je nesprávne.`,
      difficulty: 2,
      unit: '€',
    };
  },
};
