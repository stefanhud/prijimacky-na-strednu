import { fill, fmtNum, fmtUnit } from '../../format';
import { NOUNS, withCount } from '../../forms';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

interface Form extends Variant {
  form: 'draha' | 'cas' | 'rychlost' | 'stretnutie';
}

/** Speed, time and distance: s = v · t in four situations, incl. two cyclists riding towards each other. */
const VARIANTS: Form[] = [
  { id: 'draha', text: 'Cyklista išiel {time} priemernou rýchlosťou {v}. Akú dráhu prešiel?', form: 'draha' },
  {
    id: 'cas',
    text: 'Vlak prešiel {s} priemernou rýchlosťou {v}. Koľko minút trvala jeho cesta?',
    form: 'cas',
  },
  { id: 'rychlost', text: 'Bežkyňa prebehla {s} za {time}. Aká bola jej priemerná rýchlosť v km/h?', form: 'rychlost' },
  {
    id: 'stretnutie',
    text: 'Z dvoch obcí vzdialených {s} vyrazili v rovnakom čase oproti sebe dvaja cyklisti. Prvý ide rýchlosťou {v1}, druhý rýchlosťou {v2}. Za koľko minút sa stretnú?',
    form: 'stretnutie',
  },
];

interface Problem {
  vars: Record<string, string>;
  answer: number;
  unit: string;
  wrong: number[];
  steps: string;
  mistakeNote: string;
  difficulty: 1 | 2 | 3;
}

/** Whether a number has at most two decimal places (so it can be printed in an explanation). */
const twoDecimals = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;

/** "2 hodiny 30 minút", "1 hodinu", "45 minút" – word forms from the reviewed table. */
function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return withCount(m, NOUNS.minuta);
  return m ? `${withCount(h, NOUNS.hodina)} ${withCount(m, NOUNS.minuta)}` : withCount(h, NOUNS.hodina);
}

