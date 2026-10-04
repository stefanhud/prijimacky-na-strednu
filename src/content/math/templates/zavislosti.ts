import { fill, fmtMoney, fmtNum, fmtUnit, NBSP } from '../../format';
import { NOUNS, withCount } from '../../forms';
import type { Difficulty, TextTable } from '../../types';
import { clock } from '../expr';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

type Form = 'tarif-cena' | 'tarif-rovnako' | 'taxi-cena' | 'taxi-km' | 'autobus-trvanie' | 'autobus-spoj';

interface ZavislostiVariant extends Variant {
  form: Form;
}

const TARIFY = 'Mobilný operátor ponúka dva tarify. Ich ceny sú v tabuľke.';
const TAXI = 'Taxislužba účtuje jazdu podľa cenníka v tabuľke.';
const AUTOBUS = 'V tabuľke je časť cestovného poriadku autobusovej linky 3.';

const VARIANTS: ZavislostiVariant[] = [
  { id: 'tarif-cena', text: `${TARIFY} Koľko eur zaplatí {name} za mesiac v tarife {tarif}, ak prevolá {minutes}?`, form: 'tarif-cena' },
  {
    id: 'tarif-rovnako',
    text: `${TARIFY} Pri koľkých minútach hovoru za mesiac stojí tarif A rovnako veľa ako tarif B?`,
    form: 'tarif-rovnako',
  },
  { id: 'taxi-cena', text: `${TAXI} Koľko eur stojí jazda dlhá {km}?`, form: 'taxi-cena' },
  { id: 'taxi-km', text: `${TAXI} Jazda stála {price}. Koľko kilometrov bola jazda dlhá?`, form: 'taxi-km' },
  {
    id: 'autobus-trvanie',
    text: `${AUTOBUS} Koľko minút trvá cesta {k}. spojom zo zastávky {a} na zastávku {b}?`,
    form: 'autobus-trvanie',
  },
  {
    id: 'autobus-spoj',
    text: `${AUTOBUS} {name} musí byť na zastávke {b} najneskôr o {t}. O koľkej najneskôr môže odísť autobusom zo zastávky {a}?`,
    form: 'autobus-spoj',
    types: ['mc'],
  },
];

const NAMES = ['Tamara', 'Peter', 'Ema', 'Jakub', 'Nina', 'Matej', 'Sofia', 'Samuel'];
const STOPS = ['Námestie', 'Nemocnica', 'Pod hájom', 'Železničná stanica', 'Sídlisko Juh', 'Lesná', 'Kúpalisko', 'Športová hala'];

const minutes = (n: number) => `${fmtNum(n)}${NBSP}min`;
/** "8.05" read as the decimal number 8,05 (the mistake of subtracting times like decimals). */
const asDecimal = (t: number) => Math.floor(t / 60) * 100 + (t % 60);

interface Problem {
  vars: Record<string, string>;
  /** Number answer, or a clock time for MC-only variants. */
  answer: number;
  wrong: number[];
  steps: string;
  mistakeNote: string;
  difficulty: Difficulty;
  table: TextTable;
  kind: 'money' | 'number' | 'km' | 'min' | 'clock';
}

