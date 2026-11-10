import { fill, fmtNum, fmtPercent } from '../../format';
import { NOUNS, withCount } from '../../forms';
import type { TextTable } from '../../types';
import { range, type Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Data tasks of the kind the real test has five to seven of (T9 2023–2026): a percentage from a bar
 * chart with rounding, a missing share in a table, growth between two years, and „Ktoré tvrdenie
 * je nepravdivé?“ checked against a chart. All data are invented; every number is computed.
 */
interface DataVariant extends Variant {
  kind: 'aspon' | 'chyba' | 'rast' | 'rast-ktory' | 'tvrdenia';
}

const VARIANTS: DataVariant[] = [
  {
    id: 'citanie',
    kind: 'aspon',
    text: 'Diagram ukazuje, koľko kníh prečítali cez leto žiaci 9. ročníka. Koľko percent žiakov prečítalo aspoň {k}? Výsledok zaokrúhli na celé číslo.',
  },
  {
    id: 'kruzky',
    kind: 'chyba',
    text: 'Každý z {n} žiakov školy chodí práve na jeden krúžok. Tabuľka ukazuje, aká časť žiakov chodí na ktorý krúžok, jeden údaj však chýba. Koľko žiakov chodí na {club} krúžok?',
  },
  {
    id: 'navstevnost',
    kind: 'rast',
    text: 'Tabuľka ukazuje počet návštevníkov mestských zariadení v rokoch 2024 a 2025. O koľko percent stúpol počet návštevníkov {place} v roku 2025 oproti roku 2024? Výsledok zaokrúhli na celé číslo.',
    types: ['open'],
  },
  {
    id: 'navstevnost-mc',
    kind: 'rast-ktory',
    text: 'Tabuľka ukazuje počet návštevníkov mestských zariadení v rokoch 2024 a 2025. V ktorom zariadení stúpol počet návštevníkov v roku 2025 oproti roku 2024 o viac ako {p}?',
    types: ['mc'],
  },
  {
    id: 'sutaz',
    kind: 'tvrdenia',
    text: 'Diagram ukazuje, koľko bodov získali družstvá v školskej súťaži. Ktoré z tvrdení je nepravdivé?',
    types: ['mc'],
  },
];

const CLUBS = ['výtvarný', 'dramatický', 'športový', 'robotický', 'spevácky', 'šachový'];

/** Shown in the table (nom) and asked about (gen: „počet návštevníkov kina“). */
export const PLACES = [
  { nom: 'Mestský bazén', gen: 'mestského bazéna' },
  { nom: 'Kino', gen: 'kina' },
  { nom: 'Múzeum', gen: 'múzea' },
  { nom: 'Hvezdáreň', gen: 'hvezdárne' },
  { nom: 'Zimný štadión', gen: 'zimného štadióna' },
];

export const TEAMS = ['Červení', 'Modrí', 'Zelení', 'Žltí', 'Bieli'];

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Growth in percent from a to b. */
const growth = (a: number, b: number) => ((b - a) / a) * 100;
/** Rounding to a whole number is unambiguous: the value is not near x,5. */
const clearRound = (x: number) => Math.abs(Math.abs(x % 1) - 0.5) > 0.05;
/** „7,0“, „27,4“: one decimal place, so the rounding step is visible. */
const oneDecimal = (x: number) => fmtNum(x, 1);

/** A statement about the chart: its true or false wording, and the fact that decides it. */
interface Claim {
  text: (truth: boolean) => string;
  check: (truth: boolean) => string;
}

/** Statements about five teams' points; null if the data don't allow a true and a false one of each kind. */
function claimsFor(rng: Rng, points: number[]): Claim[] | null {
  const order = range(0, 4).sort((a, b) => points[b] - points[a]);
  const [best, second] = order;
  const total = sum(points);
  const max = points[best];
  const min = points[order[4]];
  const [hi, lo] = rng.shuffle(range(0, 4)).slice(0, 2).sort((a, b) => points[b] - points[a]);
  const diff = points[hi] - points[lo];
  const pairs = range(0, 4).flatMap((a) => range(0, 4).filter((b) => points[a] > points[b]).map((b) => [a, b]));
  const twice = pairs.filter(([a, b]) => points[a] > 2 * points[b]);
  // Clearly less than twice, but still more points, so the statement is tempting.
  const notTwice = pairs.filter(([a, b]) => points[a] < 2 * points[b] - 2);
  if (!twice.length || !notTwice.length || diff < 5) return null;
  const [truePair, falsePair] = [rng.pick(twice), rng.pick(notTwice)];
  const twicePair = (t: boolean) => (t ? truePair : falsePair);
  const off = (x: number, steps: number[]) => x + rng.pick(steps) * (rng.chance(0.5) ? 1 : -1);
  const wrongDiff = off(diff, [2, 3, 4]);
  const wrongTotal = off(total, [10, 20]);
  const wrongAvg = off(total / 5, [1, 2, 3]);
  const wrongRange = off(max - min, [2, 3, 4]);
  const pts = (n: number) => withCount(n, NOUNS.bod);
  return [
    {
      text: (t) => `Najviac bodov získali ${TEAMS[t ? best : second]}.`,
      check: () => `Najviac bodov (${max}) získali ${TEAMS[best]}.`,
    },
    {
      text: (t) => `${TEAMS[hi]} získali o ${pts(t ? diff : wrongDiff)} viac ako ${TEAMS[lo]}.`,
      check: () => `${TEAMS[hi]} získali o ${points[hi]} − ${points[lo]} = ${pts(diff)} viac ako ${TEAMS[lo]}.`,
    },
    {
      text: (t) => `Všetky družstvá spolu získali ${pts(t ? total : wrongTotal)}.`,
      check: () => `Spolu získali ${points.join(' + ')} = ${pts(total)}.`,
    },
    {
      text: (t) => {
        const [a, b] = twicePair(t);
        return `${TEAMS[a]} získali viac ako dvakrát toľko bodov ako ${TEAMS[b]}.`;
      },
      check: (t) => {
        const [a, b] = twicePair(t);
        return `${TEAMS[b]} získali ${pts(points[b])}, dvakrát toľko je ${2 * points[b]} a ${TEAMS[a]} získali ${pts(points[a])} – to je ${t ? 'viac' : 'menej'}.`;
      },
    },
    {
      text: (t) => `Priemerný počet bodov na jedno družstvo je ${fmtNum(t ? total / 5 : wrongAvg)}.`,
      check: () => `Priemer je ${total} : 5 = ${fmtNum(total / 5)}.`,
    },
    {
      text: (t) => `Rozdiel medzi najvyšším a najnižším počtom bodov je ${fmtNum(t ? max - min : wrongRange)}.`,
      check: () => `Najvyšší počet bodov je ${max}, najnižší ${min}, rozdiel ${max} − ${min} = ${max - min}.`,
    },
  ];
}

export const dataVPraxi: MathTemplate = {
  id: 'data-v-praxi',
  title: 'Údaje v diagramoch a tabuľkách: percentá, chýbajúci údaj, rast, pravdivosť tvrdení',
  topic: 'tabulky-diagramy',
  params:
    'knihy: 5 stĺpcov (0 až 4 a viac kníh), 2–30 žiakov v stĺpci; krúžky: 4–5 krúžkov, 120–400 žiakov (po 40), podiely 5–40 % po 2,5 %; návštevnosť: 4 zariadenia, 5 000–60 000 návštevníkov, zmena −10 až +45 %; súťaž: 5 družstiev, 20–90 bodov',
  constraints:
    'percentá na zaokrúhlenie nie sú blízko x,5; počty žiakov v krúžkoch vychádzajú celé; pri „o viac ako p %“ vyhovuje práve jedno zariadenie (ostatné sú aspoň o 3 percentuálne body nižšie) a nie je to zariadenie s najväčším nárastom v počte ľudí; v súťaži je nepravdivé práve jedno zo 4 tvrdení',
  mistakes:
    'knihy: bez stĺpca „k kníh“, doplnok do 100 %, počet žiakov namiesto percent, zaokrúhlenie nesprávnym smerom; krúžky: percento namiesto počtu, počet žiakov ostatných krúžkov; rast: nárast vydelený novým počtom, nový počet v percentách starého; súťaž: tvrdenie s posunutým číslom alebo inou dvojicou družstiev',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'aspon': {
        const { counts, k } = retry(() => {
          const counts = Array.from({ length: 5 }, () => rng.int(2, 30));
          const k = rng.pick([2, 3]);
          return clearRound((sum(counts.slice(k)) / sum(counts)) * 100) ? { counts, k } : null;
        });
        const total = sum(counts);
        const atLeast = sum(counts.slice(k));
        const share = (atLeast / total) * 100;
        const books = withCount(k, NOUNS.kniha);
        const otherRounding = Math.round(share) === Math.floor(share) ? Math.ceil(share) : Math.floor(share);
        return {
          prompt: fill(variant.text, { k: books }),
          correct: fmtPercent(Math.round(share)),
          distractors: [
            Math.round((sum(counts.slice(k + 1)) / total) * 100),
            Math.round(100 - share),
            otherRounding,
            atLeast,
            Math.round(share) + 5,
            // Fill-ins for the rare chart where the mistakes above give the same number.
            Math.round(share) - 5,
            Math.round(share) + 10,
          ]
            .filter((x) => x > 0 && x < 100)
            .map(fmtPercent),
          explanation: `Všetkých žiakov je ${counts.join(' + ')} = ${total}. Aspoň ${books} prečítalo ${counts.slice(k).join(' + ')} = ${atLeast} žiakov. To je ${atLeast} : ${total} · 100 ≐ ${oneDecimal(share)} %, po zaokrúhlení ${fmtPercent(Math.round(share))}.`,
          commonMistake: `„Aspoň ${books}“ zahŕňa aj žiakov, ktorí prečítali práve ${books}. A pýtame sa na percentá, nie na počet žiakov.`,
          difficulty: 3,
          unit: '%',
          chart: {
            title: 'Počet žiakov podľa počtu prečítaných kníh',
            bars: counts.map((c, i) => ({ label: i === 4 ? '4 a viac' : withCount(i, NOUNS.kniha), value: c })),
          },
        };
      }
      case 'chyba': {
        const { n, clubs, shares } = retry(() => {
          const clubs = rng.shuffle(CLUBS).slice(0, rng.int(4, 5));
          const shares = clubs.map(() => rng.pick(range(5, 40, 2.5)));
          shares[0] = 100 - sum(shares.slice(1));
          // n is a multiple of 40, so every share (a multiple of 2,5 %) is a whole number of pupils.
          return shares[0] >= 5 && shares[0] <= 45 ? { n: rng.pick(range(120, 400, 40)), clubs, shares } : null;
        });
        const missing = shares[0];
        const count = (n * missing) / 100;
        const order = rng.shuffle(range(0, clubs.length - 1));
        const table: TextTable = {
          header: ['Krúžok', 'Časť žiakov'],
          rows: order.map((i) => [capital(clubs[i]), i === 0 ? '?' : fmtPercent(shares[i])]),
        };
        const known = order.filter((i) => i !== 0).map((i) => fmtPercent(shares[i]));
        return {
          prompt: fill(variant.text, { n, club: clubs[0] }),
          correct: fmtNum(count),
          distractors: [missing, n - count, (n * shares[1]) / 100, count + 4, 2 * count].filter(Number.isInteger).map((x) => fmtNum(x)),
          explanation: `Všetky časti spolu tvoria 100 %. Na ${clubs[0]} krúžok chodí 100 % − ${known.join(' − ')} = ${fmtPercent(missing)} žiakov. ${fmtPercent(missing)} z ${n} je ${n} · ${fmtNum(missing / 100)} = ${fmtNum(count)}.`,
          commonMistake: `${fmtPercent(missing)} je časť žiakov, nie ich počet – z ${n} žiakov ju treba ešte vypočítať.`,
          difficulty: 2,
          table,
        };
      }
      case 'rast':
      case 'rast-ktory': {
        const { places, before, after, target, p } = retry(() => {
          const places = rng.shuffle(PLACES).slice(0, 4);
          const before = places.map(() => rng.pick(range(5000, 60000, 100)));
          // A whole percentage plus up to ±90 people, so the growth is rarely a whole number.
          const after = before.map((b) => Math.round((b * (100 + rng.int(-10, 45))) / 1000) * 10 + rng.int(-9, 9) * 10);
          const g = before.map((b, i) => growth(b, after[i]));
          if (variant.kind === 'rast') {
            const target = rng.int(0, 3);
            return g[target] > 3 && clearRound(g[target]) ? { places, before, after, target, p: 0 } : null;
          }
          const p = rng.pick([15, 20, 25, 30]);
          const above = range(0, 3).filter((i) => g[i] > p + 2);
          const clear = g.every((x) => x > p + 2 || x < p - 3);
          // The biggest rise in people is elsewhere, so the task needs percentages, not differences.
          const diffs = after.map((a, i) => a - before[i]);
          const biggest = diffs.indexOf(Math.max(...diffs));
          return above.length === 1 && clear && biggest !== above[0] ? { places, before, after, target: above[0], p } : null;
        });
        const table: TextTable = {
          header: ['Zariadenie', 'Rok 2024', 'Rok 2025'],
          rows: places.map((pl, i) => [pl.nom, fmtNum(before[i]), fmtNum(after[i])]),
        };
        const g = growth(before[target], after[target]);
        const steps = `(${fmtNum(after[target])} − ${fmtNum(before[target])}) : ${fmtNum(before[target])} · 100 ≐ ${oneDecimal(g)} %`;
        if (variant.kind === 'rast') {
          return {
            prompt: fill(variant.text, { place: places[target].gen }),
            correct: fmtPercent(Math.round(g)),
            distractors: [
              Math.round(((after[target] - before[target]) / after[target]) * 100),
              Math.round((after[target] / before[target]) * 100),
              Math.round(g) + 1,
              Math.round(g) - 1,
            ].map(fmtPercent),
            explanation: `Nárast vydelíme počtom z roku 2024: ${steps}, po zaokrúhlení ${fmtPercent(Math.round(g))}.`,
            commonMistake: 'Percentá nárastu sa počítajú z pôvodného počtu (rok 2024), nie z nového.',
            difficulty: 3,
            unit: '%',
            table,
          };
        }
        return {
          prompt: fill(variant.text, { p: fmtPercent(p) }),
          correct: places[target].nom,
          distractors: places.filter((_, i) => i !== target).map((pl) => pl.nom),
          explanation: `Nárast treba porovnať s počtom z roku 2024. ${places[target].nom}: ${steps}. V ostatných zariadeniach bol nárast menší ako ${fmtPercent(p)} alebo počet klesol.`,
          commonMistake: 'Najväčší nárast v počte ľudí ešte nemusí byť najväčší nárast v percentách – záleží aj na tom, z akého počtu sa rástlo.',
          difficulty: 3,
          table,
        };
      }
      default: {
        const { points, claims } = retry(() => {
          const points = TEAMS.map(() => rng.int(20, 90));
          const sorted = [...points].sort((a, b) => b - a);
          if (new Set(points).size !== 5 || sorted[0] - sorted[1] < 3) return null;
          const claims = claimsFor(rng, points);
          return claims ? { points, claims: rng.shuffle(claims).slice(0, 4) } : null;
        });
        const falseAt = rng.int(0, 3);
        const texts = claims.map((c, i) => c.text(i !== falseAt));
        return {
          prompt: variant.text,
          correct: texts[falseAt],
          distractors: texts.filter((_, i) => i !== falseAt),
          explanation: `Overíme každé tvrdenie v diagrame. ${claims.map((c, i) => c.check(i !== falseAt)).join(' ')} Nepravdivé je tvrdenie „${texts[falseAt].replace(/\.$/, '')}“.`,
          commonMistake: 'Over všetky štyri tvrdenia – nestačí nájsť jedno, ktoré vyzerá podozrivo. Pri „viac ako dvakrát“ porovnaj s dvojnásobkom menšieho čísla.',
          difficulty: 2,
          chart: { title: 'Body družstiev v súťaži', bars: TEAMS.map((t, i) => ({ label: t, value: points[i] })) },
        };
      }
    }
  },
};
