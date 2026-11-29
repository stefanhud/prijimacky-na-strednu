import { fill, fmtNum, fmtUnit } from '../../format';
import { NOUNS, TIMES_WORDS, withCount } from '../../forms';
import { lcm } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * More word problems solved with an equation (2026-11-10): until now the topic had four situations
 * of the kind x + (x + d) = s, and every mock test took one of them. These six need an equation
 * with brackets, three unknown parts, working backwards, or a fraction of work done per hour:
 * tickets at two prices, three groups, a number someone thinks of, numbers in a row, two machines
 * working together and „o koľko rokov bude otec dvakrát starší“. Our own contexts.
 */
interface WordVariant extends Variant {
  kind: 'vstupenky' | 'skupiny' | 'myslene' | 'po-sebe' | 'praca' | 'vek';
}

const VARIANTS: WordVariant[] = [
  {
    id: 'vstupenky',
    kind: 'vstupenky',
    text: 'Na školské divadelné predstavenie sa predalo {n} vstupeniek spolu za {total}. Vstupenka pre dospelého stála {p1}, pre dieťa {p2}. Koľko detských vstupeniek sa predalo?',
  },
  {
    id: 'skupiny',
    kind: 'skupiny',
    text: 'Na brigáde v sade nazbierali tri skupiny spolu {total} jabĺk. Druhá skupina nazbierala o {d} viac ako prvá a tretia {times} toľko ako prvá. Koľko kilogramov jabĺk nazbierala {which} skupina?',
  },
  {
    id: 'myslene',
    kind: 'myslene',
    text: 'Myslím si číslo. Keď ho vynásobím číslom {a}, {step} a výsledok vydelím číslom {c}, dostanem {r}. Ktoré číslo si myslím?',
  },
  {
    id: 'po-sebe',
    kind: 'po-sebe',
    text: 'Súčet troch po sebe idúcich {numbers} čísel je {sum}. Ktoré z týchto troch čísel je {which}?',
  },
  {
    id: 'praca',
    kind: 'praca',
    text: 'Starší traktor by celé pole zoral za {a}, novší za {b}. Za koľko hodín zorú pole, ak budú pracovať oba traktory naraz?',
  },
  {
    id: 'vek',
    kind: 'vek',
    text: 'Otec má {a} a jeho dcéra {b}. O koľko rokov bude otec {times} starší ako dcéra?',
  },
];

/** Numbers in a row: the word after „po sebe idúcich“ (genitive plural) and the step between them. */
const IN_A_ROW = [
  { word: 'prirodzených', step: 1 },
  { word: 'párnych', step: 2 },
  { word: 'nepárnych', step: 2 },
] as const;

/** Hours two tractors need alone (the older, slower one first) – pairs for which the time together is a whole number. */
export const WORK_PAIRS: readonly (readonly [number, number])[] = [
  [6, 3],
  [12, 4],
  [12, 6],
  [15, 10],
  [24, 12],
  [30, 20],
  [30, 15],
  [30, 6],
  [20, 5],
  [24, 8],
  [18, 9],
  [28, 21],
];

const WHICH_GROUP = ['prvá', 'druhá', 'tretia'];

