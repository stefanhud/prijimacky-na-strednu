import { fill, fmtNum, fmtUnit } from '../../format';
import { NOUNS, withCount } from '../../forms';
import { gcd } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Ratios beyond „rozdeľ sumu v pomere a : b“ (2026-11-10, after comparing with T9 2026, where the
 * ratio task combined two ideas and 43 % of pupils solved it): three parts, a known difference
 * instead of the total, the whole from one part, a ratio that has to change, and a ratio hidden
 * in a rectangle or in the angles of a triangle. Our own contexts; every answer is computed.
 */
interface RatioVariant extends Variant {
  kind: 'tri-casti' | 'rozdiel' | 'celok' | 'doliat' | 'obdlznik' | 'uhly';
}

const VARIANTS: RatioVariant[] = [
  {
    id: 'beton',
    kind: 'tri-casti',
    text: 'Betón sa mieša z cementu, piesku a štrku v pomere {a} : {b} : {c} (podľa hmotnosti). Koľko kilogramov {what} treba na {total} betónu?',
  },
  {
    id: 'brigada',
    kind: 'rozdiel',
    text: 'Sestry Ema a Nina si rozdelili odmenu za brigádu v pomere {a} : {b}. Nina dostala o {diff} viac ako Ema. Koľko eur dostali spolu?',
  },
  {
    id: 'oriesky',
    kind: 'celok',
    text: 'Zmes orieškov obsahuje arašidy a mandle v pomere {a} : {b} (podľa hmotnosti). V balíčku je {x} mandlí. Koľko gramov váži obsah celého balíčka?',
  },
  {
    id: 'sirup',
    kind: 'doliat',
    text: 'Jana zmiešala sirup a vodu v pomere 1 : {b1} a pripravila tak {total} nápoja. Zdal sa jej príliš sladký. Koľko mililitrov vody má doliať, aby bol pomer sirupu a vody 1 : {b2}?',
  },
  {
    id: 'obdlznik',
    kind: 'obdlznik',
    text: 'Obdĺžnik má obvod {o} a dĺžky jeho strán sú v pomere {a} : {b}. Aký obsah má tento obdĺžnik?',
  },
  {
    id: 'uhly',
    kind: 'uhly',
    text: 'Veľkosti vnútorných uhlov trojuholníka sú v pomere {a} : {b} : {c}. Akú veľkosť má {which} z nich?',
  },
];

/** Concrete: cement, sand and gravel – genitive after „koľko kilogramov“ and nominative for the explanation. */
const CONCRETE = [
  { gen: 'cementu', nom: 'Cement' },
  { gen: 'piesku', nom: 'Piesok' },
  { gen: 'štrku', nom: 'Štrk' },
];
/** Mixing ratios cement : sand : gravel that are used for concrete of different strength. */
const CONCRETE_RATIOS: readonly (readonly [number, number, number])[] = [
  [1, 2, 3],
  [1, 2, 4],
  [1, 3, 5],
  [2, 3, 5],
  [1, 3, 6],
  [2, 5, 8],
];
/** Ratios of a triangle's angles: the parts add up to a divisor of 180 and the largest and smallest are unique. */
export const ANGLE_RATIOS: readonly (readonly [number, number, number])[] = [
  [1, 2, 3],
  [2, 3, 4],
  [1, 3, 5],
  [2, 3, 5],
  [1, 4, 5],
  [3, 4, 5],
  [2, 5, 8],
  [3, 5, 7],
  [4, 5, 6],
  [1, 2, 6],
  [2, 3, 7],
  [1, 5, 6],
  [3, 7, 8],
  [5, 6, 7],
  [2, 7, 9],
];

const deg = (x: number) => `${fmtNum(x)}°`;
const parts = (n: number) => withCount(n, NOUNS.diel);

