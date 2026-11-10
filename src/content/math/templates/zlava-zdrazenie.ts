import { fill, fmtMoney, fmtNum, fmtPercent, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/** A thing in a shop with the prices (whole euros) it can realistically have. */
interface PriceVariant extends Variant {
  min: number;
  max: number;
}

const VARIANTS: PriceVariant[] = [
  {
    id: 'bicykel',
    min: 180,
    max: 300,
    text: 'Bicykel stál {price}. Počas výpredaja ho zlacnili o {discount}. Po skončení výpredaja jeho novú cenu zvýšili o {increase}. Koľko eur stál bicykel po skončení výpredaja?',
  },
  {
    id: 'tenisky',
    min: 35,
    max: 160,
    text: 'Tenisky stáli {price}. V máji ich zlacnili o {discount}. V júni ich novú cenu zvýšili o {increase}. Koľko eur stáli tenisky v júni?',
  },
  {
    id: 'stolova-hra',
    min: 20,
    max: 80,
    text: 'Stolová hra stála {price}. Pred Vianocami ju zlacnili o {discount}. V januári jej novú cenu zvýšili o {increase}. Koľko eur stála stolová hra v januári?',
  },
  {
    id: 'sluchadla',
    min: 20,
    max: 250,
    text: 'Slúchadlá stáli v internetovom obchode {price}. Obchod ich zlacnil o {discount}. O týždeň ich novú cenu zvýšil o {increase}. Koľko eur stáli slúchadlá po zdražení?',
  },
];

export const zlavaZdrazenie: MathTemplate = {
  id: 'zlava-zdrazenie',
  title: 'Zľava a zdraženie',
  topic: 'percenta',
  params: 'cena 20–300 € (celé eurá; bicykel od 180 €, tenisky 35–160 €, stolová hra do 80 €, slúchadlá do 250 €), zľava 10–50 % (po 5), zdraženie 5–20 % (po 5)',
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

    // Only things that can cost this much: no bicycle for 45 € and no board game for 280 €.
    const variant = rng.pick(variantsFor(VARIANTS, type).filter((v) => price >= v.min && price <= v.max));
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
