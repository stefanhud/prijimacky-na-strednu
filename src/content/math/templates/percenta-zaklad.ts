import { fill, fmtMoney, fmtNum, fmtPercent, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

/**
 * Four kinds of percentage questions, one per variant: the part from the whole, the number of
 * percent, the whole from the part, and simple interest for one year.
 * Every count in the texts is at least 5, so the nouns after it keep one form ("žiakov", "lístkov").
 */
const VARIANTS: Variant[] = [
  {
    id: 'cast',
    text: 'Do školy chodí {total} žiakov. {p} z nich prichádza do školy na bicykli. Koľko žiakov prichádza do školy na bicykli?',
  },
  {
    id: 'pocet-percent',
    text: 'V tombole bolo {total} lístkov a {part} z nich vyhrávalo. Koľko percent lístkov vyhrávalo?',
  },
  {
    id: 'zaklad',
    text: 'Ema si už našetrila {part}, čo je {p} ceny bicykla, ktorý si chce kúpiť. Koľko eur stojí bicykel?',
  },
  {
    id: 'urok',
    text: 'Pán Kováč uložil do banky {deposit} s ročnou úrokovou sadzbou {p}. Koľko eur úroku mu banka pripíše po jednom roku? Daň z úroku neber do úvahy.',
  },
];

export const percentaZaklad: MathTemplate = {
  id: 'percenta-zaklad',
  title: 'Časť, základ, počet percent, úrok',
  topic: 'percenta',
  params:
    'časť: 200–900 žiakov (po 20), 5–40 % (po 5); počet percent: 40–500 lístkov, 2–75 %; základ: cena 100–600 € (po 10), 10–80 % (po 5); úrok: vklad 1 000–20 000 € (po 500), sadzba 1–4 % (po 0,5)',
  constraints: 'všetky výsledky sú celé čísla, len úrok môže mať centy; počty v textoch sú aspoň 5',
  mistakes:
    'časť: doplnok do 100 %, posun desatinnej čiarky, delenie namiesto násobenia; počet percent: obrátený pomer, doplnok; základ: násobenie namiesto delenia, zvyšok do ceny; úrok: vklad aj s úrokom, posun čiarky',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    switch (variant.id) {
      case 'cast': {
        const { total, p } = retry(() => {
          const total = rng.pick(range(200, 900, 20));
          const p = rng.pick(range(5, 40, 5));
          return (total * p) % 100 === 0 ? { total, p } : null;
        });
        const part = (total * p) / 100;
        return {
          prompt: fill(variant.text, { total, p: fmtPercent(p) }),
          correct: fmtNum(part),
          distractors: [total - part, part * 10, part / 10, Math.round(total / p), p, part + 10].map((x) => fmtNum(x)),
          explanation: `${fmtPercent(p)} z ${fmtNum(total)} je ${fmtNum(total)} · ${fmtNum(p / 100)} = ${fmtNum(part)}.`,
          commonMistake: `Pozor na to, na čo sa pýta otázka: ${fmtNum(total - part)} je počet žiakov, ktorí na bicykli nechodia (zvyšných ${fmtPercent(100 - p)}).`,
          difficulty: 1,
        };
      }
      case 'pocet-percent': {
        const { total, part, p } = retry(() => {
          const total = rng.pick(range(40, 500, 10));
          const p = rng.int(2, 75);
          const part = (total * p) / 100;
          return Number.isInteger(part) && part >= 5 ? { total, part, p } : null;
        });
        return {
          prompt: fill(variant.text, { total, part }),
          correct: fmtPercent(p),
          distractors: [100 - p, part, p * 10, Math.round((total / part) * 10) / 10, p + 5, p - 1].filter((x) => x > 0).map(fmtPercent),
          explanation: `Počet percent = časť : celok · 100 = ${fmtNum(part)} : ${fmtNum(total)} · 100 = ${fmtPercent(p)}.`,
          commonMistake: `Počet vyhrávajúcich lístkov (${fmtNum(part)}) nie je počet percent – treba ho porovnať s celkovým počtom lístkov.`,
          difficulty: 2,
          unit: '%',
        };
      }
      case 'zaklad': {
        const { price, p } = retry(() => {
          const price = rng.pick(range(100, 600, 10));
          const p = rng.pick(range(10, 80, 5));
          return (price * p) % 100 === 0 ? { price, p } : null;
        });
        const saved = (price * p) / 100;
        const euro = (x: number) => fmtUnit(x, '€');
        return {
          prompt: fill(variant.text, { part: euro(saved), p: fmtPercent(p) }),
          correct: euro(price),
          distractors: [(saved * p) / 100, price - saved, saved + p, (saved * 100) / (100 - p), price + saved]
            .filter((x) => x > 0)
            .map((x) => euro(Math.round(x * 100) / 100)),
          explanation: `${fmtPercent(p)} ceny je ${euro(saved)}, teda 1 % je ${fmtNum(saved)} : ${fmtNum(p)} = ${fmtNum(saved / p)} € a celá cena (100 %) je ${fmtNum(saved / p)} · 100 = ${euro(price)}.`,
          commonMistake: `Našetrená suma je len časť ceny. Výpočet ${fmtPercent(p)} z ${euro(saved)} = ${euro((saved * p) / 100)} hľadá časť našetrenej sumy, nie cenu bicykla.`,
          difficulty: 2,
          unit: '€',
        };
      }
      default: {
        const deposit = rng.pick(range(1000, 20000, 500));
        const p = rng.pick(range(10, 40, 5)) / 10;
        const interestCents = deposit * p; // deposit · p / 100 in euros = deposit · p cents
        return {
          prompt: fill(variant.text, { deposit: fmtUnit(deposit, '€'), p: fmtPercent(p) }),
          correct: fmtMoney(interestCents / 100),
          distractors: [deposit + interestCents / 100, interestCents / 10, interestCents, interestCents / 1000, (2 * interestCents) / 100].map(fmtMoney),
          explanation: `Úrok za jeden rok je ${fmtPercent(p)} z vkladu: ${fmtNum(deposit)} · ${fmtNum(p / 100)} = ${fmtMoney(interestCents / 100)}.`,
          commonMistake: `Otázka sa pýta len na úrok. ${fmtMoney(deposit + interestCents / 100)} je suma na účte aj s vkladom.`,
          difficulty: 2,
          unit: '€',
        };
      }
    }
  },
};
