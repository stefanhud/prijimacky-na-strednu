import { fill, fmtMoney, fmtNum, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

/**
 * Calculations with decimal numbers in everyday situations: change after shopping, the difference
 * of two jumps, and the price of a weighed amount. All money is computed in cents.
 * The number of rolls is 5–10, so "rožkov" keeps one form.
 */
const VARIANTS: Variant[] = [
  {
    id: 'nakup',
    text: 'Mama kúpila {n} rožkov po {p1} a mlieko za {p2}. Zaplatila bankovkou v hodnote {paid}. Koľko eur jej vydali?',
  },
  {
    id: 'skok',
    text: 'Pri skoku do diaľky skočila Sára {a} a Lea {b}. O koľko metrov skočila Sára ďalej ako Lea?',
  },
  {
    id: 'syr',
    text: 'Kilogram syra stojí {pkg}. Koľko eur zaplatíš za {m} syra?',
  },
  {
    id: 'latka',
    text: 'Meter látky stojí {pkg}. Koľko eur stojí kus látky dlhý {m}?',
  },
];

export const desatinneOperacie: MathTemplate = {
  id: 'desatinne-operacie',
  title: 'Počítanie s desatinnými číslami',
  topic: 'desatinne-cisla',
  params:
    'nákup: 5–10 rožkov po 0,09–0,25 €, mlieko 0,79–1,49 €, bankovka 5 € alebo 10 €; skok: 3,05–4,95 m a o 0,05–1,20 m menej; syr/látka: 6–24 € za kg alebo meter (po 0,20 €), množstvo 0,15–2,4 (po 0,05)',
  constraints: 'všetky ceny vychádzajú presne na centy; pri skoku má jeden výkon jedno a druhý dve desatinné miesta',
  mistakes:
    'nákup: zabudnuté násobenie počtom rožkov, cena nákupu namiesto výdavku; skok: čísla zarovnané sprava (4,35 − 3,8 ako 435 − 38), súčet; cena: posun desatinnej čiarky, delenie namiesto násobenia',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    switch (variant.id) {
      case 'nakup': {
        const { n, c1, c2, paid } = retry(() => {
          const n = rng.int(5, 10);
          const c1 = rng.int(9, 25);
          const c2 = rng.pick(range(79, 149, 10));
          const paid = rng.pick([500, 1000]);
          return n * c1 + c2 < paid - 50 ? { n, c1, c2, paid } : null;
        });
        const cost = n * c1 + c2;
        const change = paid - cost;
        const eur = (cents: number) => fmtMoney(cents / 100);
        return {
          prompt: fill(variant.text, { n, p1: eur(c1), p2: eur(c2), paid: fmtUnit(paid / 100, '€') }),
          correct: eur(change),
          distractors: [cost, paid - c1 - c2, paid - n * (c1 + c2), change + c1, change * 10].filter((c) => c > 0).map(eur),
          explanation: `Rožky: ${n} · ${eur(c1)} = ${eur(n * c1)}. Spolu s mliekom: ${eur(n * c1)} + ${eur(c2)} = ${eur(cost)}. Vydajú: ${fmtNum(paid / 100, 2)} − ${fmtNum(cost / 100, 2)} = ${eur(change)}.`,
          commonMistake: `Cena jedného rožka sa musí vynásobiť počtom rožkov. Výpočet ${fmtNum(paid / 100)} − ${fmtNum(c1 / 100, 2)} − ${fmtNum(c2 / 100, 2)} počíta len s jedným rožkom.`,
          difficulty: 2,
          unit: '€',
        };
      }
      case 'skok': {
        const { a, b } = retry(() => {
          const a = rng.pick(range(305, 495, 5)); // centimetres, two decimals in metres
          const b = a - rng.pick(range(5, 120, 5));
          return b >= 280 && b % 10 === 0 && a % 10 !== 0 ? { a, b } : null;
        });
        const m = (cm: number) => fmtUnit(cm / 100, 'm');
        const rightAligned = a - b / 10; // 4,35 − 3,8 computed as 435 − 38 → 3,97
        return {
          prompt: fill(variant.text, { a: m(a), b: m(b) }),
          correct: m(a - b),
          distractors: [rightAligned / 100, (a + b) / 100, (a - b) / 10, (a - b + 10) / 100, (a - b - 5) / 100]
            .filter((x) => x > 0)
            .map((x) => fmtUnit(Math.round(x * 100) / 100, 'm')),
          explanation: `Odčítame pod sebou desatinnú čiarku pod desatinnou čiarkou: ${fmtNum(a / 100)} − ${fmtNum(b / 100, 2)} = ${fmtNum((a - b) / 100)}.`,
          commonMistake: `Čísla sa nesmú zarovnať sprava. ${fmtNum(b / 100)} je to isté ako ${fmtNum(b / 100, 2)}, nie ${fmtNum(b / 1000, 2)}.`,
          difficulty: 2,
          unit: 'm',
        };
      }
      default: {
        const unit = variant.id === 'syr' ? 'kg' : 'm';
        const { cents, hundredths } = retry(() => {
          const cents = rng.pick(range(600, 2400, 20));
          const hundredths = rng.pick(range(15, 240, 5)); // amount · 100
          return hundredths % 100 !== 0 && (cents * hundredths) % 100 === 0 ? { cents, hundredths } : null;
        });
        const price = (cents * hundredths) / 100; // in cents
        const eur = (c: number) => fmtMoney(c / 100);
        return {
          prompt: fill(variant.text, { pkg: eur(cents), m: fmtUnit(hundredths / 100, unit) }),
          correct: eur(price),
          distractors: [price * 10, price / 10, (cents * 100) / hundredths, cents + hundredths, price + cents / 10]
            .map((c) => Math.round(c))
            .filter((c) => c > 0)
            .map(eur),
          explanation: `Cena = cena za 1 ${unit} · množstvo = ${fmtNum(cents / 100, 2)} · ${fmtNum(hundredths / 100)} = ${eur(price)}.`,
          commonMistake: `Pri násobení desatinných čísel má výsledok toľko desatinných miest, koľko majú oba činitele spolu. Odhad pomôže: ${fmtNum(hundredths / 100)} ${unit} je ${hundredths < 100 ? 'menej' : 'viac'} ako 1 ${unit}, takže cena je ${hundredths < 100 ? 'nižšia' : 'vyššia'} ako ${eur(cents)}.`,
          difficulty: 2,
          unit: '€',
        };
      }
    }
  },
};