export const pohyb: MathTemplate = {
  id: 'pohyb',
  title: 'Rýchlosť, čas a dráha',
  topic: 'zavislosti',
  params:
    'cyklista 12–30 km/h počas 1–4 h (po 15 min); vlak 60–120 km/h, 30–300 km; bežkyňa 5–21 km za 25–150 min; dvaja cyklisti 10–30 km/h, vzdialenosť 10–60 km',
  constraints: 'dráha a čas v hodinách majú najviac 2 desatinné miesta, čas v celých minútach, rýchlosť najviac s 1 desatinným miestom',
  mistakes:
    'minúty počítané ako desatinná časť hodiny (1 h 30 min = 1,3 h); čas v hodinách namiesto minút; násobenie namiesto delenia; pri stretnutí rozdiel rýchlostí alebo len jedna rýchlosť',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const kmh = (x: number) => fmtUnit(x, 'km/h');
    const km = (x: number) => fmtUnit(x, 'km');
    const p = retry((): Problem | null => {
      switch (variant.form) {
        case 'draha': {
          const v = rng.int(12, 30);
          const minutes = rng.pick(range(60, 240, 15));
          const s = (v * minutes) / 60;
          if (s * 100 !== Math.round(s * 100) || minutes % 60 === 0) return null;
          const h = Math.floor(minutes / 60);
          const m = minutes % 60;
          const wrongHours = h + m / 100; // 1 h 30 min read as 1,3 h
          return {
            vars: { time: duration(minutes), v: kmh(v) },
            answer: s,
            unit: 'km',
            wrong: [v * wrongHours, v * h, v * minutes, v + minutes / 60].map((x) => Math.round(x * 100) / 100),
            steps: `${duration(minutes)} = ${fmtNum(minutes / 60)} h. Dráha s = v · t = ${v} · ${fmtNum(minutes / 60)} = ${fmtNum(s)} km.`,
            mistakeNote: `${m} min nie je ${fmtNum(m / 100)} h. Hodina má 60 minút, preto ${m} min = ${m} : 60 = ${fmtNum(m / 60)} h.`,
            difficulty: 2,
          };
        }
        case 'cas': {
          const v = rng.pick(range(60, 120, 10));
          const s = rng.pick(range(30, 300, 10));
          const minutes = (s * 60) / v;
          // The time in hours appears in the explanation, so it must have at most 2 decimals.
          if (!Number.isInteger(minutes) || minutes < 20 || minutes > 240 || (s * 100) % v !== 0) return null;
          return {
            vars: { s: km(s), v: kmh(v) },
            answer: minutes,
            unit: 'min',
            wrong: [s / v, (v * 60) / s, s * v, minutes + 10].map((x) => Math.round(x * 100) / 100),
            steps: `Čas t = s : v = ${s} : ${v} = ${fmtNum(s / v)} h = ${fmtNum(s / v)} · 60 = ${fmtNum(minutes)} min.`,
            mistakeNote: `${fmtNum(s / v)} je čas v hodinách. Otázka sa pýta na minúty, preto ho treba vynásobiť šesťdesiatimi.`,
            difficulty: 2,
          };
        }
        case 'rychlost': {
          const s = rng.pick([5, 6, 8, 10, 12, 15, 21]);
          const minutes = rng.pick(range(25, 150, 5));
          const v = (s * 60) / minutes;
          // Whole hours would make it one division (15 km za 1 hodinu), so the time always has minutes.
          if (v * 10 !== Math.round(v * 10) || v < 6 || v > 18 || minutes % 60 === 0) return null;
          const perMinute = `Za 1 minútu prebehla ${s} : ${minutes} km, za hodinu (60 minút) 60-krát viac: ${s} : ${minutes} · 60 = ${fmtNum(v)} km/h.`;
          return {
            vars: { s: km(s), time: duration(minutes) },
            answer: v,
            unit: 'km/h',
            wrong: [s / minutes, minutes / s, (s * 100) / minutes, s * (minutes / 60)].map((x) => Math.round(x * 100) / 100),
            // The time in hours is shown only when it is a short decimal (75 min = 1,25 h, but 50 min = 0,8333… h).
            steps: twoDecimals(minutes / 60)
              ? `${duration(minutes)} = ${fmtNum(minutes / 60)} h. Rýchlosť v = s : t = ${s} : ${fmtNum(minutes / 60)} = ${fmtNum(v)} km/h. (Alebo: za 1 minútu ${s} : ${minutes} km, za 60 minút 60-krát viac.)`
              : perMinute,
            mistakeNote: `Ak vydelíš kilometre minútami (${s} : ${minutes}), dostaneš rýchlosť v km za minútu, nie v km/h.`,
            difficulty: 2,
          };
        }
        default: {
          const v1 = rng.int(10, 30);
          const v2 = rng.int(10, 30);
          const s = rng.pick(range(10, 60, 2));
          const minutes = (s * 60) / (v1 + v2);
          if (v1 === v2 || !Number.isInteger(minutes) || minutes < 15) return null;
          return {
            vars: { s: km(s), v1: kmh(v1), v2: kmh(v2) },
            answer: minutes,
            unit: 'min',
            wrong: [(s * 60) / Math.abs(v1 - v2), (s * 60) / v1, s / (v1 + v2), (s * 30) / (v1 + v2)].map((x) => Math.round(x * 10) / 10),
            steps:
              `Cyklisti idú oproti sebe, takže sa za hodinu priblížia o ${v1} + ${v2} = ${v1 + v2} km. ` +
              (twoDecimals(s / (v1 + v2))
                ? `Čas t = ${s} : ${v1 + v2} = ${fmtNum(s / (v1 + v2))} h = ${fmtNum(minutes)} min.`
                : `Čas t = ${s} : ${v1 + v2} h, v minútach ${s} : ${v1 + v2} · 60 = ${fmtNum(minutes)} min.`),
            mistakeNote: 'Keď idú dvaja oproti sebe, ich rýchlosti sa sčítajú. Rozdiel rýchlostí sa počíta, keď jeden dobieha druhého.',
            difficulty: 3,
          };
        }
      }
    });
    const show = (x: number) => fmtUnit(x, p.unit);
    return {
      prompt: fill(variant.text, p.vars),
      correct: show(p.answer),
      // Typical mistakes first; neighbours of the answer when several mistakes give the same number.
      distractors: [...p.wrong, p.answer * 2, p.answer + 5].filter((x) => x > 0).map(show),
      explanation: p.steps,
      commonMistake: p.mistakeNote,
      difficulty: p.difficulty,
      unit: p.unit,
    };
  },
};
