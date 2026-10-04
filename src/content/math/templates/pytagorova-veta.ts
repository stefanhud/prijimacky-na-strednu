import { fill, fmtNum, fmtUnit } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface PytagorasVariant extends Variant {
  unit: 'm' | 'cm';
  /** hyp = the hypotenuse is unknown, leg = a leg is unknown */
  find: 'hyp' | 'leg';
  /** Realistic range of the hypotenuse in the variant's unit. */
  hypMin: number;
  hypMax: number;
  /** The given leg is the shorter one (ladder: distance from the wall). */
  givenShorter?: boolean;
  openSuffix?: string;
}

const VARIANTS: PytagorasVariant[] = [
  {
    id: 'rebrik',
    text: 'Hasiči opreli rebrík dlhý {c} o zvislú stenu domu. Spodný koniec rebríka je od steny vzdialený {a}. Do akej výšky rebrík siaha?',
    unit: 'm',
    find: 'leg',
    hypMin: 3,
    hypMax: 12,
    givenShorter: true,
    openSuffix: ' Výsledok uveď v metroch.',
  },
  {
    id: 'ihrisko',
    text: 'Obdĺžnikové ihrisko má rozmery {a} a {b}. Žiaci prešli z jedného rohu ihriska do protiľahlého rohu po uhlopriečke. Koľko metrov prešli?',
    unit: 'm',
    find: 'hyp',
    hypMin: 20,
    hypMax: 250,
  },
  {
    id: 'prepona',
    text: 'Pravouhlý trojuholník ABC má pravý uhol pri vrchole C. Jeho odvesny merajú a = {a} a b = {b}. Vypočítaj dĺžku prepony c.',
    unit: 'cm',
    find: 'hyp',
    hypMin: 2,
    hypMax: 100,
    openSuffix: ' Výsledok uveď v centimetroch.',
  },
  {
    id: 'odvesna',
    text: 'Pravouhlý trojuholník ABC má pravý uhol pri vrchole C. Prepona meria c = {c} a odvesna a = {a}. Vypočítaj dĺžku odvesny b.',
    unit: 'cm',
    find: 'leg',
    hypMin: 2,
    hypMax: 100,
    openSuffix: ' Výsledok uveď v centimetroch.',
  },
  {
    id: 'sarkan',
    text: 'Šnúra šarkana je napnutá a meria {c}. Lucia stojí {a} od miesta, nad ktorým je šarkan. V akej výške je šarkan? Výšku Lucie neber do úvahy.',
    unit: 'm',
    find: 'leg',
    hypMin: 10,
    hypMax: 100,
    openSuffix: ' Výsledok uveď v metroch.',
  },
];

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
] as const;

/** Scale factors k in tenths: 0,2 … 10. */
const K_TENTHS = [2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100];

const round2 = (x: number) => Math.round(x * 100) / 100;

export const pytagorovaVeta: MathTemplate = {
  id: 'pytagorova-veta',
  title: 'Pytagorova veta',
  topic: 'pytagorova-veta',
  params: 'trojice 3-4-5, 5-12-13, 8-15-17, 7-24-25 násobené k od 0,2 do 10; každá situácia má realistický rozsah dĺžok',
  constraints: 'chýbajúca strana (prepona alebo odvesna) vyjde presne, najviac na 1 desatinné miesto',
  mistakes: 'pri odvesne sčítané štvorce namiesto odčítaných; pri prepone odčítané štvorce; súčet alebo rozdiel strán; zabudnutá odmocnina',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    // Lengths are kept as integers in tenths, so the arithmetic stays exact.
    const { legA, legB, hyp } = retry(() => {
      const [p, q, r] = rng.pick(TRIPLES);
      const k = rng.pick(K_TENTHS);
      const hyp = r * k;
      if (hyp < variant.hypMin * 10 || hyp > variant.hypMax * 10) return null;
      const short = p * k;
      const long = q * k;
      if (variant.givenShorter) return { legA: short, legB: long, hyp };
      return rng.chance(0.5) ? { legA: short, legB: long, hyp } : { legA: long, legB: short, hyp };
    });
    const a = legA / 10;
    const b = legB / 10;
    const c = hyp / 10;
    const u = (x: number) => fmtUnit(x, variant.unit);
    const sq = (x: number) => fmtNum(x * x);
    const suffix = type === 'open' ? (variant.openSuffix ?? '') : '';

    if (variant.find === 'hyp') {
      return {
        prompt: fill(variant.text, { a: u(a), b: u(b) }) + suffix,
        correct: u(c),
        distractors: [
          u(round2(Math.sqrt(Math.abs(b * b - a * a)))),
          u(a + b),
          u(a * a + b * b),
          u(c + 1),
          u(round2(c * 1.5)),
        ],
        explanation: `Hľadaná strana je prepona pravouhlého trojuholníka. ${fmtNum(a)}² + ${fmtNum(b)}² = ${sq(a)} + ${sq(b)} = ${sq(c)}; √${sq(c)} = ${fmtNum(c)}. Odpoveď: ${u(c)}.`,
        commonMistake: 'Pri výpočte prepony štvorce odvesien sčítaj a nezabudni na odmocninu. Prepona nie je súčet odvesien.',
        difficulty: 1,
        unit: variant.unit,
      };
    }
    const wrongSum = round2(Math.sqrt(c * c + a * a));
    return {
      prompt: fill(variant.text, { a: u(a), c: u(c) }) + suffix,
      correct: u(b),
      distractors: [u(wrongSum), u(c - a), u(c * c - a * a), u(b + 1), u(round2(b / 2))],
      explanation: `Hľadaná strana je odvesna pravouhlého trojuholníka, prepona meria ${u(c)}. ${fmtNum(c)}² − ${fmtNum(a)}² = ${sq(c)} − ${sq(a)} = ${sq(b)}; √${sq(b)} = ${fmtNum(b)}. Odpoveď: ${u(b)}.`,
      commonMistake: `Ak hľadáš odvesnu, štvorce odčítaj. Sčítaním by vyšlo približne ${u(wrongSum)} – to je viac ako prepona, a to nie je možné.`,
      difficulty: 2,
      unit: variant.unit,
    };
  },
};