export const pomerVPraxi: MathTemplate = {
  id: 'pomer-v-praxi',
  title: 'Pomer v praxi: tri časti, známy rozdiel, celok z časti, zmena pomeru, pomer strán a uhlov',
  topic: 'pomer',
  params:
    'betón: pomery ako 1 : 2 : 4, 60–800 kg; odmena: pomer a : b z čísel 2–9 s rozdielom aspoň 2 dielov, diel 5–40 €; oriešky: pomer z čísel 2–7, diel 10–50 g; nápoj: 1 : 3 až 1 : 6, sirupu 50–250 ml; obdĺžnik: pomer z čísel 1–7, diel 2–9 cm; uhly: 15 pomerov, ktorých súčet delí 180',
  constraints: 'všetky diely vychádzajú celé; pri odmene sa časti líšia aspoň o 2 diely (rozdiel nie je jeden diel); pri uhloch je najväčší aj najmenší uhol jediný, pomer 1 : … sa pýta na najväčší uhol a nesprávne možnosti sú na oboch stranách správnej',
  mistakes:
    'betón: iná zložka, jeden diel, tretina; odmena: rozdiel braný ako jeden diel, časť jednej sestry; oriešky: len arašidy, mandle vynásobené počtom dielov; nápoj: všetka voda namiesto doliatej, rozdiel pomerov bez sirupu; obdĺžnik: celý obvod namiesto polovice, súčet strán; uhly: iný uhol, jeden diel, súčet 360°, o diel viac',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const coprimePair = (max: number) =>
      retry(() => {
        const a = rng.int(1, max - 1);
        const b = rng.int(a + 1, max);
        return gcd(a, b) === 1 ? { a, b } : null;
      });

    switch (variant.kind) {
      case 'tri-casti': {
        const ratio = rng.pick(CONCRETE_RATIOS);
        const sum = ratio[0] + ratio[1] + ratio[2];
        const k = rng.pick([10, 20, 25, 30, 40, 50]);
        const i = rng.int(0, 2);
        const kg = (x: number) => fmtUnit(x, 'kg');
        const answer = ratio[i] * k;
        return {
          prompt: fill(variant.text, { a: ratio[0], b: ratio[1], c: ratio[2], what: CONCRETE[i].gen, total: kg(sum * k) }),
          correct: kg(answer),
          distractors: [...ratio.filter((_, j) => j !== i).map((r) => r * k), k, (sum * k) / 3, (sum * k) / ratio[i], answer + k, answer * 2]
            .filter((x) => Number.isInteger(x) && x !== answer)
            .map(kg),
          explanation: `Počet dielov: ${ratio.join(' + ')} = ${sum}. Jeden diel: ${fmtNum(sum * k)} : ${sum} = ${k} kg. ${CONCRETE[i].nom} tvorí ${parts(ratio[i])}: ${ratio[i]} · ${k} = ${fmtNum(answer)} kg.`,
          commonMistake: `Čísla v pomere sú v rovnakom poradí ako zložky v zadaní: cement, piesok, štrk. Jeden diel (${k} kg) ešte nie je odpoveď, ak zložka tvorí viac dielov.`,
          difficulty: 2,
          unit: 'kg',
        };
      }
      case 'rozdiel': {
        // Shares that sisters could agree on (not 1 : 6), and at least two parts apart, so the difference is not one part.
        const { a, b } = retry(() => {
          const pair = coprimePair(9);
          return pair.a >= 2 && pair.b - pair.a >= 2 ? pair : null;
        });
        const k = rng.pick([5, 6, 8, 10, 12, 15, 20, 25, 30, 40]);
        const eur = (x: number) => fmtUnit(x, '€');
        const diff = (b - a) * k;
        const answer = (a + b) * k;
        return {
          prompt: fill(variant.text, { a, b, diff: eur(diff) }),
          correct: eur(answer),
          distractors: [diff * (a + b), b * k, a * k, diff * b, answer + diff, answer - diff].filter((x) => x !== answer).map(eur),
          explanation:
            `Nina má o ${b} − ${a} = ${parts(b - a)} viac ako Ema a tento rozdiel je ${fmtNum(diff)} €. Jeden diel je teda ${fmtNum(diff)} : ${b - a} = ${k} €. ` +
            `Spolu je ${a} + ${b} = ${a + b} dielov: ${a + b} · ${k} = ${fmtNum(answer)} €.`,
          commonMistake: `${fmtNum(diff)} € nie je jeden diel – je to rozdiel ${b} − ${a} = ${parts(b - a)}. Najprv zisti, koľko eur pripadá na jeden diel.`,
          difficulty: 3,
          unit: '€',
        };
      }
      case 'celok': {
        const { a, b } = retry(() => {
          const [a, b] = [rng.int(2, 7), rng.int(2, 7)];
          return a !== b && gcd(a, b) === 1 ? { a, b } : null;
        });
        const k = rng.pick([10, 15, 20, 25, 30, 40, 50]);
        const g = (x: number) => fmtUnit(x, 'g');
        const x = b * k;
        const answer = (a + b) * k;
        return {
          prompt: fill(variant.text, { a, b, x: g(x) }),
          correct: g(answer),
          distractors: [a * k, x * (a + b), x * a, (x * b) / a, answer + x, answer - k].filter((v) => Number.isInteger(v) && v !== answer).map(g),
          explanation: `Mandle tvoria ${parts(b)} zmesi a vážia ${fmtNum(x)} g, teda jeden diel je ${fmtNum(x)} : ${b} = ${k} g. Celá zmes má ${a} + ${b} = ${a + b} dielov: ${a + b} · ${k} = ${fmtNum(answer)} g.`,
          commonMistake: `K mandliam patrí druhé číslo pomeru (${b}), lebo sú v zadaní uvedené ako druhé. ${fmtNum(a * k)} g je len hmotnosť arašidov – pýtame sa na celý balíček.`,
          difficulty: 2,
          unit: 'g',
        };
      }
      case 'doliat': {
        const b1 = rng.int(3, 6);
        const b2 = rng.int(b1 + 1, 9);
        const syrup = rng.pick([50, 100, 150, 200, 250]);
        const ml = (x: number) => fmtUnit(x, 'ml');
        const total = syrup * (1 + b1);
        const water = b1 * syrup;
        const answer = (b2 - b1) * syrup;
        return {
          prompt: fill(variant.text, { b1, b2, total: ml(total) }),
          correct: ml(answer),
          distractors: [b2 * syrup, (b2 - b1) * total, syrup, water, b2 * syrup - total, answer + syrup].filter((x) => Number.isInteger(x) && x > 0 && x !== answer).map(ml),
          explanation:
            `V nápoji je 1 + ${b1} = ${1 + b1} dielov, jeden diel je ${fmtNum(total)} : ${1 + b1} = ${fmtNum(syrup)} ml. Sirupu je teda ${fmtNum(syrup)} ml a vody ${b1} · ${fmtNum(syrup)} = ${fmtNum(water)} ml. ` +
            `Pri pomere 1 : ${b2} patrí k ${fmtNum(syrup)} ml sirupu ${b2} · ${fmtNum(syrup)} = ${fmtNum(b2 * syrup)} ml vody. Doliať treba ${fmtNum(b2 * syrup)} − ${fmtNum(water)} = ${fmtNum(answer)} ml.`,
          commonMistake: `${fmtNum(b2 * syrup)} ml je všetka voda v novom nápoji. V nápoji už ${fmtNum(water)} ml vody je, doliať treba len rozdiel. Množstvo sirupu sa nemení.`,
          difficulty: 3,
          unit: 'ml',
        };
      }
      case 'obdlznik': {
        const { a, b } = coprimePair(7);
        const k = rng.int(2, 9);
        const o = 2 * (a + b) * k;
        const area = a * b * k * k;
        return {
          prompt: fill(variant.text, { a, b, o: fmtUnit(o, 'cm') }),
          correct: fmtUnit(area, 'cm²'),
          distractors: [4 * area, (a + b) * k, o * k, area / 2, a * b * k, area + o].filter((x) => Number.isInteger(x) && x !== area).map((x) => fmtUnit(x, 'cm²')),
          explanation:
            `Dve susedné strany majú spolu polovicu obvodu: ${fmtNum(o)} : 2 = ${fmtNum(o / 2)} cm. To je ${a} + ${b} = ${a + b} dielov, jeden diel je ${fmtNum(o / 2)} : ${a + b} = ${k} cm. ` +
            `Strany merajú ${a} · ${k} = ${a * k} cm a ${b} · ${k} = ${b * k} cm, obsah je ${a * k} · ${b * k} = ${fmtNum(area)} cm².`,
          commonMistake: `Obvod tvoria štyri strany, nie dve – v pomere ${a} : ${b} sa delí polovica obvodu (${fmtNum(o / 2)} cm). Ak delíš celý obvod, vyjdú strany dvakrát dlhšie.`,
          difficulty: 3,
          unit: 'cm²',
        };
      }
      default: {
        const ratio = rng.pick(ANGLE_RATIOS);
        const sum = ratio[0] + ratio[1] + ratio[2];
        const unit = 180 / sum;
        // With a ratio 1 : … the smallest angle is one part and no wrong option would be smaller than
        // it, so such ratios ask for the largest angle. (The random draws stay as they were.)
        const largest = rng.chance(0.6) || ratio[0] === 1;
        const shown = rng.shuffle(ratio);
        const part = largest ? ratio[2] : ratio[0];
        const answer = part * unit;
        const [small, middle, large] = ratio.map((r) => r * unit);
        // Wrong options on both sides of the answer, so that it is not simply the largest (smallest)
        // option, as it was in about two tasks of three (2026-11-29): beyond the largest angle the sum
        // taken as 360° or one part too many, below the smallest angle one part.
        const beyond = [2 * answer, (360 / sum) * ratio[1], answer + unit].find((x) => x > answer && x < 180);
        return {
          prompt: fill(variant.text, { a: shown[0], b: shown[1], c: shown[2], which: largest ? 'najväčší' : 'najmenší' }),
          correct: deg(answer),
          distractors: (largest ? [beyond ?? answer, middle, unit, small] : [unit, 2 * answer, middle, large])
            .concat([(360 / sum) * ratio[1], answer + unit])
            .filter((x) => Number.isInteger(x) && x !== answer && x < 180)
            .map(deg),
          explanation: `Súčet vnútorných uhlov trojuholníka je 180°. Počet dielov: ${shown.join(' + ')} = ${sum}, jeden diel je 180° : ${sum} = ${deg(unit)}. ${largest ? 'Najväčší' : 'Najmenší'} uhol má ${parts(part)}: ${part} · ${deg(unit)} = ${deg(answer)}.`,
          commonMistake: `V pomere sa delí súčet uhlov trojuholníka, teda 180°, nie 360°. A ${deg(unit)} je len jeden diel – ${largest ? 'najväčší' : 'najmenší'} uhol má ${parts(part)}.`,
          difficulty: 2,
          unit: '°',
        };
      }
    }
  },
};
