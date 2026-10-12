import { fill, fmtNum, fmtPercent, joinList } from '../../format';
import { BAG_ITEMS, withCount } from '../../forms';
import { gcd, range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Probability in two steps (T9 2023–2026 ask it in context and often in percent): a draw after one
 * piece was taken out, how many tickets to add for a given chance, number cards with a condition,
 * and the sum of two dice. Everything is counted by code.
 */
interface ProbVariant extends Variant {
  kind: 'po-vybrati' | 'pridat-nevyherne' | 'pridat-vyherne' | 'karticky' | 'kocky';
  items?: 'cukrik' | 'zeton';
}

const VARIANTS: ProbVariant[] = [
  {
    id: 'cukriky',
    kind: 'po-vybrati',
    items: 'cukrik',
    text: 'Peter má v krabičke {list}. Bez pozerania si vzal {first} a zjedol ho. Aká je pravdepodobnosť, že si potom bez pozerania vezme {target}?',
  },
  {
    id: 'zetony',
    kind: 'po-vybrati',
    items: 'zeton',
    text: 'Lukáš vložil do vrecúška {list}. Bez pozerania vytiahol {first} a odložil ho bokom. Aká je pravdepodobnosť, že potom vytiahne {target}?',
  },
  {
    id: 'tombola',
    kind: 'pridat-nevyherne',
    text: 'V tombole je {n} lístkov a {w} z nich vyhráva. Koľko lístkov, ktoré nevyhrávajú, treba do tomboly pridať, aby bola pravdepodobnosť výhry {p}?',
  },
  {
    id: 'tombola-vyherne',
    kind: 'pridat-vyherne',
    text: 'V tombole je {n} lístkov a {w} z nich vyhráva. Koľko výherných lístkov treba do tomboly pridať, aby bola pravdepodobnosť výhry {p}?',
  },
  {
    id: 'karticky',
    kind: 'karticky',
    text: 'Na stole leží {n} kartičiek s číslami od 1 do {n}, na každej je iné číslo. Eva bez pozerania otočí jednu kartičku. Aká je pravdepodobnosť, že na nej bude {condition}? Výsledok zapíš v percentách.',
  },
  {
    id: 'kocky',
    kind: 'kocky',
    text: 'Adam hodí naraz dvoma hracími kockami a sčíta čísla, ktoré na nich padli. Aká je pravdepodobnosť, že súčet bude {condition}?',
  },
];

interface Fraction {
  num: number;
  den: number;
}

const reduce = (num: number, den: number): Fraction => {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
};
const show = (f: Fraction) => `${f.num}/${f.den}`;
const showReduced = (num: number, den: number) => {
  const r = reduce(num, den);
  return r.num === num ? `${num}/${den}` : `${num}/${den} = ${show(r)}`;
};
/** Fractions as options, without zero, one, or the answer's value again. */
const fractionOptions = (answer: Fraction, candidates: [number, number][]) =>
  candidates
    .filter(([n, d]) => n > 0 && n < d && n * answer.den !== answer.num * d)
    .map(([n, d]) => show(reduce(n, d)));
const FRACTION_NOTE = ' Výsledok zapíš ako zlomok v základnom tvare.';

const isPrime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);

/** Card conditions: the words after „bude“, which numbers fit, and a typical miscount. */
const CARD_CONDITIONS: { text: string; fits: (x: number) => boolean; rule: string; mistake: string; miscount: (n: number) => number }[] = [
  ...[
    [3, 'tromi'],
    [4, 'štyrmi'],
    [6, 'šiestimi'],
    [7, 'siedmimi'],
    [9, 'deviatimi'],
  ].map(([k, word]) => ({
    text: `číslo deliteľné ${word}`,
    fits: (x: number) => x % (k as number) === 0,
    rule: `násobky čísla ${k}`,
    mistake: `Násobkov čísla ${k} je toľko, koľkokrát sa ${k} celé zmestí do počtu kartičiek.`,
    miscount: (n: number) => Math.ceil(n / (k as number)),
  })),
  {
    text: 'prvočíslo',
    fits: isPrime,
    rule: 'prvočísla',
    mistake: 'Číslo 1 nie je prvočíslo, ale 2 áno – je to jediné párne prvočíslo.',
    miscount: (n) => range(1, n).filter((x) => x === 1 || isPrime(x)).length,
  },
  {
    text: 'číslo deliteľné tromi alebo piatimi',
    fits: (x) => x % 3 === 0 || x % 5 === 0,
    rule: 'násobky čísla 3 alebo 5',
    mistake: 'Čísla deliteľné tromi aj piatimi (15, 30, …) sa nesmú započítať dvakrát.',
    miscount: (n) => Math.floor(n / 3) + Math.floor(n / 5),
  },
  {
    text: 'dvojciferné číslo s rovnakými ciframi',
    fits: (x) => x >= 10 && x <= 99 && x % 11 === 0,
    rule: 'dvojciferné čísla s rovnakými ciframi',
    mistake: 'Hľadáme dvojciferné čísla s dvoma rovnakými ciframi: 11, 22, 33, …',
    miscount: (n) => Math.floor(n / 11) + 1,
  },
];

