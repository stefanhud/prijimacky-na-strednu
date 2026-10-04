import { fill, fmtNum, fmtPercent, fmtUnit, NBSP } from '../../format';
import { MONTHS, NOUNS, SPORTS, WEEKDAYS, withCount } from '../../forms';
import type { Difficulty, TextChart, TextTable } from '../../types';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

type Form = 'spolu' | 'rozdiel' | 'priemer' | 'percenta' | 'zvysok' | 'teploty';

interface TabulkyVariant extends Variant {
  form: Form;
}

const KNIZNICA = `Diagram ukazuje, koľko kníh si žiaci 9.${NBSP}A požičali v školskej knižnici v jednotlivých mesiacoch.`;
const ANKETA =
  'Všetci žiaci 9. ročníka odpovedali v ankete na otázku, ktorý šport majú najradšej. Každý vybral jeden šport. Výsledky sú v tabuľke.';

const VARIANTS: TabulkyVariant[] = [
  { id: 'spolu', text: `${KNIZNICA} Koľko kníh si požičali spolu za tieto mesiace?`, form: 'spolu' },
  { id: 'rozdiel', text: `${KNIZNICA} O koľko kníh viac si požičali {m1} ako {m2}?`, form: 'rozdiel' },
  { id: 'priemer', text: `${KNIZNICA} Koľko kníh si v priemere požičali za jeden mesiac?`, form: 'priemer' },
  { id: 'percenta', text: `${ANKETA} Koľko percent žiakov si vybralo {sport}?`, form: 'percenta' },
  { id: 'zvysok', text: `${ANKETA} Koľko žiakov si nevybralo ani {s1}, ani {s2}?`, form: 'zvysok' },
  {
    id: 'teploty',
    text: 'V tabuľke sú ranné teploty vzduchu namerané počas jedného týždňa. O koľko stupňov Celzia bolo ráno {d1} teplejšie ako {d2}?',
    form: 'teploty',
  },
];

const CHART_TITLE = 'Počet požičaných kníh';
const SURVEY_TOTALS = [25, 40, 50, 60, 75, 80];
const degrees = (t: number) => `${fmtNum(t)}${NBSP}°C`;

interface Problem {
  vars: Record<string, string>;
  answer: number;
  wrong: number[];
  steps: string;
  mistakeNote: string;
  difficulty: Difficulty;
  chart?: TextChart;
  table?: TextTable;
}

/** n distinct whole numbers ≥ min that add up to total, or null. */
function split(total: number, n: number, min: number, int: (a: number, b: number) => number): number[] | null {
  const cuts = new Set<number>();
  while (cuts.size < n - 1) cuts.add(int(1, total - 1));
  const sorted = [0, ...[...cuts].sort((a, b) => a - b), total];
  const parts = sorted.slice(1).map((v, i) => v - sorted[i]);
  if (parts.some((p) => p < min) || new Set(parts).size !== n) return null;
  return parts;
}

