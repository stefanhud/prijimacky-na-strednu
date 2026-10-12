import { fill, fmtMoney, fmtNum, fmtPercent, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

/**
 * Percentages in the multi-step situations the real test likes (T9 2024–2026 analysis): a rise in
 * percentage points that gives the whole, the rise needed to undo a discount, growth over several
 * periods, and „o koľko percent“ between two prices. Our own contexts; every answer is computed.
 * Counts in the texts are at least 5, so the nouns after them keep one form.
 */
interface PercentVariant extends Variant {
  kind: 'obsadenost' | 'navrat' | 'rast' | 'sporenie' | 'o-kolko';
}

const VARIANTS: PercentVariant[] = [
  {
    id: 'autobus',
    kind: 'obsadenost',
    text: 'Autobus bol pri odchode zo stanice obsadený na {p1}. Na prvej zastávke pristúpilo {n} cestujúcich a nikto nevystúpil. Obsadenosť autobusu stúpla na {p2}. Koľko miest má autobus?',
  },
  {
    id: 'parkovisko',
    kind: 'obsadenost',
    text: 'O ôsmej ráno bolo parkovisko pri nákupnom centre obsadené na {p1}. Do desiatej prišlo ďalších {n} áut a žiadne neodišlo. Obsadenosť parkoviska stúpla na {p2}. Koľko parkovacích miest má parkovisko?',
  },
  {
    id: 'navrat',
    kind: 'navrat',
    text: 'Lyže stáli {price}. Počas jarnej akcie ich zlacnili o {p}. Po skončení akcie chce obchod vrátiť pôvodnú cenu. O koľko percent musí zvýšiť akciovú cenu?',
  },
  {
    id: 'sledovatelia',
    kind: 'rast',
    text: 'Školský kanál na sociálnej sieti mal {m1} {a} sledovateľov. Každý mesiac sa počet sledovateľov zvýšil o {p} oproti predchádzajúcemu mesiacu. Koľko sledovateľov mal kanál {m2}?',
  },
  {
    id: 'sporenie',
    kind: 'sporenie',
    text: 'Babka uložila do banky {deposit} s ročnou úrokovou sadzbou {p}. Úrok sa každý rok pripíše k peniazom na účte a babka nič nevyberá. Koľko eur bude na účte po dvoch rokoch? Daň z úroku neber do úvahy.',
  },
  {
    id: 'o-kolko',
    kind: 'o-kolko',
    text: 'Mesačný lístok na mestskú dopravu stál {old}. Od januára stojí {new}. O koľko percent lístok zdražel?',
  },
];

/** Months as „v januári“ – {m1} and {m2} – with the number of monthly steps between them. */
const MONTH_SPANS: [string, string, number][] = [
  ['v januári', 'v marci', 2],
  ['v januári', 'v apríli', 3],
  ['v septembri', 'v novembri', 2],
  ['v septembri', 'v decembri', 3],
  ['v marci', 'v máji', 2],
];

/** Decreases whose undoing gives a whole number of percent: −20 % → +25 %, −50 % → +100 % … */
const UNDO: [number, number][] = [
  [20, 25],
  [50, 100],
  [60, 150],
  [75, 300],
  [80, 400],
];

const euro = (x: number) => fmtUnit(x, '€');

export const percentaVPraxi: MathTemplate = {
  id: 'percenta-v-praxi',
  title: 'Percentá v praxi: percentuálne body, návrat ceny, rast, „o koľko percent“',
  topic: 'percenta',
  params:
    'obsadenosť: autobus 40–100 miest, parkovisko 200–800 miest, nárast o 5–25 percentuálnych bodov; návrat: zľava 20, 50, 60, 75 alebo 80 %; rast: 1 000–9 000 sledovateľov, +10, +20 alebo +50 % mesačne počas 2–3 mesiacov; sporenie: 1 000–9 000 € (po 100), 2–5 % na 2 roky; zdraženie: 10–40 €, +5 až +50 %',
  constraints: 'všetky výsledky sú celé čísla, len suma na účte môže mať centy',
  mistakes:
    'obsadenosť: počet ľudí vydelený novou alebo pôvodnou obsadenosťou, zabudnuté · 100; návrat: rovnaké percento ako zľava; rast: rovnaký prírastok každý mesiac (bez zloženia), o mesiac menej; sporenie: jednoduchý úrok; zdraženie: rozdiel vydelený novou cenou, rozdiel v eurách',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    switch (variant.kind) {
      case 'obsadenost': {
        const bus = variant.id === 'autobus';
        const { cap, p1, p2 } = retry(() => {
          const cap = bus ? rng.pick(range(40, 100, 10)) : rng.pick(range(200, 800, 50));
          const p1 = rng.pick(range(40, 80, 5));
          const p2 = p1 + rng.pick(range(5, 25, 5));
          const ok = p2 <= 95 && [p1, p2].every((p) => Number.isInteger((cap * p) / 100)) && (cap * (p2 - p1)) / 100 >= 5;
          return ok ? { cap, p1, p2 } : null;
        });
        const n = (cap * (p2 - p1)) / 100;
        const d = p2 - p1;
        return {
          prompt: fill(variant.text, { p1: fmtPercent(p1), p2: fmtPercent(p2), n }),
          correct: fmtNum(cap),
          distractors: [(n * 100) / p2, (n * 100) / p1, (cap * p2) / 100, n * d, n + cap / 10, cap / 2]
            .map((x) => Math.round(x))
            .filter((x) => x > 0)
            .map((x) => fmtNum(x)),
          explanation: `Obsadenosť stúpla o ${fmtNum(p2)} − ${fmtNum(p1)} = ${fmtNum(d)} percentuálnych bodov. Týchto ${fmtPercent(d)} je ${fmtNum(n)} miest, teda 1 % je ${fmtNum(n)} : ${fmtNum(d)} = ${fmtNum(n / d)} a všetky miesta (100 %) sú ${fmtNum(n / d)} · 100 = ${fmtNum(cap)}.`,
          commonMistake: `${fmtNum(n)} nových ${bus ? 'cestujúcich' : 'áut'} zodpovedá len nárastu o ${fmtPercent(d)}, nie celej obsadenosti ${fmtPercent(p2)}.`,
          difficulty: 3,
        };
      }
      case 'navrat': {
        const [p, q] = rng.pick(UNDO);
        const price = retry(() => {
          const price = rng.pick(range(120, 600, 20));
          return Number.isInteger((price * (100 - p)) / 100) ? price : null;
        });
        const sale = (price * (100 - p)) / 100;
        return {
          prompt: fill(variant.text, { price: euro(price), p: fmtPercent(p) }),
          correct: fmtPercent(q),
          distractors: [p, 100 - p, 2 * p, Math.round((p * 100) / (100 + p)), q + 10].map(fmtPercent),
          explanation: `Akciová cena je ${fmtPercent(100 - p)} pôvodnej, teda ${euro(sale)}. Treba ju zvýšiť o ${euro(price - sale)}, čo je ${fmtNum(price - sale)} : ${fmtNum(sale)} · 100 = ${fmtPercent(q)} z akciovej ceny.`,
          commonMistake: `Zvýšenie o ${fmtPercent(p)} by nestačilo – počíta sa z nižšej, akciovej ceny (${euro(sale)}), nie z pôvodnej.`,
          difficulty: 3,
          unit: '%',
        };
      }
      case 'rast': {
        const [m1, m2, steps] = rng.pick(MONTH_SPANS);
        const p = rng.pick([10, 20, 50]);
        const a = rng.pick(range(1000, 9000, 1000));
        const result = Math.round(a * (1 + p / 100) ** steps);
        const linear = a * (1 + (steps * p) / 100);
        const oneLess = Math.round(a * (1 + p / 100) ** (steps - 1));
        return {
          prompt: fill(variant.text, { m1, m2, a, p: fmtPercent(p) }),
          correct: fmtNum(result),
          distractors: [linear, oneLess, Math.round(a * (1 + p / 100) ** (steps + 1)), a + (a * p) / 100, (a * steps * p) / 100].map((x) => fmtNum(x)),
          explanation: `Každý mesiac sa počet sledovateľov násobí číslom ${fmtNum(1 + p / 100)}. Za ${steps} mesiace: ${fmtNum(a)} · ${fmtNum(1 + p / 100)}${steps === 2 ? '²' : '³'} = ${fmtNum(result)}.`,
          commonMistake: `Percentá sa počítajú vždy z počtu v predchádzajúcom mesiaci, ktorý stále rastie. Pripočítať každý mesiac ${fmtNum((a * p) / 100)} (dáva ${fmtNum(linear)}) nestačí.`,
          difficulty: 3,
        };
      }
      case 'sporenie': {
        const deposit = rng.pick(range(1000, 9000, 100));
        const p = rng.int(2, 5);
        const after = Math.round(deposit * (1 + p / 100) ** 2 * 100) / 100;
        const simple = deposit * (1 + (2 * p) / 100);
        return {
          prompt: fill(variant.text, { deposit: euro(deposit), p: fmtPercent(p) }),
          correct: fmtMoney(after),
          distractors: [simple, deposit * (1 + p / 100), after - deposit, deposit * (1 + p / 100) ** 3].map((x) => fmtMoney(Math.round(x * 100) / 100)),
          explanation: `Po prvom roku je na účte ${fmtNum(deposit)} · ${fmtNum(1 + p / 100)} = ${fmtMoney(deposit * (1 + p / 100))}, po druhom roku ${fmtMoney(deposit * (1 + p / 100))} · ${fmtNum(1 + p / 100)} = ${fmtMoney(after)}.`,
          commonMistake: `V druhom roku sa úrok počíta aj z úroku z prvého roka. Dvakrát ${fmtPercent(p)} z pôvodného vkladu dáva len ${fmtMoney(simple)}.`,
          difficulty: 3,
          unit: '€',
        };
      }
      default: {
        const { old, p } = retry(() => {
          const old = rng.int(10, 40);
          const p = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]);
          const fresh = (old * (100 + p)) / 100;
          const back = Math.round(((fresh - old) / fresh) * 1000) / 10;
          return Number.isInteger(fresh * 100) && back !== p ? { old, p } : null;
        });
        const fresh = (old * (100 + p)) / 100;
        const diff = fresh - old;
        return {
          prompt: fill(variant.text, { old: fmtMoney(old), new: fmtMoney(fresh) }),
          correct: fmtPercent(p),
          distractors: [Math.round((diff / fresh) * 1000) / 10, Math.round(diff * 100) / 100, 100 + p, Math.round((old / fresh) * 1000) / 10, p * 2].map(fmtPercent),
          explanation: `Lístok zdražel o ${fmtMoney(fresh)} − ${fmtMoney(old)} = ${fmtMoney(diff)}. To je ${fmtNum(diff)} : ${fmtNum(old)} · 100 = ${fmtPercent(p)} z pôvodnej ceny.`,
          commonMistake: `Percentá zdraženia sa počítajú z pôvodnej ceny (${fmtMoney(old)}), nie z novej.`,
          difficulty: 2,
          unit: '%',
        };
      }
    }
  },
};
