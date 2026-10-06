import { fill, fmtNum, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

interface Form extends Variant {
  form: 'skutocna' | 'na-mape' | 'plan' | 'turista';
}

/** Map and plan scales: real distance from the map, distance on the map, a flat plan, a hike. */
const VARIANTS: Form[] = [
  {
    id: 'skutocna',
    text: 'Na mape s mierkou 1 : {m} je vzdialenosť medzi dvoma obcami {d}. Aká je skutočná vzdialenosť obcí v kilometroch?',
    form: 'skutocna',
  },
  {
    id: 'na-mape',
    text: 'Skutočná vzdialenosť medzi rozhľadňou a chatou je {km}. Koľko centimetrov bude táto vzdialenosť na mape s mierkou 1 : {m}?',
    form: 'na-mape',
  },
  {
    id: 'plan',
    text: 'Na pláne bytu v mierke 1 : {m} je obývačka dlhá {d}. Aká dlhá je obývačka v skutočnosti v metroch?',
    form: 'plan',
  },
  {
    id: 'turista',
    text: 'Turistická trasa má na mape s mierkou 1 : {m} dĺžku {d}. Za koľko hodín ju turista prejde, ak ide priemernou rýchlosťou {v}?',
    form: 'turista',
  },
];

export const mierka: MathTemplate = {
  id: 'mierka',
  title: 'Mierka mapy a plánu',
  topic: 'pomer',
  params:
    'mapy 1 : 10 000 až 1 : 200 000, vzdialenosť na mape 1–20 cm (po 0,5); skutočná vzdialenosť 1–40 km; plán 1 : 50 až 1 : 200, dĺžka 2–14 cm (po 0,5); turista 3–5 km/h',
  constraints: 'výsledky majú najviac 2 desatinné miesta; čas turistu vychádza na celé hodiny alebo pol hodiny',
  mistakes:
    'chybná premena cm na km (posun desatinnej čiarky o jedno miesto); delenie namiesto násobenia mierkou; pri turistovi dráha namiesto času alebo násobenie rýchlosťou',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const cm = (x: number) => fmtUnit(x, 'cm');
    const km = (x: number) => fmtUnit(x, 'km');
    const scale = (m: number) => fmtNum(m);
    switch (variant.form) {
      case 'skutocna': {
        const { m, d } = retry(() => {
          const m = rng.pick([10_000, 20_000, 25_000, 50_000, 100_000, 200_000]);
          const d = rng.pick(range(2, 40)) / 2; // 1–20 cm by 0,5
          const real = (d * m) / 100_000;
          return real * 100 === Math.round(real * 100) && real >= 0.5 ? { m, d } : null;
        });
        const real = (d * m) / 100_000;
        return {
          prompt: fill(variant.text, { m: scale(m), d: cm(d) }),
          correct: km(real),
          distractors: [real * 10, real / 10, real * 100, real + 1, real * 2].map(km),
          explanation: `1 cm na mape je v skutočnosti ${scale(m)} cm. ${fmtNum(d)} cm na mape je ${fmtNum(d)} · ${scale(m)} = ${fmtNum(d * m)} cm = ${fmtNum(real)} km.`,
          commonMistake: '1 km = 1 000 m = 100 000 cm. Pri premene centimetrov na kilometre treba deliť číslom 100 000 – pozor, aby si neposunul desatinnú čiarku o jedno miesto.',
          difficulty: 2,
          unit: 'km',
        };
      }
      case 'na-mape': {
        const { m, k } = retry(() => {
          const m = rng.pick([20_000, 25_000, 50_000, 100_000, 200_000]);
          const k = rng.int(1, 40);
          const d = (k * 100_000) / m;
          return d >= 1 && d <= 30 && d * 10 === Math.round(d * 10) ? { m, k } : null;
        });
        const d = (k * 100_000) / m;
        return {
          prompt: fill(variant.text, { km: km(k), m: scale(m) }),
          correct: cm(d),
          distractors: [d * 10, d / 10, (k * m) / 100_000, d * 100, d + 1].map((x) => cm(Math.round(x * 1000) / 1000)),
          explanation: `${fmtNum(k)} km = ${fmtNum(k * 100_000)} cm. Na mape je každá vzdialenosť ${scale(m)}-krát menšia: ${fmtNum(k * 100_000)} : ${scale(m)} = ${fmtNum(d)} cm.`,
          commonMistake: 'Na mape sú vzdialenosti menšie ako v skutočnosti – skutočnú vzdialenosť treba mierkou deliť, nie násobiť. A najprv ju premeň na centimetre.',
          difficulty: 2,
          unit: 'cm',
        };
      }
      case 'plan': {
        const { m, d } = retry(() => {
          const m = rng.pick([50, 100, 200]);
          const d = rng.pick(range(4, 28)) / 2; // 2–14 cm
          const real = (d * m) / 100;
          return real >= 2 && real <= 12 ? { m, d } : null;
        });
        const real = (d * m) / 100;
        return {
          prompt: fill(variant.text, { m: scale(m), d: cm(d) }),
          correct: fmtUnit(real, 'm'),
          distractors: [real * 10, real / 10, (d * m) / 10, real + 1, real * 100].map((x) => fmtUnit(Math.round(x * 1000) / 1000, 'm')),
          explanation: `${fmtNum(d)} cm na pláne je v skutočnosti ${fmtNum(d)} · ${m} = ${fmtNum(d * m)} cm = ${fmtNum(real)} m.`,
          commonMistake: '1 m = 100 cm. Výsledok v centimetroch treba vydeliť stom.',
          difficulty: 1,
          unit: 'm',
        };
      }
      default: {
        const { m, d, v } = retry(() => {
          const m = rng.pick([25_000, 50_000, 100_000]);
          const d = rng.int(4, 40); // cm on the map
          const v = rng.pick([3, 4, 5]);
          const real = (d * m) / 100_000;
          const t = real / v;
          return t >= 1 && t <= 6 && t * 2 === Math.round(t * 2) ? { m, d, v } : null;
        });
        const real = (d * m) / 100_000;
        const t = real / v;
        return {
          prompt: fill(variant.text, { m: scale(m), d: cm(d), v: fmtUnit(v, 'km/h') }),
          correct: fmtUnit(t, 'h'),
          distractors: [real, real * v, t * 10, t + 1, t / 2].map((x) => fmtUnit(Math.round(x * 100) / 100, 'h')),
          explanation: `Skutočná dĺžka trasy: ${d} · ${scale(m)} = ${fmtNum(d * m)} cm = ${fmtNum(real)} km. Čas: ${fmtNum(real)} : ${v} = ${fmtNum(t)} h.`,
          commonMistake: `${fmtNum(real)} km je dĺžka trasy, nie čas. Čas dostaneš, keď dráhu vydelíš rýchlosťou.`,
          difficulty: 3,
          unit: 'h',
        };
      }
    }
  },
};
