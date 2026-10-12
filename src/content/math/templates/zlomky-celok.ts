import { fill, fmtNum, fmtUnit } from '../../format';
import { gcd, range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Fractions in two steps, as in the real test (T9 2023–2026): the whole from a part, the whole from
 * what is left, a fraction of the remainder, and two fractions spent with a known rest.
 */
interface CelokVariant extends Variant {
  kind: 'cast' | 'zostava' | 'zo-zvysku' | 'zo-zvysku-kolko' | 'dve-casti';
}

const VARIANTS: CelokVariant[] = [
  {
    id: 'zbierka',
    kind: 'cast',
    text: 'Žiaci vyzbierali na zbierke pre útulok {part}, čo sú {frac} sumy, ktorú si stanovili ako cieľ. Akú sumu si stanovili?',
  },
  {
    id: 'stahovanie',
    kind: 'zostava',
    text: 'Zo súboru sa už stiahlo {done}. Do konca sťahovania zostávajú ešte {frac} súboru. Koľko megabajtov má celý súbor?',
  },
  {
    id: 'trasa',
    kind: 'zo-zvysku',
    text: 'Turisti prešli prvý deň {frac1} trasy. Druhý deň prešli {frac2} zo zvyšku trasy. Aká časť celej trasy im ešte zostala? Výsledok zapíš ako zlomok v základnom tvare.',
    types: ['open'],
  },
  {
    id: 'trasa-mc',
    kind: 'zo-zvysku',
    text: 'Turisti prešli prvý deň {frac1} trasy. Druhý deň prešli {frac2} zo zvyšku trasy. Aká časť celej trasy im ešte zostala?',
    types: ['mc'],
  },
  {
    id: 'zahrada',
    kind: 'zo-zvysku-kolko',
    text: 'Záhrada má rozlohu {area}. Na {frac1} záhrady je trávnik a na {frac2} zo zvyšku záhrady sú záhony so zeleninou. Koľko metrov štvorcových zaberajú záhony?',
  },
  {
    id: 'vyplata',
    kind: 'dve-casti',
    text: 'Pani Horváthová minie z výplaty {frac1} na nájom a {frac2} na jedlo. Zostane jej {rest}. Aká je jej výplata?',
  },
];

interface Frac {
  n: number;
  d: number;
}
const frac = (n: number, d: number): Frac => {
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
};
const show = (f: Frac) => `${f.n}/${f.d}`;
const val = (f: Frac) => f.n / f.d;

/** A proper fraction in lowest terms with a denominator from `dens`. */
function proper(rng: { int(a: number, b: number): number; pick<T>(x: readonly T[]): T }, dens: number[]): Frac {
  return retry(() => {
    const d = rng.pick(dens);
    const n = rng.int(1, d - 1);
    return gcd(n, d) === 1 ? { n, d } : null;
  });
}

const euro = (x: number) => fmtUnit(x, '€');

export const zlomkyCelok: MathTemplate = {
  id: 'zlomky-celok',
  title: 'Zlomky: celok z časti, zo zvyšku, dve časti',
  topic: 'zlomky',
  params:
    'menovatele 2–10; zbierka 300–3 000 €, súbor 120–1 800 MB, záhrada 120–1 200 m², výplata 900–3 000 €; zlomky vlastné a v základnom tvare',
  constraints: 'všetky sumy, megabajty a plochy vyjdú v celých číslach; zvyšok je vždy kladný',
  mistakes:
    'celok z časti: násobenie zlomkom namiesto delenia; zostáva: zlomok sa vzťahuje na prečítanú (stiahnutú) časť; zo zvyšku: oba zlomky sa odčítajú od celku, zostane len druhý zlomok; dve časti: zvyšok sa vydelí jedným zo zlomkov',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'cast': {
        const { f, whole } = retry(() => {
          const f = proper(rng, [3, 4, 5, 6, 8, 10]);
          const whole = rng.pick(range(300, 3000, 50));
          return whole % f.d === 0 && f.n > 1 ? { f, whole } : null;
        });
        const part = (whole * f.n) / f.d;
        return {
          prompt: fill(variant.text, { part: euro(part), frac: show(f) }),
          correct: euro(whole),
          distractors: [(part * f.n) / f.d, part / f.n, part + part / f.n, (part * f.d) / (f.d - f.n), whole - part, part, whole + part / f.n, part * f.n]
            .filter((x) => x > 0 && Number.isInteger(x * 100))
            .map((x) => euro(Math.round(x * 100) / 100)),
          explanation: `${show(f)} cieľa je ${euro(part)}, teda 1/${f.d} je ${fmtNum(part)} : ${f.n} = ${euro(part / f.n)} a celý cieľ (${f.d}/${f.d}) je ${fmtNum(part / f.n)} · ${f.d} = ${euro(whole)}.`,
          commonMistake: `Vyzbieraná suma je len časť cieľa – cieľ musí byť väčší. Výpočet ${show(f)} z ${euro(part)} hľadá časť vyzbieranej sumy.`,
          difficulty: 2,
          unit: '€',
        };
      }
      case 'zostava': {
        const { f, whole } = retry(() => {
          const f = proper(rng, [3, 4, 5, 6, 8, 10]);
          const whole = rng.pick(range(120, 1800, 20));
          return whole % f.d === 0 ? { f, whole } : null;
        });
        const done = (whole * (f.d - f.n)) / f.d;
        const mb = (x: number) => fmtUnit(x, 'MB');
        return {
          prompt: fill(variant.text, { done: mb(done), frac: show(f) }),
          correct: fmtNum(whole),
          distractors: [(done * f.d) / f.n, done + (done * f.n) / f.d, (whole * f.n) / f.d, done * 2, whole * 2]
            .map((x) => Math.round(x))
            .map((x) => fmtNum(x)),
          explanation: `Zostávajú ${show(f)} súboru, teda stiahnutých je ${f.d - f.n}/${f.d} súboru, čo je ${mb(done)}. 1/${f.d} súboru je ${fmtNum(done)} : ${f.d - f.n} = ${mb(done / (f.d - f.n))} a celý súbor má ${fmtNum(done / (f.d - f.n))} · ${f.d} = ${mb(whole)}.`,
          commonMistake: `Zlomok ${show(f)} patrí k časti, ktorá ešte zostáva – stiahnutá časť je ${f.d - f.n}/${f.d} súboru.`,
          difficulty: 3,
          unit: 'MB',
        };
      }
      case 'zo-zvysku': {
        const { f1, f2, rest } = retry(() => {
          const f1 = proper(rng, [2, 3, 4, 5, 6]);
          const f2 = proper(rng, [2, 3, 4, 5]);
          const rest = frac((f1.d - f1.n) * (f2.d - f2.n), f1.d * f2.d);
          const naive = 1 - val(f1) - val(f2);
          return rest.d <= 40 && Math.abs(val(f1) - val(f2)) > 1e-9 && naive > 0 ? { f1, f2, rest } : null;
        });
        const naive = frac(f1.d * f2.d - f1.n * f2.d - f2.n * f1.d, f1.d * f2.d);
        const second = frac((f1.d - f1.n) * f2.n, f1.d * f2.d);
        const afterFirst = frac(f1.d - f1.n, f1.d);
        return {
          prompt: fill(variant.text, { frac1: show(f1), frac2: show(f2) }),
          correct: show(rest),
          distractors: [naive, second, afterFirst, frac(f2.d - f2.n, f2.d), frac(f1.n * f2.n, f1.d * f2.d)].map(show),
          explanation: `Po prvom dni zostali ${show(afterFirst)} trasy. Druhý deň prešli ${show(f2)} z nich, teda zostali ${f2.d - f2.n}/${f2.d} zo zvyšku: ${show(afterFirst)} · ${f2.d - f2.n}/${f2.d} = ${show(rest)} trasy.`,
          commonMistake: `${show(f2)} sa počíta zo zvyšku, nie z celej trasy, preto nestačí odčítať ${show(f1)} a ${show(f2)} od celku (to dáva ${show(naive)}).`,
          difficulty: 3,
          answerKind: 'fraction',
        };
      }
      case 'zo-zvysku-kolko': {
        const { f1, f2, area } = retry(() => {
          const f1 = proper(rng, [2, 3, 4, 5]);
          const f2 = proper(rng, [2, 3, 4, 5]);
          const area = rng.pick(range(120, 1200, 20));
          const beds = (area * (f1.d - f1.n) * f2.n) / (f1.d * f2.d);
          const different = f1.n !== f2.n || f1.d !== f2.d;
          return different && Number.isInteger(beds) && Number.isInteger((area * f1.n) / f1.d) && Number.isInteger((area * f2.n) / f2.d)
            ? { f1, f2, area }
            : null;
        });
        const lawn = (area * f1.n) / f1.d;
        const beds = ((area - lawn) * f2.n) / f2.d;
        const m2 = (x: number) => fmtUnit(x, 'm²');
        return {
          prompt: fill(variant.text, { area: m2(area), frac1: show(f1), frac2: show(f2) }),
          correct: fmtNum(beds),
          distractors: [(area * f2.n) / f2.d, area - lawn - beds, area - lawn, lawn, (lawn * f2.n) / f2.d, beds * 2, area - beds]
            .filter((x) => x > 0)
            .map((x) => fmtNum(Math.round(x * 100) / 100)),
          explanation: `Trávnik zaberá ${show(f1)} z ${m2(area)}, teda ${m2(lawn)}. Zvyšok má ${fmtNum(area)} − ${fmtNum(lawn)} = ${m2(area - lawn)} a záhony zaberajú ${show(f2)} z neho: ${fmtNum(area - lawn)} : ${f2.d} · ${f2.n} = ${m2(beds)}.`,
          commonMistake: `${show(f2)} sa počíta zo zvyšku záhrady (${m2(area - lawn)}), nie z celej záhrady.`,
          difficulty: 3,
          unit: 'm²',
        };
      }
      default: {
        const { f1, f2, whole } = retry(() => {
          const f1 = proper(rng, [2, 3, 4, 5]);
          const f2 = proper(rng, [3, 4, 5, 6, 8, 10]);
          const left = 1 - val(f1) - val(f2);
          const whole = rng.pick(range(900, 3000, 30));
          const rest = whole * left;
          return left > 0.05 && Number.isInteger(Math.round(rest * 1e6) / 1e6) && whole % f1.d === 0 && whole % f2.d === 0 && f1.d !== f2.d
            ? { f1, f2, whole }
            : null;
        });
        const rent = (whole * f1.n) / f1.d;
        const food = (whole * f2.n) / f2.d;
        const rest = whole - rent - food;
        const left = frac(f1.d * f2.d - f1.n * f2.d - f2.n * f1.d, f1.d * f2.d);
        return {
          prompt: fill(variant.text, { frac1: show(f1), frac2: show(f2), rest: euro(rest) }),
          correct: euro(whole),
          distractors: [rest + rent, rest + food, (rest * f1.d) / f1.n, rest * 2, whole - rest, rest / (1 - val(f1)), rest / (1 - val(f2)), rest * 3]
            .filter((x) => x > 0)
            .map((x) => euro(Math.round(x * 100) / 100)),
          explanation: `Na nájom a jedlo minie ${show(f1)} + ${show(f2)} výplaty, zostane jej ${show(left)} výplaty, čo je ${euro(rest)}. Výplata je ${fmtNum(rest)} : ${left.n} · ${left.d} = ${euro(whole)}.`,
          commonMistake: `Zvyšok ${euro(rest)} nie je ${show(f1)} ani ${show(f2)} výplaty, ale ${show(left)} – najprv treba zistiť, aká časť výplaty zostane.`,
          difficulty: 3,
          unit: '€',
        };
      }
    }
  },
};
