import { fill, fmtNum, fmtUnit, isInt } from '../../format';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Scale and area (T9 2023 asks it): lengths scale by the scale, areas by its square. Real area
 * from a plan or a map, area on a plan from the real one, and the same area on a map with
 * another scale.
 */
interface ScaleVariant extends Variant {
  kind: 'plan' | 'mapa' | 'na-plan' | 'zmena';
}

const VARIANTS: ScaleVariant[] = [
  {
    id: 'ihrisko',
    kind: 'plan',
    text: 'Na pláne školského areálu s mierkou 1 : {m} má ihrisko tvar obdĺžnika s rozmermi {a} a {b}. Aký je skutočný obsah ihriska v m²?',
  },
  {
    id: 'les',
    kind: 'mapa',
    text: 'Na mape s mierkou 1 : {m} má les tvar obdĺžnika s rozmermi {a} a {b}. Aká je skutočná rozloha lesa v km²?',
  },
  {
    id: 'zahrada',
    kind: 'na-plan',
    text: 'Záhrada tvaru obdĺžnika má rozmery {a} a {b}. Aký obsah bude mať záhrada na pláne s mierkou 1 : {m}? Výsledok uveď v cm².',
  },
  {
    id: 'jazero',
    kind: 'zmena',
    text: 'Na mape s mierkou 1 : {m1} má jazero obsah {s}. Aký obsah bude mať to isté jazero na mape s mierkou 1 : {m2}?',
  },
];

const scale = (m: number) => fmtNum(m);
const unit = (x: number, u: string) => fmtUnit(Math.round(x * 10_000) / 10_000, u);
/** Wrong options with at most two decimal places, so none gives itself away by its rounding. */
const tidy = (answer: number, xs: number[], u: string) => xs.filter((x) => Math.abs(x - answer) > 1e-9 && isInt(x * 100)).map((x) => unit(x, u));
/** Lengths on a plan or map: 2–12 cm in halves. */
const LENGTHS = range(4, 24).map((x) => x / 2);