export const tabulkyDiagramy: MathTemplate = {
  id: 'tabulky-diagramy',
  title: 'Čítanie z tabuliek a diagramov',
  topic: 'tabulky-diagramy',
  params:
    'stĺpcový diagram 4–5 mesiacov po sebe (12–75 kníh, rôzne hodnoty); anketa 4–5 športov, spolu 25–80 žiakov (každý šport aspoň 3, rôzne počty); ranné teploty 5 dní od −8 °C do 7 °C',
  constraints:
    'priemer vychádza celé číslo; percento vybraného športu je celé číslo; pri teplotách je teplejší deň nad nulou a chladnejší pod nulou',
  mistakes:
    'zabudnutý mesiac pri súčte; súčet namiesto rozdielu; priemer ako (najväčšia + najmenšia) : 2; počet žiakov namiesto percent; zlé znamienko pri záporných teplotách',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const p = retry((): Problem | null => {
      if (variant.form === 'spolu' || variant.form === 'rozdiel' || variant.form === 'priemer') {
        const n = rng.int(4, 5);
        const start = rng.int(0, MONTHS.length - n);
        const months = MONTHS.slice(start, start + n);
        const values = months.map(() => rng.int(12, 75));
        if (new Set(values).size !== n) return null;
        const chart: TextChart = { title: CHART_TITLE, bars: months.map((m, i) => ({ label: m.nom, value: values[i] })) };
        const sum = values.reduce((a, b) => a + b, 0);
        const max = Math.max(...values);
        const min = Math.min(...values);
        const listed = values.join(' + ');
        if (variant.form === 'spolu') {
          return {
            vars: {},
            answer: sum,
            wrong: [sum - values[n - 1], sum - values[0], sum + 10, sum - 10],
            steps: `Sčítaj všetky stĺpce: ${listed} = ${fmtNum(sum)}.`,
            mistakeNote: 'Pri sčítaní nevynechaj žiadny mesiac – ľahko sa prehliadne prvý alebo posledný stĺpec.',
            difficulty: 1,
            chart,
          };
        }
        if (variant.form === 'rozdiel') {
          const [i, j] = rng.shuffle([...values.keys()]).slice(0, 2).sort((a, b) => values[b] - values[a]);
          const d = values[i] - values[j];
          return {
            vars: { m1: months[i].in, m2: months[j].in },
            answer: d,
            wrong: [values[i] + values[j], max - min, d + 5, d - 5, d + 1],
            steps: `${capitalize(months[i].in)} si požičali ${withCount(values[i], NOUNS.kniha)}, ${months[j].in} ${withCount(values[j], NOUNS.kniha)}. Rozdiel: ${values[i]} − ${values[j]} = ${d}.`,
            mistakeNote: 'Otázka „o koľko viac“ sa rieši odčítaním. Hodnoty čítaj presne z čísel pri stĺpcoch.',
            difficulty: 1,
            chart,
          };
        }
        if (sum % n !== 0) return null;
        const avg = sum / n;
        const midrange = (max + min) / 2;
        return {
          vars: {},
          answer: avg,
          wrong: [Number.isInteger(midrange) ? midrange : avg + 3, sum, avg + 2, avg - 2, avg + 5],
          steps: `Súčet: ${listed} = ${fmtNum(sum)}. Počet mesiacov je ${n}, priemer = ${fmtNum(sum)} : ${n} = ${fmtNum(avg)}.`,
          mistakeNote: 'Priemer je súčet všetkých hodnôt delený ich počtom, nie priemer najväčšej a najmenšej hodnoty.',
          difficulty: 2,
          chart,
        };
      }

      if (variant.form === 'percenta' || variant.form === 'zvysok') {
        const n = rng.int(4, 5);
        const total = rng.pick(SURVEY_TOTALS);
        const counts = split(total, n, 3, rng.int);
        if (!counts) return null;
        const sports = rng.shuffle(SPORTS).slice(0, n);
        const table: TextTable = { header: ['Šport', 'Počet žiakov'], rows: sports.map((s, i) => [s.nom, String(counts[i])]) };
        const sumText = `${counts.join(' + ')} = ${total}`;
        if (variant.form === 'percenta') {
          const i = rng.int(0, n - 1);
          const pct = (counts[i] / total) * 100;
          if (!Number.isInteger(pct)) return null;
          const ofOthers = (counts[i] / (total - counts[i])) * 100;
          return {
            vars: { sport: sports[i].acc },
            answer: pct,
            wrong: [counts[i], Number.isInteger(ofOthers) ? ofOthers : pct + 10, 100 - pct, pct + 5, pct - 5],
            steps: `Najprv zisti, koľko žiakov odpovedalo: ${sumText}. ${capitalize(sports[i].acc)} si vybralo ${counts[i]} z ${total} žiakov: ${counts[i]} : ${total} · 100 = ${fmtNum(pct)} %.`,
            mistakeNote: 'Počet žiakov nie je to isté ako percentá. Percentá počítaš z celkového počtu žiakov, ktorý musíš najprv sčítať.',
            difficulty: 2,
            table,
          };
        }
        const [i, j] = rng.shuffle([...counts.keys()]).slice(0, 2);
        const rest = total - counts[i] - counts[j];
        return {
          vars: { s1: sports[i].acc, s2: sports[j].acc },
          answer: rest,
          wrong: [counts[i] + counts[j], total - counts[i], total - counts[j], rest + 1, rest - 1],
          steps: `Spolu odpovedalo ${sumText} žiakov. ${capitalize(sports[i].acc)} alebo ${sports[j].acc} si vybralo ${counts[i]} + ${counts[j]} = ${counts[i] + counts[j]} žiakov. Ostatní: ${total} − ${counts[i] + counts[j]} = ${rest}.`,
          mistakeNote: 'Hľadáš žiakov, ktorí si vybrali iný šport: sčítaj ostatné riadky tabuľky, alebo od celkového počtu odčítaj žiakov s oboma vybranými športmi.',
          difficulty: 2,
          table,
        };
      }

      const days = WEEKDAYS.slice(0, 5);
      const temps = days.map(() => rng.int(-8, 7));
      const warm = temps.map((t, i) => (t > 0 ? i : -1)).filter((i) => i >= 0);
      const cold = temps.map((t, i) => (t < 0 ? i : -1)).filter((i) => i >= 0);
      if (!warm.length || !cold.length) return null;
      const i = rng.pick(warm);
      const j = rng.pick(cold);
      const d = temps[i] - temps[j];
      return {
        vars: { d1: days[i].in, d2: days[j].in },
        answer: d,
        wrong: [Math.abs(temps[i] + temps[j]), Math.max(...temps) - Math.min(...temps), d + 2, d - 2, temps[i], -temps[j]],
        steps: `${capitalize(days[i].in)} bolo ${degrees(temps[i])}, ${days[j].in} ${degrees(temps[j])}. Rozdiel: ${fmtNum(temps[i])} − (${fmtNum(temps[j])}) = ${fmtNum(temps[i])} + ${fmtNum(-temps[j])} = ${fmtNum(d)}, teda o ${degrees(d)}.`,
        mistakeNote: `Od ${degrees(temps[j])} po ${degrees(0)} je to ${degrees(-temps[j])}, od ${degrees(0)} po ${degrees(temps[i])} je to ${degrees(temps[i])}. Keď je jedna teplota pod nulou a druhá nad nulou, tieto dve časti sa sčítajú: ${fmtNum(-temps[j])} + ${fmtNum(temps[i])} = ${fmtNum(d)}.`,
        difficulty: 2,
        table: { header: ['Deň', 'Teplota ráno'], rows: days.map((day, k) => [day.nom, degrees(temps[k])]) },
      };
    });

    const percent = variant.form === 'percenta';
    const temperature = variant.form === 'teploty';
    const show = (x: number) => (percent ? fmtPercent(x) : temperature ? fmtUnit(x, '°C') : fmtNum(x));
    return {
      prompt: fill(variant.text, p.vars),
      correct: show(p.answer),
      distractors: [...p.wrong, p.answer + 3, p.answer - 3, p.answer + 7].filter((x) => Number.isInteger(x) && x > 0 && (!percent || x <= 100)).map(show),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: percent ? '%' : temperature ? '°C' : undefined,
      chart: p.chart,
      table: p.table,
    };
  },
};

function capitalize(s: string): string {
  return s.charAt(0).toLocaleUpperCase('sk') + s.slice(1);
}