const DICE_PAIRS = range(1, 6).flatMap((a) => range(1, 6).map((b) => [a, b]));

export const pravdepodobnostViac: MathTemplate = {
  id: 'pravdepodobnost-viac',
  title: 'Pravdepodobnosť v dvoch krokoch: po vybratí, pridanie lístkov, kartičky, dve kocky',
  topic: 'pravdepodobnost',
  params:
    'po vybratí: 2–3 druhy, 2–9 kusov z každého; tombola: 20–60 lístkov, 5–15 výherných, cieľ 5–50 %; kartičky: 20, 25 alebo 50 kartičiek; kocky: súčet 3–11 alebo väčší ako 6–10',
  constraints:
    'výsledky sú zlomky v základnom tvare alebo celé percentá; počet pridaných lístkov je celé kladné číslo; pri tombole je cieľová pravdepodobnosť iná ako pôvodná',
  mistakes:
    'po vybratí: zabudnuté odobratie kusu, odobratý kus iného druhu; tombola: celkový počet lístkov namiesto pridaných, pridané lístky nezvýšia celkový počet; kartičky: 1 ako prvočíslo, dvakrát započítané čísla, počet namiesto percent; kocky: všetky súčty rovnako pravdepodobné, dvojice bez poradia',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'po-vybrati': {
        const set = BAG_ITEMS[variant.items!].kinds as Record<string, { one: string; few: string; many: string }>;
        const kinds = rng.shuffle(Object.keys(set)).slice(0, rng.int(2, 3));
        // At least 3 of each, so „ich bolo spolu 6“ and „už len 5“ never need the 2–4 forms.
        const counts = kinds.map(() => rng.int(3, 9));
        const [first, target] = rng.chance(0.5) ? [0, 0] : [0, 1];
        const total = counts.reduce((a, b) => a + b, 0);
        const left = counts[target] - (first === target ? 1 : 0);
        const answer = reduce(left, total - 1);
        const list = joinList(kinds.map((k, i) => withCount(counts[i], set[k])));
        const same = first === target;
        return {
          prompt: fill(variant.text, { list, first: set[kinds[first]].one, target: set[kinds[target]].one }) + (type === 'open' ? FRACTION_NOTE : ''),
          correct: show(answer),
          distractors: fractionOptions(answer, [
            [counts[target], total],
            [same ? counts[target] : counts[target] - 1, total - 1],
            [left, total],
            [total - 1 - left, total - 1],
            [left + 1, total - 1],
          ]),
          explanation: `Na začiatku ich bolo spolu ${counts.join(' + ')} = ${total}, po prvom ťahu už len ${total - 1}. ${
            same
              ? `Prvý kus bol rovnakého druhu, preto sa počet priaznivých zmenší na ${counts[target]} − 1 = ${left}.`
              : `Prvý kus bol iného druhu, počet priaznivých zostáva ${left}.`
          } Pravdepodobnosť je ${showReduced(left, total - 1)}.`,
          commonMistake: same
            ? 'Odobratý kus chýba v počte všetkých kusov aj v počte priaznivých, lebo bol rovnakého druhu.'
            : 'Odobratý kus bol iného druhu – zmenší sa len počet všetkých kusov, priaznivé zostávajú.',
          difficulty: 3,
          answerKind: 'fraction',
        };
      }
      case 'pridat-nevyherne':
      case 'pridat-vyherne': {
        const winners = variant.kind === 'pridat-vyherne';
        const { n, w, p, add } = retry(() => {
          const n = rng.pick(range(20, 60, 5));
          const w = rng.int(5, 15);
          const p = rng.pick(winners ? [25, 40, 50] : [5, 10, 20, 25]);
          // nevýherné: w / (n + x) = p; výherné: (w + x) / (n + x) = p
          const add = winners ? (p * n - 100 * w) / (100 - p) : (100 * w) / p - n;
          return w < n && Number.isInteger(add) && add > 0 && add <= 60 ? { n, w, p, add } : null;
        });
        const newTotal = n + add;
        const q = fmtNum(p / 100);
        const steps = winners
          ? `Ak pridáme x výherných lístkov, výherných bude ${w} + x a všetkých ${n} + x. Má platiť ${w} + x = ${q} · (${n} + x), teda ${w} + x = ${fmtNum((p * n) / 100)} + ${q}x, ${fmtNum(1 - p / 100)}x = ${fmtNum((p * n) / 100 - w)} a x = ${add}. Skúška: ${w + add} : ${newTotal} = ${q}.`
          : `Výherné lístky (${w}) majú tvoriť ${fmtPercent(p)} všetkých, teda všetkých lístkov má byť ${w} : ${q} = ${newTotal}. Pridať ich treba ${newTotal} − ${n} = ${add}.`;
        return {
          prompt: fill(variant.text, { n, w, p: fmtPercent(p) }),
          correct: String(add),
          distractors: (winners
            ? [(p * n) / 100 - w, (p * n) / 100, newTotal, add + 5, add - 2, add + 1, add * 2]
            : [newTotal, newTotal - w, add + w, add + 10, add - 5, add + 1, add * 2]
          )
            .filter((x) => Number.isInteger(x) && x > 0 && x !== add)
            .map(String),
          explanation: steps,
          commonMistake: winners
            ? 'Pridané výherné lístky zvýšia počet výherných aj počet všetkých lístkov.'
            : `Otázka je, koľko lístkov treba pridať – nie koľko ich má byť spolu (${newTotal}).`,
          difficulty: 3,
        };
      }
      case 'karticky': {
        const { n, cond, count } = retry(() => {
          const n = rng.pick([20, 25, 50]);
          const cond = rng.pick(CARD_CONDITIONS);
          const count = range(1, n).filter(cond.fits).length;
          return count >= 2 ? { n, cond, count } : null;
        });
        const pct = (x: number) => (x / n) * 100;
        const fitting = range(1, n).filter(cond.fits);
        return {
          prompt: fill(variant.text, { n, condition: cond.text }),
          correct: fmtPercent(pct(count)),
          distractors: [pct(cond.miscount(n)), count, pct(n - count), pct(count - 1), pct(count + 2)]
            .filter((x) => x > 0 && x !== pct(count))
            .map(fmtPercent),
          explanation: `Vyhovujú ${cond.rule}: ${fitting.join(', ')} – to je ${count} z ${n} kartičiek. Pravdepodobnosť je ${count} : ${n} = ${fmtNum(count / n)}, teda ${fmtPercent(pct(count))}.`,
          commonMistake: cond.mistake,
          difficulty: 2,
          unit: '%',
        };
      }
      default: {
        const greater = rng.chance(0.4);
        const s = greater ? rng.int(6, 10) : rng.int(3, 11);
        const fits = DICE_PAIRS.filter(([a, b]) => (greater ? a + b > s : a + b === s));
        const unordered = fits.filter(([a, b]) => a <= b).length;
        const answer = reduce(fits.length, 36);
        return {
          prompt: fill(variant.text, { condition: greater ? `väčší ako ${s}` : String(s) }) + (type === 'open' ? FRACTION_NOTE : ''),
          correct: show(answer),
          distractors: fractionOptions(answer, [
            [unordered, 36],
            greater ? [12 - s, 11] : [1, 11],
            [unordered, 21],
            [36 - fits.length, 36],
            [fits.length, 12],
            [fits.length + 1, 36],
          ]),
          explanation: `Dve kocky môžu padnúť 6 · 6 = 36 spôsobmi (záleží na tom, ktorá kocka ukáže ktoré číslo). Počet vyhovujúcich možností: ${fits.length} (${fits.map(([a, b]) => `${a} + ${b}`).join(', ')}). Pravdepodobnosť je ${showReduced(fits.length, 36)}.`,
          commonMistake: 'Súčty nie sú rovnako pravdepodobné: 7 padne šiestimi spôsobmi, 2 len jedným. A 1 + 3 a 3 + 1 sú dva rôzne spôsoby – na prvej kocke padne niečo iné.',
          difficulty: greater ? 3 : 2,
          answerKind: 'fraction',
        };
      }
    }
  },
};