export const slovneUlohyViac: MathTemplate = {
  id: 'slovne-ulohy-viac',
  title: 'Slovné úlohy: vstupenky, tri skupiny, myslené číslo, čísla po sebe, spoločná práca, vek',
  topic: 'slovne-ulohy',
  params:
    'vstupenky: 60–200 kusov, dospelý 4–8 €, dieťa 2–4 €; skupiny: prvá 20–80 kg, rozdiel 5–30 kg, tretia dvakrát alebo trikrát toľko; myslené číslo 3–30, násobenie 2–6, delenie 2–5; čísla po sebe: prostredné 10–60; traktory: 3–30 hodín; vek: dcéra 5–16 rokov, otec o 20–32 rokov starší',
  constraints:
    'všetky výsledky sú celé čísla; pri vstupenkách sa predalo aspoň 20 vstupeniek každého druhu; spoločný čas traktorov vychádza v celých hodinách; otec bude dvakrát (trikrát) starší najskôr o 2 roky',
  mistakes:
    'vstupenky: počet vstupeniek pre dospelých, tržba vydelená jednou cenou; skupiny: množstvo inej skupiny, tretina súčtu; myslené číslo: kroky v pôvodnom poradí, nesprávne obrátené sčítanie; čísla po sebe: prostredné číslo, krok 1 pri párnych a nepárnych číslach, tretina súčtu braná ako najmenšie (najväčšie) číslo – nesprávne možnosti sú na oboch stranách správnej; traktory: priemer alebo súčet časov; vek: dnešný rozdiel vekov, rovnica bez pripočítania rokov dcére',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const eur = (x: number) => fmtUnit(x, '€');
    const num = (x: number) => fmtNum(x);

    switch (variant.kind) {
      case 'vstupenky': {
        const { n, kids, p1, p2 } = retry(() => {
          const p1 = rng.pick([4, 5, 6, 8]);
          const p2 = rng.pick([2, 3, 4]);
          const n = rng.pick([60, 80, 90, 100, 120, 150, 160, 180, 200]);
          const kids = rng.int(4, n / 5 - 4) * 5;
          return p2 < p1 && kids !== n - kids ? { n, kids, p1, p2 } : null;
        });
        const adults = n - kids;
        const total = kids * p2 + adults * p1;
        return {
          prompt: fill(variant.text, { n, total: eur(total), p1: eur(p1), p2: eur(p2) }),
          correct: num(kids),
          distractors: [adults, Math.round(total / (p1 + p2)), n / 2, Math.round(total / p2 - n), kids + 10, kids - 10, kids + 5, kids + 20].filter((x) => x > 0 && x !== kids).map(num),
          explanation:
            `Ak sa predalo x detských vstupeniek, vstupeniek pre dospelých bolo ${n} − x. Tržba: ${p2} · x + ${p1} · (${n} − x) = ${num(total)}. ` +
            `Po roznásobení ${num(p1 * n)} − ${p1 - p2}x = ${num(total)}, teda ${p1 - p2}x = ${num(p1 * n - total)} a x = ${kids}. ` +
            `Skúška: ${kids} · ${p2} + ${adults} · ${p1} = ${num(kids * p2)} + ${num(adults * p1)} = ${num(total)} €.`,
          commonMistake: `${adults} je počet vstupeniek pre dospelých. Označ si neznámou to, na čo sa úloha pýta, a na konci urob skúšku s tržbou.`,
          difficulty: 3,
        };
      }
      case 'skupiny': {
        const m = rng.pick([2, 3]);
        const x = rng.int(4, 16) * 5;
        const d = rng.int(1, 6) * 5;
        const kg = (v: number) => fmtUnit(v, 'kg');
        const amounts = [x, x + d, m * x];
        const total = amounts[0] + amounts[1] + amounts[2];
        const i = rng.int(0, 2);
        const answer = amounts[i];
        return {
          prompt: fill(variant.text, { total: kg(total), d: kg(d), times: TIMES_WORDS[m], which: WHICH_GROUP[i] }),
          correct: kg(answer),
          distractors: [...amounts.filter((_, j) => j !== i), Math.round(total / 3), Math.round((total - d) / 3), answer + d, answer + 5].filter((v) => v !== answer).map(kg),
          explanation:
            `Ak prvá skupina nazbierala x kg, druhá nazbierala x + ${d} a tretia ${m}x. Spolu: x + (x + ${d}) + ${m}x = ${num(total)}, teda ${m + 2}x = ${num(total)} − ${d} = ${num(total - d)} a x = ${x}. ` +
            `Prvá skupina: ${x} kg, druhá: ${x} + ${d} = ${x + d} kg, tretia: ${m} · ${x} = ${m * x} kg.` +
            (i === 0 ? '' : ` Odpoveď: ${num(answer)} kg.`),
          commonMistake: 'Všetky tri množstvá vyjadri pomocou toho istého x (prvá skupina). Na konci sa vráť k otázke – pýta sa na jednu konkrétnu skupinu.',
          difficulty: 3,
          unit: 'kg',
        };
      }
      case 'myslene': {
        const { a, b, c, x, r, plus } = retry(() => {
          const a = rng.int(2, 6);
          const c = rng.int(2, 5);
          const x = rng.int(3, 30);
          const b = rng.int(2, 20);
          const plus = rng.chance(0.5);
          const before = a * x + (plus ? b : -b);
          // Three different numbers in the three steps, and a result that is not the number itself.
          return a !== c && b !== a && b !== c && before > 0 && before % c === 0 && before / c !== x ? { a, b, c, x, r: before / c, plus } : null;
        });
        const back = r * c;
        return {
          prompt: fill(variant.text, { a, c, r, step: plus ? `k súčinu pripočítam ${b}` : `od súčinu odčítam ${b}` }),
          correct: num(x),
          distractors: [(back + (plus ? b : -b)) / a, back + (plus ? -b : b), back / a, x + 1, x - 1, x + a]
            .filter((v) => Number.isInteger(v) && v > 0 && v !== x)
            .map(num),
          explanation:
            `Postupuj od konca a každý krok obráť. Pred delením bolo ${r} · ${c} = ${back}. Pred ${plus ? 'pripočítaním' : 'odčítaním'} čísla ${b} bolo ${back} ${plus ? '−' : '+'} ${b} = ${a * x}. ` +
            `Pred násobením: ${a * x} : ${a} = ${x}. Skúška: (${a} · ${x} ${plus ? '+' : '−'} ${b}) : ${c} = ${plus ? a * x + b : a * x - b} : ${c} = ${r}.`,
          commonMistake: `Kroky treba obrátiť v opačnom poradí a s opačnou operáciou: namiesto delenia násobiť, namiesto ${plus ? 'pripočítania odčítať' : 'odčítania pripočítať'}, namiesto násobenia deliť.`,
          difficulty: 2,
        };
      }
      case 'po-sebe': {
        const row = rng.pick(IN_A_ROW);
        const middle = retry(() => {
          const v = rng.int(10, 60);
          return row.word === 'prirodzených' || (v % 2 === 0) === (row.word === 'párnych') ? v : null;
        });
        const largest = rng.chance(0.6);
        const answer = middle + (largest ? row.step : -row.step);
        const sum = 3 * middle;
        // Wrong options on both sides of the answer – the middle number, a step of 1 instead of 2 and a
        // third of the sum taken as the smallest (largest) number – so that the answer is not simply
        // the largest (smallest) option. With even numbers it always was (a pupil's report, 2026-11-29).
        const dir = largest ? 1 : -1;
        return {
          prompt: fill(variant.text, { numbers: row.word, sum, which: largest ? 'najväčšie' : 'najmenšie' }),
          correct: num(answer),
          distractors: [middle, ...(row.step === 2 ? [middle + dir] : []), answer + dir * row.step, middle - dir * row.step, sum - middle]
            .filter((v) => v > 0 && v !== answer)
            .map(num),
          explanation:
            `Ak je prostredné číslo x, čísla sú x − ${row.step}, x a x + ${row.step}. Ich súčet je 3x = ${sum}, teda x = ${middle}. ` +
            `Čísla sú ${middle - row.step}, ${middle} a ${middle + row.step}; ${largest ? 'najväčšie' : 'najmenšie'} z nich je ${answer}.`,
          commonMistake:
            row.step === 2
              ? `Po sebe idúce ${row.word === 'párnych' ? 'párne' : 'nepárne'} čísla sa líšia o 2, nie o 1. A ${middle} je prostredné číslo, nie najmenšie ani najväčšie.`
              : `${middle} je prostredné číslo (tretina súčtu). Otázka sa pýta na ${largest ? 'najväčšie' : 'najmenšie'} z troch čísel.`,
          difficulty: 2,
        };
      }
      case 'praca': {
        const [a, b] = rng.pick(WORK_PAIRS);
        const t = (a * b) / (a + b);
        const l = lcm(a, b);
        return {
          prompt: fill(variant.text, { a: withCount(a, NOUNS.hodina), b: withCount(b, NOUNS.hodina) }),
          correct: num(t),
          distractors: [(a + b) / 2, a + b, Math.abs(a - b), Math.min(a, b) / 2, t + 1, t + 2].filter((v) => Number.isInteger(v) && v > 0 && v !== t).map(num),
          explanation:
            `Starší traktor zorie za hodinu 1/${a} poľa, novší 1/${b} poľa. Spolu zorú za hodinu 1/${a} + 1/${b} = ${l / a}/${l} + ${l / b}/${l} = ${l / a + l / b}/${l} = 1/${t} poľa. ` +
            `Celé pole teda zorú za ${withCount(t, NOUNS.hodina)}.`,
          commonMistake: `Časy sa nesčítajú ani nepriemerujú – spolu musia byť traktory rýchlejšie ako ten rýchlejší z nich (${withCount(Math.min(a, b), NOUNS.hodina)}). Sčítaj, akú časť poľa zorú za jednu hodinu.`,
          difficulty: 3,
        };
      }
      default: {
        const { a, b, m, x } = retry(() => {
          const m = rng.pick([2, 3]);
          const b = rng.int(5, 16);
          const x = rng.int(2, 12);
          const a = m * (b + x) - x;
          return a - b >= 20 && a - b <= 32 && a <= 50 ? { a, b, m, x } : null;
        });
        return {
          prompt: fill(variant.text, { a: withCount(a, NOUNS.rok), b: withCount(b, NOUNS.rok), times: TIMES_WORDS[m] }),
          correct: num(x),
          distractors: [a - b, a - m * b, Math.round(a / m) - b, b + x, x + 2, x + 1].filter((v) => v > 0 && v !== x).map(num),
          explanation:
            `O x rokov bude mať otec ${a} + x a dcéra ${b} + x rokov. Má platiť ${a} + x = ${m} · (${b} + x), teda ${a} + x = ${m * b} + ${m}x. ` +
            `Odtiaľ ${m - 1 === 1 ? 'x' : `${m - 1}x`} = ${a} − ${m * b} = ${a - m * b}${m - 1 === 1 ? '' : ` a x = ${x}`}. Skúška: otec bude mať ${a + x} a dcéra ${b + x} rokov, ${m} · ${b + x} = ${a + x}.`,
          commonMistake: `Starnú obaja – roky treba pripočítať otcovi aj dcére. Výpočet ${a} + x = ${m} · ${b} zabúda, že aj dcéra bude staršia.`,
          difficulty: 3,
        };
      }
    }
  },
};