export const mierkaObsah: MathTemplate = {
  id: 'mierka-obsah',
  title: 'Mierka a obsah',
  topic: 'pomer',
  params:
    'plán 1 : 500 až 1 : 2 000, ihrisko 2–12 cm × 2–12 cm; mapa 1 : 25 000 až 1 : 100 000; záhrada 10–40 m, plán 1 : 200 až 1 : 500; zmena mierky 2- až 5-krát',
  constraints: 'výsledky majú najviac 2 desatinné miesta; pri zmene mierky vychádza obsah na celé alebo polovičné cm²',
  mistakes:
    'obsah zväčšený len mierkou (nie jej druhou mocninou), zlá premena cm² na m² alebo km² (po 100 namiesto 10 000), obvod namiesto obsahu',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'plan': {
        const { m, a, b } = retry(() => {
          const m = rng.pick([500, 1000, 2000]);
          const [a, b] = [rng.pick(LENGTHS), rng.pick(LENGTHS)];
          const area = ((a * m) / 100) * ((b * m) / 100);
          return a !== b && area >= 300 && area <= 20_000 ? { m, a, b } : null;
        });
        const [ra, rb] = [(a * m) / 100, (b * m) / 100];
        const area = ra * rb;
        return {
          prompt: fill(variant.text, { m: scale(m), a: unit(a, 'cm'), b: unit(b, 'cm') }),
          correct: unit(area, 'm²'),
          distractors: tidy(area, [(a * b * m) / 10_000, area * 100, area / 100, 2 * (ra + rb), (a * b * m) / 100], 'm²'),
          explanation: `1 cm na pláne je ${fmtNum(m)} cm = ${fmtNum(m / 100)} m v skutočnosti. Ihrisko má rozmery ${fmtNum(a)} · ${fmtNum(m / 100)} = ${fmtNum(ra)} m a ${fmtNum(b)} · ${fmtNum(m / 100)} = ${fmtNum(rb)} m, jeho obsah je ${fmtNum(ra)} · ${fmtNum(rb)} = ${unit(area, 'm²')}.`,
          commonMistake: `Najprv premeň obe dĺžky na skutočné a až potom ich vynásob. Obsah z plánu (${fmtNum(a * b)} cm²) sa nenásobí číslom ${fmtNum(m)}, ale ${fmtNum(m)} · ${fmtNum(m)}.`,
          difficulty: 3,
          unit: 'm²',
        };
      }
      case 'mapa': {
        const { m, a, b } = retry(() => {
          const m = rng.pick([25_000, 50_000, 100_000]);
          const [a, b] = [rng.pick(LENGTHS), rng.pick(LENGTHS)];
          const km = m / 100_000;
          const area = a * km * (b * km);
          return a !== b && area * 100 === Math.round(area * 100) && area <= 100 ? { m, a, b } : null;
        });
        const km = m / 100_000;
        const [ra, rb] = [a * km, b * km];
        const area = ra * rb;
        return {
          prompt: fill(variant.text, { m: scale(m), a: unit(a, 'cm'), b: unit(b, 'cm') }),
          correct: unit(area, 'km²'),
          distractors: tidy(area, [a * b * km, area * 100, area / 10, 2 * (ra + rb), area * 10], 'km²'),
          explanation: `1 cm na mape je ${fmtNum(m)} cm = ${fmtNum(km)} km. Les má rozmery ${fmtNum(a)} · ${fmtNum(km)} = ${fmtNum(ra)} km a ${fmtNum(b)} · ${fmtNum(km)} = ${fmtNum(rb)} km, jeho rozloha je ${fmtNum(ra)} · ${fmtNum(rb)} = ${unit(area, 'km²')}.`,
          commonMistake: 'Mierka platí pre dĺžky. Obe strany preveď na kilometre a až potom počítaj obsah.',
          difficulty: 3,
          unit: 'km²',
        };
      }
      case 'na-plan': {
        const { m, A, B } = retry(() => {
          const m = rng.pick([200, 250, 400, 500]);
          const [A, B] = [rng.int(10, 40), rng.int(10, 40)];
          const [a, b] = [(A * 100) / m, (B * 100) / m];
          return A !== B && a * 2 === Math.round(a * 2) && b * 2 === Math.round(b * 2) ? { m, A, B } : null;
        });
        const [a, b] = [(A * 100) / m, (B * 100) / m];
        const area = a * b;
        return {
          prompt: fill(variant.text, { m: scale(m), a: unit(A, 'm'), b: unit(B, 'm') }),
          correct: unit(area, 'cm²'),
          distractors: tidy(area, [(A * B * 10_000) / m, area * 100, (A * B) / m, 2 * (a + b), area / 2, area * 2], 'cm²'),
          explanation: `${fmtNum(A)} m = ${fmtNum(A * 100)} cm, na pláne ${fmtNum(A * 100)} : ${fmtNum(m)} = ${fmtNum(a)} cm. ${fmtNum(B)} m = ${fmtNum(B * 100)} cm, na pláne ${fmtNum(B * 100)} : ${fmtNum(m)} = ${fmtNum(b)} cm. Obsah na pláne: ${fmtNum(a)} · ${fmtNum(b)} = ${unit(area, 'cm²')}.`,
          commonMistake: 'Zmenši najprv každú stranu podľa mierky a až potom vypočítaj obsah – obsah sa zmenší ' + `${fmtNum(m)} · ${fmtNum(m)}-krát, nie ${fmtNum(m)}-krát.`,
          difficulty: 3,
          unit: 'cm²',
        };
      }
      default: {
        const { m1, k, s, bigger } = retry(() => {
          const m1 = rng.pick([10_000, 20_000, 25_000, 50_000]);
          const k = rng.int(2, 5);
          const bigger = rng.chance(0.5);
          const s = bigger ? rng.int(1, 6) / 2 : (rng.int(1, 6) / 2) * k * k;
          return s >= 1 && Number.isInteger(bigger ? m1 / k : m1 * k) ? { m1, k, s, bigger } : null;
        });
        // bigger: the second map is more detailed (1 : m1/k), so the lake is k² times larger on it.
        const m2 = bigger ? m1 / k : m1 * k;
        const answer = bigger ? s * k * k : s / (k * k);
        return {
          prompt: fill(variant.text, { m1: scale(m1), m2: scale(m2), s: unit(s, 'cm²') }),
          correct: unit(answer, 'cm²'),
          distractors: tidy(answer, [bigger ? s * k : s / k, bigger ? s / (k * k) : s * k * k, bigger ? s / k : s * k, answer * 2, answer + 1, answer * 4], 'cm²'),
          explanation: `Mierka 1 : ${fmtNum(m2)} je ${k}-krát ${bigger ? 'podrobnejšia' : 'menej podrobná'}, preto sú všetky dĺžky na druhej mape ${k}-krát ${bigger ? 'dlhšie' : 'kratšie'}. Obsah sa zmení ${k} · ${k} = ${k * k}-krát: ${fmtNum(s)} ${bigger ? '·' : ':'} ${k * k} = ${unit(answer, 'cm²')}.`,
          commonMistake: `Keď sa dĺžky zmenia ${k}-krát, obsah sa zmení ${k * k}-krát (dĺžka aj šírka), nie ${k}-krát.`,
          difficulty: 3,
          unit: 'cm²',
        };
      }
    }
  },
};
