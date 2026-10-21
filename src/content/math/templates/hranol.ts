import { decimalsOf, fill, fmtNum, fmtUnit } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Prisms other than the cuboid (T9 2024: a prism with a parallelogram base, solved by fewer than a
 * quarter of the pupils): a tent and a ditch in context, a parallelogram base with a unit change, the
 * surface of a prism with a right-triangle base, and the height from the volume.
 */
interface PrismVariant extends Variant {
  kind: 'stan' | 'priekopa' | 'rovnobeznik' | 'povrch' | 'vyska';
}

const VARIANTS: PrismVariant[] = [
  {
    id: 'stan',
    kind: 'stan',
    text: 'Stan má tvar trojbokého hranola. Jeho predná stena je trojuholník so základňou {b} a výškou {v}, stan je dlhý {l}. Koľko m³ vzduchu je v stane?',
  },
  {
    id: 'priekopa',
    kind: 'priekopa',
    text: 'Priekopa dlhá {l} má prierez tvaru lichobežníka: hore je široká {a}, na dne {c} a je hlboká {v}. Koľko m³ zeminy bolo treba vykopať?',
  },
  {
    id: 'rovnobeznik',
    kind: 'rovnobeznik',
    text: 'Podstavou hranola je rovnobežník so stranami {a} a {b}. Výška rovnobežníka na stranu {a} je {va}. Výška hranola je {h}. Vypočítaj objem hranola v dm³.',
  },
  {
    id: 'povrch',
    kind: 'povrch',
    text: 'Podstavou hranola je pravouhlý trojuholník s odvesnami {a} a {b} a preponou {c}. Výška hranola je {h}. Vypočítaj povrch hranola.',
  },
  {
    id: 'vyska',
    kind: 'vyska',
    text: 'Hranol má podstavu tvaru pravouhlého trojuholníka s odvesnami {a} a {b}. Jeho objem je {vol}. Aká je výška hranola?',
  },
];

const m = (x: number) => fmtUnit(x, 'm');
const cm = (x: number) => fmtUnit(x, 'cm');
const round = (x: number, d = 6) => Math.round(x * 10 ** d) / 10 ** d;
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [9, 12, 15],
];