export const zavislosti: MathTemplate = {
  id: 'zavislosti',
  title: 'Závislosti z praxe',
  topic: 'zavislosti',
  params:
    'tarify: poplatok A 3–10 €, B o 2–8 € vyšší, minúta 6–12 centov (A) a 2–5 centov (B), 40–200 minút; taxi: nástupné 1,50–3,50 €, 0,60–1,20 € za km, 3–25 km; autobus: 5 zastávok, 3–11 min medzi nimi, 3 spoje s odstupom 20–45 min',
  constraints:
    'ceny sú v celých centoch; tarify sa vyrovnajú pri celom počte minút (20–300); pri spojoch sa jazda môže v špičke predĺžiť o 0–2 min na úsek; najneskorší spoj nikdy nie je posledný v tabuľke',
  mistakes:
    'zabudnutý mesačný poplatok alebo nástupné; delenie rozdielu poplatkov jednou cenou namiesto rozdielu cien; odčítanie časov ako desatinných čísel (8.05 − 7.48 = 57); spoj, ktorý príde neskoro',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const name = rng.pick(NAMES);
    const p = retry((): Problem | null => {
      if (variant.form === 'tarif-cena' || variant.form === 'tarif-rovnako') {
        // Amounts in cents.
        const feeA = rng.int(3, 10) * 100;
        const feeB = feeA + rng.int(2, 8) * 100;
        const perA = rng.int(6, 12);
        const perB = rng.int(2, 5);
        const table: TextTable = {
          header: ['', 'Tarif A', 'Tarif B'],
          rows: [
            ['Mesačný poplatok', fmtMoney(feeA / 100), fmtMoney(feeB / 100)],
            ['Cena za 1 minútu hovoru', fmtMoney(perA / 100), fmtMoney(perB / 100)],
          ],
        };
        if (variant.form === 'tarif-cena') {
          const m = rng.int(8, 40) * 5;
          const useA = rng.chance(0.5);
          const [fee, per, otherFee, otherPer] = useA ? [feeA, perA, feeB, perB] : [feeB, perB, feeA, perA];
          const total = fee + per * m;
          return {
            vars: { name, tarif: useA ? 'A' : 'B', minutes: withCount(m, NOUNS.minuta) },
            answer: total / 100,
            wrong: [(per * m) / 100, (otherFee + otherPer * m) / 100, (fee + otherPer * m) / 100],
            steps: `Mesačný poplatok ${fmtMoney(fee / 100)} + ${m} · ${fmtMoney(per / 100)} = ${fmtMoney(fee / 100)} + ${fmtMoney((per * m) / 100)} = ${fmtMoney(total / 100)}.`,
            mistakeNote: 'K cene za minúty treba pripočítať aj mesačný poplatok – platí sa, aj keď nevoláš.',
            difficulty: 1,
            table,
            kind: 'money',
          };
        }
        const x = (feeB - feeA) / (perA - perB);
        if (!Number.isInteger(x) || x < 20 || x > 300) return null;
        const byA = (feeB - feeA) / perA;
        const byB = (feeB - feeA) / perB;
        return {
          vars: {},
          answer: x,
          wrong: [Number.isInteger(byA) ? byA : x + 20, Number.isInteger(byB) ? byB : x - 20, (feeB - feeA) / 100, x + 10, x - 10],
          steps: `Pri x minútach zaplatíš v tarife A ${fmtNum(feeA / 100)} + ${fmtNum(perA / 100)} · x eur, v tarife B ${fmtNum(feeB / 100)} + ${fmtNum(perB / 100)} · x eur. Rovnako veľa: ${fmtNum(feeA / 100)} + ${fmtNum(perA / 100)} · x = ${fmtNum(feeB / 100)} + ${fmtNum(perB / 100)} · x, teda ${fmtNum((perA - perB) / 100)} · x = ${fmtNum((feeB - feeA) / 100)} a x = ${fmtNum(x)}. Kontrola: ${fmtMoney((feeA + perA * x) / 100)} v oboch tarifoch.`,
          mistakeNote: `Rozdiel mesačných poplatkov (${fmtMoney((feeB - feeA) / 100)}) treba deliť rozdielom cien za minútu (${fmtMoney((perA - perB) / 100)}), nie cenou za minútu v jednom tarife.`,
          difficulty: 3,
          table,
          kind: 'number',
        };
      }

      if (variant.form === 'taxi-cena' || variant.form === 'taxi-km') {
        const start = rng.int(3, 7) * 50;
        const per = rng.int(6, 12) * 10;
        const km = rng.int(3, 25);
        const total = start + per * km;
        const table: TextTable = {
          header: ['Cenník', 'Cena'],
          rows: [
            ['Nástupné', fmtMoney(start / 100)],
            ['Každý kilometer jazdy', fmtMoney(per / 100)],
          ],
        };
        if (variant.form === 'taxi-cena') {
          return {
            vars: { km: fmtUnit(km, 'km') },
            answer: total / 100,
            wrong: [(per * km) / 100, ((start + per) * km) / 100, (start + per * (km - 1)) / 100, (start + per * (km + 1)) / 100],
            steps: `Nástupné ${fmtMoney(start / 100)} + ${km} · ${fmtMoney(per / 100)} = ${fmtMoney(start / 100)} + ${fmtMoney((per * km) / 100)} = ${fmtMoney(total / 100)}.`,
            mistakeNote: 'Nástupné sa platí len raz za jazdu, nie za každý kilometer.',
            difficulty: 1,
            table,
            kind: 'money',
          };
        }
        const withoutStart = total / per;
        return {
          vars: { price: fmtMoney(total / 100) },
          answer: km,
          wrong: [Number.isInteger(withoutStart) ? withoutStart : km + 2, km + 1, km - 1, Math.round((total + start) / per), km + 3],
          steps: `Od ceny odčítaj nástupné: ${fmtMoney(total / 100)} − ${fmtMoney(start / 100)} = ${fmtMoney((total - start) / 100)}. To je cena za kilometre: ${fmtNum((total - start) / 100)} : ${fmtNum(per / 100)} = ${km}. Jazda bola dlhá ${fmtUnit(km, 'km')}.`,
          mistakeNote: 'Najprv odčítaj nástupné. Až zvyšok ceny sa delí cenou za jeden kilometer.',
          difficulty: 2,
          table,
          kind: 'km',
        };
      }

      // Timetable: 5 stops, 3 connections; in the rush hour a segment can take up to 2 minutes longer.
      const stops = rng.shuffle(STOPS).slice(0, 5);
      const gaps = [0, 1, 2, 3].map(() => rng.int(3, 11));
      const first = rng.int(6 * 12 + 4, 7 * 12 + 4) * 5;
      const step = rng.int(4, 9) * 5;
      const runs = [0, 1, 2].map((k) => {
        const times = [first + k * step];
        for (const g of gaps) times.push(times[times.length - 1] + g + (k === 1 ? rng.int(0, 2) : 0));
        return times;
      });
      const table: TextTable = {
        header: ['Zastávka', '1. spoj', '2. spoj', '3. spoj'],
        rows: stops.map((s, i) => [s, ...runs.map((r) => clock(r[i]))]),
      };
      const a = rng.int(0, 3);
      const b = rng.int(a + 1, 4);

      if (variant.form === 'autobus-trvanie') {
        const k = rng.int(0, 2);
        const [dep, arr] = [runs[k][a], runs[k][b]];
        const d = arr - dep;
        const decimal = asDecimal(arr) - asDecimal(dep);
        const crosses = Math.floor(arr / 60) !== Math.floor(dep / 60);
        const fullHour = Math.floor(arr / 60) * 60;
        return {
          vars: { k: String(k + 1), a: stops[a], b: stops[b] },
          answer: d,
          wrong: [
            crosses ? decimal : d + 10,
            b < 4 ? runs[k][b + 1] - dep : d - 3,
            a > 0 ? arr - runs[k][a - 1] : d + 4,
            arr - runs[k][0],
            d + 5,
          ],
          steps:
            `Autobus odchádza zo zastávky ${stops[a]} o ${clock(dep)} a na zastávku ${stops[b]} príde o ${clock(arr)}. ` +
            (!crosses
              ? `Cesta trvá ${arr % 60} − ${dep % 60} = ${minutes(d)}.`
              : arr === fullHour
                ? `Od ${clock(dep)} do ${clock(arr)} je to ${minutes(d)}.`
                : `Od ${clock(dep)} do ${clock(fullHour)} je to ${minutes(fullHour - dep)}, od ${clock(fullHour)} do ${clock(arr)} ${minutes(arr - fullHour)}, spolu ${minutes(d)}.`),
          mistakeNote: crosses
            ? `Časy sa neodčítajú ako desatinné čísla: ${clock(arr)} − ${clock(dep)} nie je ${minutes(decimal)}, lebo hodina má 60 minút, nie 100.`
            : `Čítaj správny stĺpec (${k + 1}. spoj) a správne riadky – časy jednotlivých spojov sa môžu líšiť.`,
          difficulty: 2,
          table,
          kind: 'min',
        };
      }

      // Latest connection that arrives at b by time t (never the last one, so a later bus is the trap).
      const k = rng.int(0, 1);
      const slots: number[] = [];
      for (let t = runs[k][b]; t < runs[k + 1][b]; t++) if (t % 5 === 0) slots.push(t);
      const t = slots.length ? rng.pick(slots) : runs[k][b];
      return {
        vars: { name, a: stops[a], b: stops[b], t: clock(t) },
        answer: runs[k][a],
        wrong: [runs[k + 1][a], runs[k][b], k > 0 ? runs[k - 1][a] : runs[k][a] - 5, t - (runs[k][b] - runs[k][a]) - 5, runs[k][a] + 10],
        steps: `${k + 1}. spoj príde na zastávku ${stops[b]} o ${clock(runs[k][b])}, to stihne. ${k + 2}. spoj príde až o ${clock(runs[k + 1][b])}, to je neskoro. Musí teda ísť ${k + 1}. spojom, ktorý odchádza zo zastávky ${stops[a]} o ${clock(runs[k][a])}.`,
        mistakeNote: `Pozri sa, kedy spoj príde na zastávku ${stops[b]} – nie kedy odchádza. ${k + 2}. spoj príde o ${clock(runs[k + 1][b])}, čo je po ${clock(t)}.`,
        difficulty: 2,
        table,
        kind: 'clock',
      };
    });

    const show = (x: number) => {
      switch (p.kind) {
        case 'money':
          return fmtMoney(x);
        case 'km':
          return fmtUnit(x, 'km');
        case 'min':
          return minutes(x);
        case 'clock':
          return clock(x);
        default:
          return fmtNum(x);
      }
    };
    const step = p.kind === 'money' ? 0.5 : p.kind === 'clock' ? 5 : 2;
    return {
      prompt: fill(variant.text, p.vars),
      correct: show(p.answer),
      distractors: [...p.wrong, p.answer + step, p.answer - step, p.answer + 2 * step]
        .filter((x) => x > 0 && (p.kind === 'money' || Number.isInteger(x)))
        .map(show),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: p.kind === 'money' ? '€' : p.kind === 'km' ? 'km' : p.kind === 'min' ? 'min' : undefined,
      table: p.table,
    };
  },
};
