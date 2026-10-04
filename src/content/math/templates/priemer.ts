import { fill, fmtNum, fmtUnit } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface PriemerVariant extends Variant {
  /** Valid values, e.g. grades 1–5. */
  min: number;
  max: number;
  unit?: string;
}

const VARIANTS: PriemerVariant[] = [
  {
    id: 'pisomky',
    text: 'Jana mala po {n} písomkách z matematiky priemer {avg1}. Po ďalšej písomke sa jej priemer zmenil na {avg2}. Akú známku dostala z poslednej písomky?',
    min: 1,
    max: 5,
  },
  {
    id: 'diktaty',
    text: 'Marek mal po {n} diktátoch zo slovenčiny priemer {avg1}. Keď dostal známku z ďalšieho diktátu, jeho priemer bol {avg2}. Akú známku dostal z posledného diktátu?',
    min: 1,
    max: 5,
  },
  {
    id: 'volejbal',
    text: 'Priemerná výška {n} hráčov volejbalového družstva je {avg1}. Do družstva prišiel nový hráč a priemerná výška hráčov sa zmenila na {avg2}. Aký vysoký je nový hráč?',
    min: 165,
    max: 205,
    unit: 'cm',
  },
  {
    id: 'teplota',
    text: 'Priemerná ranná teplota v prvých {n} dňoch týždňa bola {avg1}. Po ďalšom dni sa priemerná ranná teplota za všetky tieto dni zmenila na {avg2}. Aká bola ranná teplota v tento ďalší deň?',
    min: -6,
    max: 12,
    unit: '°C',
  },
];

/** True if x has at most one decimal place. */
const oneDecimal = (sum: number, count: number) => (sum * 10) % count === 0;

export const priemer: MathTemplate = {
  id: 'priemer',
  title: 'Priemer s chýbajúcou hodnotou',
  topic: 'statistika',
  params: '3–6 doterajších hodnôt; známky 1–5, výška 165–205 cm, teplota −6 až 12 °C',
  constraints: 'oba priemery majú najviac 1 desatinné miesto; hľadaná hodnota je platná (napr. známka 1–5) a priemer sa zmení',
  mistakes: 'priemer dvoch priemerov ((starý priemer + x) : 2 = nový priemer); nový priemer namiesto hodnoty; susedné hodnoty',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { n, sum1, value } = retry(() => {
      const n = rng.int(3, 6);
      const sum1 = rng.int(n * variant.min, n * variant.max);
      const value = rng.int(variant.min, variant.max);
      if (!oneDecimal(sum1, n) || !oneDecimal(sum1 + value, n + 1)) return null;
      if (value * n === sum1) return null; // the average would not change
      return { n, sum1, value };
    });
    const avg1 = sum1 / n;
    const sum2 = sum1 + value;
    const avg2 = sum2 / (n + 1);
    const twoAverages = 2 * avg2 - avg1;

    /** Negative numbers after an operator go in parentheses: 4 · (−1,5). */
    const op = (x: number) => (x < 0 ? `(${fmtNum(x)})` : fmtNum(x));
    const show = (x: number) => (variant.unit ? fmtUnit(x, variant.unit) : fmtNum(x));
    const plausible = (x: number) => x >= variant.min && x <= variant.max;
    const nearby = [value + 1, value - 1, value + 2, value - 2].filter(plausible);

    return {
      prompt: fill(variant.text, { n, avg1: show(avg1), avg2: show(avg2) }),
      correct: show(value),
      distractors: [twoAverages, Math.round(avg2), ...nearby, value + 3, value - 3].map((x) => show(Math.round(x * 10) / 10)),
      explanation:
        `Súčet doterajších hodnôt: ${n} · ${op(avg1)} = ${fmtNum(sum1)}. ` +
        `Súčet po pridaní novej hodnoty: ${n + 1} · ${op(avg2)} = ${fmtNum(sum2)}. ` +
        `Nová hodnota: ${fmtNum(sum2)} − ${op(sum1)} = ${fmtNum(value)}.`,
      commonMistake:
        `Nový priemer nie je priemerom starého priemeru a novej hodnoty. ` +
        `Výpočet (${fmtNum(avg1)} + x) : 2 = ${fmtNum(avg2)} dá nesprávne x = ${fmtNum(Math.round(twoAverages * 10) / 10)}.`,
      difficulty: variant.min < 0 ? 3 : 2,
      unit: variant.unit,
    };
  },
};
