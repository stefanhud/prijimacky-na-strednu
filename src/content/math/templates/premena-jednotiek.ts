import { decimalsOf, fill, fmtNum, fmtUnit } from '../../format';
import { UNIT_IN } from '../../forms';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

const VARIANTS: Variant[] = [
  { id: 'premen', text: 'Premeň {value} na {to}.' },
  { id: 'dopln', text: 'Doplň chýbajúce číslo: {value} = ? {to}' },
  { id: 'vyjadri', text: 'Vyjadri {value} {toIn}.' },
];

/**
 * 1 big = factor small. Wrong factors are the typical mistakes for each pair. `maxBig` keeps the
 * amount realistic in the big unit (no „60,8 h“).
 */
const CONVERSIONS: { big: string; small: string; factor: number; wrongFactors: number[]; maxBig?: number }[] = [
  { big: 'km', small: 'm', factor: 1000, wrongFactors: [100, 10] },
  { big: 'm', small: 'cm', factor: 100, wrongFactors: [10, 1000] },
  { big: 'cm', small: 'mm', factor: 10, wrongFactors: [100] },
  { big: 'm', small: 'mm', factor: 1000, wrongFactors: [100] },
  { big: 'dm', small: 'cm', factor: 10, wrongFactors: [100] },
  { big: 't', small: 'kg', factor: 1000, wrongFactors: [100] },
  { big: 'kg', small: 'g', factor: 1000, wrongFactors: [100] },
  { big: 'h', small: 'min', factor: 60, wrongFactors: [100], maxBig: 12 },
  { big: 'min', small: 's', factor: 60, wrongFactors: [100], maxBig: 30 },
  { big: 'm²', small: 'dm²', factor: 100, wrongFactors: [10, 1000] },
  { big: 'm²', small: 'cm²', factor: 10_000, wrongFactors: [100, 1000] },
  { big: 'ha', small: 'm²', factor: 10_000, wrongFactors: [100, 1000] },
  { big: 'l', small: 'ml', factor: 1000, wrongFactors: [100] },
  { big: 'm³', small: 'l', factor: 1000, wrongFactors: [100] },
  { big: 'dm³', small: 'cm³', factor: 1000, wrongFactors: [100, 10] },
];

const clean = (x: number) => Math.round(x * 1e6) / 1e6;

export const premenaJednotiek: MathTemplate = {
  id: 'premena-jednotiek',
  title: 'Premena jednotiek',
  topic: 'jednotky',
  params: 'dĺžka (km, m, dm, cm, mm), hmotnosť (t, kg, g), čas (h, min, s), obsah (ha, m², dm², cm²), objem (m³, dm³, cm³, l, ml); oboma smermi',
  constraints: 'zadané číslo má najviac 2 desatinné miesta, výsledok najviac 3; pri čase vyjde celé číslo',
  mistakes: 'zlý prevodový vzťah (napr. 1 m² = 10 dm², 1 h = 100 min); násobenie namiesto delenia',
  variants: VARIANTS,
  generate(rng, type) {
    const { conv, toSmall, value, result } = retry(() => {
      const conv = rng.pick(CONVERSIONS);
      const toSmall = rng.chance(0.6);
      let value: number;
      let result: number;
      if (toSmall) {
        value = rng.int(1, 999) / (rng.chance(0.5) ? 100 : 10);
        result = clean(value * conv.factor);
      } else {
        value = rng.int(1, 99) * rng.pick([1, 10, 100]) * (conv.factor >= 1000 ? rng.pick([1, 10]) : 1);
        result = clean(value / conv.factor);
      }
      if (Number.isInteger(value) && Number.isInteger(result) && value === result) return null;
      if (decimalsOf(result) > 3 || result === 0) return null;
      if (conv.factor === 60 && !Number.isInteger(toSmall ? result : value)) return null;
      if (conv.maxBig !== undefined && (toSmall ? value : result) > conv.maxBig) return null;
      return { conv, toSmall, value, result };
    });
    const from = toSmall ? conv.big : conv.small;
    const to = toSmall ? conv.small : conv.big;
    const wrong = [
      ...conv.wrongFactors.map((f) => (toSmall ? value * f : value / f)),
      toSmall ? value / conv.factor : value * conv.factor,
      result * 10,
      result / 10,
      result * 100,
      result / 100,
    ]
      .map(clean)
      .filter((x) => x > 0 && decimalsOf(x) <= 4);

    const variant = rng.pick(variantsFor(VARIANTS, type));
    const relation = `1 ${conv.big} = ${fmtUnit(conv.factor, conv.small)}`;
    return {
      prompt: fill(variant.text, { value: fmtUnit(value, from), to, toIn: UNIT_IN[to] }),
      correct: fmtUnit(result, to),
      distractors: wrong.map((x) => fmtUnit(x, to)),
      explanation: toSmall
        ? `${relation}, preto násobíme: ${fmtNum(value)} · ${fmtNum(conv.factor)} = ${fmtNum(result)}. Odpoveď: ${fmtUnit(result, to)}.`
        : `${relation}, preto delíme: ${fmtNum(value)} : ${fmtNum(conv.factor)} = ${fmtNum(result)}. Odpoveď: ${fmtUnit(result, to)}.`,
      commonMistake:
        conv.factor === 60
          ? 'Hodina má 60 minút a minúta 60 sekúnd – pri čase sa nepočíta s násobkami 10.'
          : conv.big.includes('²') || conv.big === 'ha'
            ? 'Pri jednotkách obsahu je prevodové číslo väčšie ako pri dĺžke: 1 m² = 100 dm², lebo 1 m = 10 dm a 10 · 10 = 100.'
            : 'Pri premene na menšiu jednotku násob, pri premene na väčšiu jednotku deľ.',
      difficulty: conv.factor === 60 || conv.big.includes('²') || conv.big === 'ha' ? 2 : 1,
      unit: to,
    };
  },
};
