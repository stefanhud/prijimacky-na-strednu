import { fill, fmtNum, isInt } from '../../format';
import { NOUNS, withCount } from '../../forms';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Proportion in more than one step (T9 2024–2026 ask it in context, never as a bare rule of three):
 * two quantities change at once, the number of workers changes halfway through, and the least
 * number of workers for a deadline (rounding up). Counts of workers and machines are at least 5,
 * so „pracuje 6 robotníkov“, „vytlačí 8 tlačiarní“ keep one verb form.
 */
interface TwoVariant extends Variant {
  kind: 'priama-dve' | 'nepriama-dve' | 'zmena' | 'najmenej';
}

const VARIANTS: TwoVariant[] = [
  {
    id: 'tlaciarne',
    kind: 'priama-dve',
    text: 'Za {t1} minút vytlačí {m1} rovnakých tlačiarní spolu {p1} letákov. Koľko letákov vytlačí za {t2} minút {m2} takých tlačiarní?',
  },
  {
    id: 'oprava',
    kind: 'nepriama-dve',
    text: 'Keď na oprave cesty pracuje {n1} robotníkov {h1} hodín denne, oprava trvá {t1}. Koľko dní bude oprava trvať, ak na nej bude pracovať {n2} robotníkov {h2} hodín denne?',
  },
  {
    id: 'malovanie',
    kind: 'zmena',
    text: 'Vymaľovanie školy malo trvať {t1}, ak na ňom bude pracovať {n1} maliarov. Po {d} dňoch sa počet maliarov {change} na {n2}. Koľko dní trvalo vymaľovanie školy celkovo? Všetci maliari pracujú rovnakým tempom.',
  },
  {
    id: 'brigadnici',
    kind: 'najmenej',
    text: 'Zber jabĺk v sade by {n1} brigádnikom trval {t1}. Najmenej koľko brigádnikov treba, aby zber trval najviac {t2}? Všetci pracujú rovnakým tempom.',
  },
];

/** Whole positive candidates from typical mistakes, then near misses so there are always three. */
const whole = (xs: number[]) => xs.filter((x) => Number.isInteger(x) && x > 0);
const options = (answer: number, xs: number[]) => whole([...xs, answer + 1, answer - 1, answer + 2, answer - 2]).map((x) => fmtNum(x));