export const hranol: MathTemplate = {
  id: 'hranol',
  title: 'Hranol: stan, priekopa, podstava rovnobežník, povrch, výška z objemu',
  topic: 'telesa',
  params:
    'stan: základňa 1,6–2,4 m, výška 1,2–1,8 m, dĺžka 2–3 m; priekopa: 10–40 m, šírka 1–2,4 m, dno 0,4–1,2 m, hĺbka 0,5–1,2 m; rovnobežník: strany 10–40 cm, výška hranola 10–40 cm; povrch a výška: pravouhlé trojuholníky 3-4-5, 6-8-10, 5-12-13, 8-15-17, 9-12-15',
  constraints: 'výsledky majú najviac 2 desatinné miesta; výška rovnobežníka je kratšia ako jeho druhá strana; výška hranola z objemu vychádza celá',
  mistakes:
    'obsah trojuholníka bez delenia dvomi; strana rovnobežníka namiesto výšky; objem v cm³ nepremenený na dm³; povrch bez jednej podstavy alebo len plášť; výška z objemu delená súčinom odvesien',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const m3 = (x: number) => fmtUnit(round(x), 'm³');

    switch (variant.kind) {
      case 'stan': {
        const { b, v, l } = retry(() => {
          const b = rng.pick([1.6, 1.8, 2, 2.2, 2.4]);
          const v = rng.pick([1.2, 1.4, 1.5, 1.6, 1.8]);
          const l = rng.pick([2, 2.2, 2.4, 2.5, 3]);
          return decimalsOf(round((b * v * l) / 2)) <= 2 ? { b, v, l } : null;
        });
        const base = round((b * v) / 2);
        const answer = round(base * l);
        return {
          prompt: fill(variant.text, { b: m(b), v: m(v), l: m(l) }),
          correct: type === 'mc' ? m3(answer) : fmtNum(answer),
          distractors: [b * v * l, base, b * v, (b + v) * l, answer * 2 + l].map((x) => m3(x)),
          explanation: `Podstava hranola je trojuholník: ${fmtNum(b)} · ${fmtNum(v)} : 2 = ${fmtNum(base)} m². Objem = obsah podstavy · dĺžka stanu: ${fmtNum(base)} · ${fmtNum(l)} = ${fmtNum(answer)} m³.`,
          commonMistake: 'Obsah trojuholníka je základňa krát výška delené dvomi. Bez delenia by vyšiel objem kvádra – dvakrát väčší.',
          difficulty: 2,
          unit: 'm³',
        };
      }
      case 'priekopa': {
        const { a, c, v, l } = retry(() => {
          const a = rng.pick([1, 1.2, 1.4, 1.6, 1.8, 2, 2.4]);
          const c = rng.pick([0.4, 0.5, 0.6, 0.8, 1, 1.2]);
          const v = rng.pick([0.5, 0.6, 0.8, 1, 1.2]);
          const l = rng.pick([10, 12, 15, 20, 25, 30, 40]);
          return c < a && decimalsOf(round(((a + c) / 2) * v * l)) <= 2 ? { a, c, v, l } : null;
        });
        const base = round(((a + c) / 2) * v);
        const answer = round(base * l);
        return {
          prompt: fill(variant.text, { l: m(l), a: m(a), c: m(c), v: m(v) }),
          correct: type === 'mc' ? m3(answer) : fmtNum(answer),
          distractors: [(a + c) * v * l, a * v * l, base, c * v * l, ((a + c) / 2) * l].map((x) => m3(x)),
          explanation: `Priekopa je hranol, ktorého podstavou je lichobežník: (${fmtNum(a)} + ${fmtNum(c)}) · ${fmtNum(v)} : 2 = ${fmtNum(base)} m². Objem = ${fmtNum(base)} · ${l} = ${fmtNum(answer)} m³.`,
          commonMistake: 'Obsah lichobežníka je súčet základní krát výška delené dvomi. Hĺbka priekopy je výška lichobežníka, dĺžka priekopy je výška hranola.',
          difficulty: 2,
          unit: 'm³',
        };
      }
      case 'rovnobeznik': {
        const { a, b, va, h } = retry(() => {
          const a = rng.int(2, 8) * 5;
          const b = rng.int(2, 8) * 5;
          const va = rng.int(2, 7) * 2;
          const h = rng.int(2, 8) * 5;
          return va < b && a !== b && decimalsOf((a * va * h) / 1000) <= 2 ? { a, b, va, h } : null;
        });
        const base = a * va;
        const volume = base * h;
        const answer = volume / 1000;
        const dm3 = (x: number) => fmtUnit(round(x), 'dm³');
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b), va: cm(va), h: cm(h) }),
          correct: type === 'mc' ? dm3(answer) : fmtNum(answer),
          distractors: [(a * b * h) / 1000, volume, volume / 100, volume / 2000, (b * va * h) / 1000].map(dm3),
          explanation: `Obsah podstavy (rovnobežníka) je strana krát výška na ňu: ${a} · ${va} = ${fmtNum(base)} cm². Objem hranola: ${fmtNum(base)} · ${h} = ${fmtNum(volume)} cm³ = ${fmtNum(answer)} dm³ (1 dm³ = 1 000 cm³).`,
          commonMistake: 'Obsah rovnobežníka nie je súčin jeho strán – stranu treba násobiť výškou na ňu. A nezabudni premeniť cm³ na dm³.',
          difficulty: 3,
          unit: 'dm³',
        };
      }
      case 'povrch': {
        const [x, y, z] = rng.pick(TRIPLES);
        const k = rng.pick([1, 1, 2]);
        const [a, b, c] = [x * k, y * k, z * k].map((n) => (z * k > 30 ? n / 2 : n));
        const h = rng.int(2, 12) * 2;
        const base = (a * b) / 2;
        const side = (a + b + c) * h;
        const answer = 2 * base + side;
        const cm2 = (n: number) => fmtUnit(round(n), 'cm²');
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b), c: cm(c), h: cm(h) }),
          correct: type === 'mc' ? cm2(answer) : fmtNum(answer),
          distractors: [base + side, 4 * base + side, side, base * h, 2 * base + (a + b) * h].map(cm2),
          explanation: `Povrch = 2 podstavy + plášť. Podstava: ${fmtNum(a)} · ${fmtNum(b)} : 2 = ${fmtNum(base)} cm², dve podstavy ${fmtNum(2 * base)} cm². Plášť tvoria tri obdĺžniky s výškou ${h} cm: (${fmtNum(a)} + ${fmtNum(b)} + ${fmtNum(c)}) · ${h} = ${fmtNum(side)} cm². Spolu ${fmtNum(2 * base)} + ${fmtNum(side)} = ${fmtNum(answer)} cm².`,
          commonMistake: 'Do povrchu patria obe podstavy aj všetky tri bočné steny – aj tá pri prepone.',
          difficulty: 3,
          unit: 'cm²',
        };
      }
      default: {
        const [x, y] = rng.pick(TRIPLES);
        const k = rng.pick([1, 2]);
        const [a, b] = [x * k, y * k];
        const h = rng.int(3, 15);
        const base = (a * b) / 2;
        const vol = base * h;
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b), vol: fmtUnit(vol, 'cm³') }),
          correct: type === 'mc' ? cm(h) : fmtNum(h),
          distractors: [vol / (a * b), h * 2, vol / a, vol / b, h + 1].filter((n) => n !== h).map((n) => cm(round(n, 2))),
          explanation: `Objem hranola = obsah podstavy · výška. Obsah podstavy: ${a} · ${b} : 2 = ${fmtNum(base)} cm². Výška: ${fmtNum(vol)} : ${fmtNum(base)} = ${h} cm.`,
          commonMistake: 'Objem treba deliť obsahom podstavy – pri pravouhlom trojuholníku je to súčin odvesien delený dvomi.',
          difficulty: 3,
          unit: 'cm',
        };
      }
    }
  },
};