export const umernostDve: MathTemplate = {
  id: 'umernost-dve',
  title: 'Úmernosť v dvoch krokoch: dve veličiny naraz, zmena počtu pracovníkov, najmenší počet',
  topic: 'umernost',
  params:
    'tlačiarne: 5–12 tlačiarní, 5–30 minút, 5–20 letákov za minútu na tlačiareň; oprava: 5–15 robotníkov, 6–12 hodín denne, 4–30 dní; maľovanie: 5–12 maliarov, 6–24 dní, zmena po 2 a viac dňoch; brigádnici: 2–12 brigádnikov, 4–20 dní',
  constraints:
    'všetky výsledky sú celé čísla; pri najmenšom počte nevychádza podiel celý, takže treba zaokrúhliť nahor; nový čas sa líši od pôvodného',
  mistakes:
    'zmenená len jedna z dvoch veličín, nepriama úmernosť počítaná ako priama, zabudnuté dni pred zmenou, akoby zmena bola od začiatku, zaokrúhlenie nadol',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'priama-dve': {
        const { m1, m2, t1, t2, r } = retry(() => {
          const [m1, m2] = [rng.int(5, 12), rng.int(5, 12)];
          const [t1, t2] = [rng.pick(range(5, 30, 5)), rng.pick(range(5, 30, 5))];
          return m1 !== m2 && t1 !== t2 ? { m1, m2, t1, t2, r: rng.int(5, 20) } : null;
        });
        const p1 = r * m1 * t1;
        const p2 = r * m2 * t2;
        return {
          prompt: fill(variant.text, { m1, m2, t1, t2, p1 }),
          correct: fmtNum(p2),
          distractors: options(p2, [(p1 * m2) / m1, (p1 * t2) / t1, (p1 * m1 * t2) / (m2 * t1), (p1 * m2 * t1) / (m1 * t2), p2 + r * m2, p2 - r * m2]),
          explanation: `Jedna tlačiareň vytlačí za 1 minútu ${fmtNum(p1)} : (${m1} · ${t1}) = ${r} letákov. ${m2} tlačiarní za ${t2} minút vytlačí ${r} · ${m2} · ${t2} = ${fmtNum(p2)} letákov.`,
          commonMistake: 'Menia sa obe veličiny – počet tlačiarní aj čas. Najjednoduchšie je zistiť, koľko vytlačí jedna tlačiareň za jednu minútu.',
          difficulty: 2,
        };
      }
      case 'nepriama-dve': {
        const { n1, n2, h1, h2, t1, t2 } = retry(() => {
          const [n1, n2] = [rng.int(5, 15), rng.int(5, 15)];
          const [h1, h2] = [rng.pick([6, 8, 10, 12]), rng.pick([6, 8, 10, 12])];
          const t1 = rng.int(4, 30);
          const t2 = (n1 * h1 * t1) / (n2 * h2);
          return n1 !== n2 && h1 !== h2 && Number.isInteger(t2) && t2 !== t1 && t2 >= 2 && t2 <= 40 ? { n1, n2, h1, h2, t1, t2 } : null;
        });
        const hours = n1 * h1 * t1;
        return {
          prompt: fill(variant.text, { n1, n2, h1, h2, t1: withCount(t1, NOUNS.den) }),
          correct: fmtNum(t2),
          distractors: options(t2, [(n1 * t1) / n2, (h1 * t1) / h2, (t1 * n2 * h2) / (n1 * h1), (t1 * n1 * h2) / (n2 * h1)]),
          explanation: `Celá oprava potrebuje ${n1} · ${h1} · ${t1} = ${fmtNum(hours)} hodín práce jedného robotníka. ${n2} robotníkov odpracuje za deň ${n2} · ${h2} = ${n2 * h2} hodín, teda oprava bude trvať ${fmtNum(hours)} : ${n2 * h2} = ${withCount(t2, NOUNS.den)}.`,
          commonMistake: 'Viac robotníkov a dlhšia pracovná doba znamenajú menej dní – je to nepriama úmernosť, a to pri oboch veličinách naraz.',
          difficulty: 3,
        };
      }
      case 'zmena': {
        const { n1, n2, t1, d, rest } = retry(() => {
          const n1 = rng.int(5, 12);
          const n2 = rng.int(2, 16);
          const t1 = rng.int(6, 24);
          const d = rng.int(2, t1 - 3);
          const rest = (n1 * (t1 - d)) / n2;
          return n1 !== n2 && Number.isInteger(rest) && rest >= 1 && d + rest !== t1 ? { n1, n2, t1, d, rest } : null;
        });
        const total = d + rest;
        const left = n1 * (t1 - d);
        return {
          prompt: fill(variant.text, { n1, n2, t1: withCount(t1, NOUNS.den), d, change: n2 > n1 ? 'zvýšil' : 'znížil' }),
          correct: fmtNum(total),
          distractors: options(total, [(n1 * t1) / n2, rest, d + ((t1 - d) * n2) / n1, t1]),
          explanation: `Po ${d} dňoch zostávala práca na ${t1} − ${d} = ${withCount(t1 - d, NOUNS.den)} pre ${n1} maliarov, teda ${n1} · ${t1 - d} = ${left} dní práce jedného maliara. ${n2} maliarom to trvalo ${left} : ${n2} = ${withCount(rest, NOUNS.den)}. Celkovo ${d} + ${rest} = ${withCount(total, NOUNS.den)}.`,
          commonMistake: `Nový počet maliarov pracoval až od ${d + 1}. dňa – k zostávajúcim dňom treba pripočítať aj ${withCount(d, NOUNS.den)} pred zmenou.`,
          difficulty: 3,
        };
      }
      default: {
        const { n1, t1, t2 } = retry(() => {
          const n1 = rng.int(2, 12);
          const t1 = rng.int(4, 20);
          const t2 = rng.int(Math.max(2, Math.ceil(t1 / 3)), t1 - 1);
          return (n1 * t1) % t2 !== 0 ? { n1, t1, t2 } : null;
        });
        const exact = (n1 * t1) / t2;
        const need = Math.ceil(exact);
        return {
          prompt: fill(variant.text, { n1, t1: withCount(t1, NOUNS.den), t2: withCount(t2, NOUNS.den) }),
          correct: fmtNum(need),
          distractors: options(need, [Math.floor(exact), Math.max(2, Math.round((n1 * t2) / t1)), n1 + t1 - t2]),
          explanation: `Celý zber je ${n1} · ${t1} = ${n1 * t1} dní práce jedného brigádnika. Za ${withCount(t2, NOUNS.den)} by to zvládlo ${n1 * t1} : ${t2} ${isInt(exact * 100) ? '=' : '≐'} ${fmtNum(Math.round(exact * 100) / 100)} brigádnika. Počet ľudí musí byť celé číslo, a s ${Math.floor(exact)} by zber trval dlhšie, preto treba aspoň ${need} brigádnikov.`,
          commonMistake: `Tu sa zaokrúhľuje vždy nahor: s ${Math.floor(exact)} brigádnikmi by zber za ${withCount(t2, NOUNS.den)} nestihli.`,
          difficulty: 3,
        };
      }
    }
  },
};
