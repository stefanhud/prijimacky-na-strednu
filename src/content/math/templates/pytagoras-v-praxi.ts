import { clean, fill, fmtNum, fmtUnit } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * The Pythagorean theorem as one step of a longer task (2026-11-10, after comparing with T9 2026:
 * the real test never asks for a bare hypotenuse – the right triangle has to be found first, and
 * its side is then used further). Six situations of our own: a rhombus from its diagonals, a gable,
 * a ladder that slides, an isosceles trapezoid, two cyclists on perpendicular roads and a shortcut.
 * Every length comes from a whole-number triple, so the roots are exact.
 */
interface PythagorasVariant extends Variant {
  kind: 'kosostvorec' | 'stit' | 'rebrik' | 'lichobeznik' | 'cyklisti' | 'skratka';
}

const VARIANTS: PythagorasVariant[] = [
  {
    id: 'kosostvorec',
    kind: 'kosostvorec',
    text: 'Záhon má tvar kosoštvorca s uhlopriečkami dlhými {e} a {f}. Koľko metrov obrubníka treba okolo celého záhona?',
  },
  {
    id: 'stit',
    kind: 'stit',
    text: 'Štít domu má tvar rovnoramenného trojuholníka so základňou {z} a ramenami dlhými {r}. Aký obsah má štít?',
  },
  {
    id: 'rebrik',
    kind: 'rebrik',
    text: 'Rebrík dlhý {l} je opretý o zvislú stenu. Jeho spodný koniec je od steny vzdialený {a1}. Spodný koniec potom odtiahneme tak, že je od steny vzdialený {a2}. O koľko centimetrov klesne horný koniec rebríka?',
  },
  {
    id: 'lichobeznik',
    kind: 'lichobeznik',
    text: 'Rovnoramenný lichobežník má základne dlhé {a} a {c} a výšku {v}. Vypočítaj jeho obvod.',
  },
  {
    id: 'cyklisti',
    kind: 'cyklisti',
    text: 'Z križovatky vyrazili v rovnakom čase dvaja cyklisti po dvoch cestách, ktoré sú na seba kolmé. Prvý ide rýchlosťou {v1}, druhý rýchlosťou {v2}. Ako ďaleko od seba budú vzdušnou čiarou po {t} hodinách jazdy?',
  },
  {
    id: 'skratka',
    kind: 'skratka',
    text: 'Park má tvar obdĺžnika s rozmermi {a} a {b}. Chodník vedie z jedného rohu parku do protiľahlého po dvoch jeho stranách. Mesto postaví nový chodník priamo po uhlopriečke. O koľko metrov bude nový chodník kratší?',
  },
];

/** Whole-number right triangles: legs a < b and the hypotenuse c. */
export const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [12, 35, 37],
];

/**
 * Ladders in decimetres: for each length the distances of the foot from the wall (the shorter leg)
 * and the heights they give. Each length has at least two positions, so the ladder can slide.
 */
export const LADDERS: readonly { length: number; positions: readonly (readonly [foot: number, height: number])[] }[] = [
  { length: 25, positions: [[7, 24], [15, 20]] },
  { length: 50, positions: [[14, 48], [30, 40]] },
  { length: 65, positions: [[16, 63], [25, 60], [33, 56], [39, 52]] },
  { length: 85, positions: [[13, 84], [36, 77], [40, 75], [51, 68]] },
];

/** Park sides in metres (two legs of a triple) – sizes a town park can have. */
const PARKS: readonly (readonly [number, number, number])[] = [
  [30, 40, 50],
  [60, 80, 100],
  [90, 120, 150],
  [120, 160, 200],
  [50, 120, 130],
  [80, 150, 170],
  [35, 120, 125],
  [100, 105, 145],
];

/** Speeds of two cyclists (km/h) that are two legs of a triple, with the distance apart after one hour. */
const SPEEDS: readonly (readonly [number, number, number])[] = [
  [9, 12, 15],
  [12, 16, 20],
  [15, 20, 25],
  [18, 24, 30],
  [10, 24, 26],
  [16, 30, 34],
];

const sq = (x: number) => fmtNum(clean(x * x));

export const pytagorasVPraxi: MathTemplate = {
  id: 'pytagoras-v-praxi',
  title: 'Pytagorova veta v dvoch krokoch: kosoštvorec, štít, rebrík, lichobežník, cyklisti, skratka',
  topic: 'pytagorova-veta',
  params:
    'pravouhlé trojuholníky s celočíselnými stranami (3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29, 12-35-37), ich násobky a polovice; rebríky 2,5 m, 5 m, 6,5 m a 8,5 m; parky 30–160 m; cyklisti 9–30 km/h, 2 alebo 3 hodiny',
  constraints:
    'všetky odmocniny vychádzajú presne; kosoštvorec má uhlopriečky 3–32 m, štít základňu najviac 30 m a výšku aspoň 2,5 m (najviac 0,8 základne); rebrík má pri oboch polohách spodný koniec bližšie k stene, ako je vysoko horný koniec',
  mistakes:
    'kosoštvorec: celé uhlopriečky namiesto polovíc, zabudnuté násobenie štyrmi; štít: rameno použité ako výška, zabudnuté delenie dvomi; rebrík: posun spodného konca namiesto poklesu horného, výsledok v decimetroch; lichobežník: výška namiesto ramena, len jedno rameno; cyklisti: súčet dráh, vzdialenosť po jednej hodine; skratka: dĺžka uhlopriečky namiesto rozdielu',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const m = (x: number) => fmtUnit(x, 'm');
    const cm = (x: number) => fmtUnit(x, 'cm');
    const km = (x: number) => fmtUnit(x, 'km');

    switch (variant.kind) {
      case 'kosostvorec': {
        // Half the diagonals and the side; halves of a triple too (3 m and 4 m → side 2,5 m), up to a 32 m bed.
        const { a, b, c } = retry(() => {
          const [x, y, z] = rng.pick(TRIPLES);
          const k = rng.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
          return 2 * y * k <= 32 && 2 * x * k >= 3 ? { a: x * k, b: y * k, c: z * k } : null;
        });
        const [e, f] = rng.shuffle([2 * a, 2 * b]);
        const o = 4 * c;
        return {
          prompt: fill(variant.text, { e: m(e), f: m(f) }),
          correct: m(o),
          distractors: [8 * c, c, 2 * c, 2 * (e + f), e + f, (e * f) / 2, o + 4].map(m),
          explanation:
            `Uhlopriečky kosoštvorca sú na seba kolmé a navzájom sa rozpoľujú, takže záhon delia na štyri pravouhlé trojuholníky s odvesnami ${fmtNum(e / 2)} m a ${fmtNum(f / 2)} m. ` +
            `Strana kosoštvorca je ich prepona: √(${fmtNum(e / 2)}² + ${fmtNum(f / 2)}²) = √${sq(c)} = ${fmtNum(c)} m. Obvod: 4 · ${fmtNum(c)} = ${fmtNum(o)} m.`,
          commonMistake: `Do Pytagorovej vety patria polovice uhlopriečok (${fmtNum(e / 2)} m a ${fmtNum(f / 2)} m), nie celé uhlopriečky. Strana ${fmtNum(c)} m ešte nie je obvod – kosoštvorec má štyri rovnaké strany.`,
          difficulty: 3,
          unit: 'm',
        };
      }
      case 'stit': {
        // A gable a house can have: at most 30 m wide, at least 2,5 m high and not steeper than 4 : 5.
        const { half, v, r } = retry(() => {
          const [x, y, z] = rng.pick(TRIPLES);
          const k = rng.pick([0.5, 1, 1.5, 2, 2.5]);
          const [half, v] = rng.shuffle([x * k, y * k]);
          return 2 * half <= 30 && v >= 2.5 && v <= 1.6 * half ? { half, v, r: z * k } : null;
        });
        const z = 2 * half;
        const area = half * v;
        return {
          prompt: fill(variant.text, { z: m(z), r: m(r) }),
          correct: fmtUnit(area, 'm²'),
          distractors: [(z * r) / 2, z * v, z + 2 * r, v, area + z, area / 2].map((x) => fmtUnit(x, 'm²')),
          explanation:
            `Výška na základňu delí rovnoramenný trojuholník na dva pravouhlé trojuholníky s preponou ${fmtNum(r)} m (rameno) a odvesnou ${fmtNum(half)} m (polovica základne). ` +
            `Výška: √(${fmtNum(r)}² − ${fmtNum(half)}²) = √${sq(v)} = ${fmtNum(v)} m. Obsah: ${fmtNum(z)} · ${fmtNum(v)} : 2 = ${fmtNum(area)} m².`,
          commonMistake: `Rameno (${fmtNum(r)} m) nie je výška trojuholníka. Výšku najprv vypočítaj z pravouhlého trojuholníka, ktorého odvesnou je polovica základne.`,
          difficulty: 3,
          unit: 'm²',
        };
      }
      case 'rebrik': {
        const ladder = rng.pick(LADDERS);
        const [i, j] = rng.shuffle(ladder.positions.map((_, index) => index)).slice(0, 2).sort((x, y) => x - y);
        const [a1, h1] = ladder.positions[i];
        const [a2, h2] = ladder.positions[j];
        const metres = (dm: number) => fmtNum(dm / 10);
        const drop = (h1 - h2) * 10; // centimetres
        return {
          prompt: fill(variant.text, { l: m(ladder.length / 10), a1: m(a1 / 10), a2: m(a2 / 10) }),
          correct: cm(drop),
          distractors: [(a2 - a1) * 10, h2 * 10, h1 - h2, h1 * 10, drop + 10, drop * 2].map(cm),
          explanation:
            `Rebrík, stena a zem tvoria pravouhlý trojuholník s preponou ${metres(ladder.length)} m. Na začiatku siaha rebrík do výšky √(${metres(ladder.length)}² − ${metres(a1)}²) = √${sq(h1 / 10)} = ${metres(h1)} m, ` +
            `po odtiahnutí do výšky √(${metres(ladder.length)}² − ${metres(a2)}²) = √${sq(h2 / 10)} = ${metres(h2)} m. Horný koniec klesne o ${metres(h1)} − ${metres(h2)} = ${metres(h1 - h2)} m = ${fmtNum(drop)} cm.`,
          commonMistake: `Horný koniec neklesne o toľko, o koľko sa posunie spodný (${fmtNum((a2 - a1) * 10)} cm). Obe výšky treba vypočítať Pytagorovou vetou a odčítať.`,
          difficulty: 3,
          unit: 'cm',
        };
      }
      case 'lichobeznik': {
        const { x, v, arm, c } = retry(() => {
          const [p, q, r] = rng.pick(TRIPLES);
          const k = rng.int(1, 2);
          const [x, v] = rng.shuffle([p * k, q * k]);
          const c = rng.int(4, 20);
          return c + 2 * x <= 60 && v <= 30 ? { x, v, arm: r * k, c } : null;
        });
        const a = c + 2 * x;
        const o = a + c + 2 * arm;
        return {
          prompt: fill(variant.text, { a: cm(a), c: cm(c), v: cm(v) }),
          correct: cm(o),
          distractors: [a + c + 2 * v, a + c + arm, ((a + c) * v) / 2, 2 * (a + c), o + 2 * x, o - 2].map(cm),
          explanation:
            `Výšky spustené z koncov kratšej základne odrežú na dlhšej základni dva rovnaké úseky: (${fmtNum(a)} − ${fmtNum(c)}) : 2 = ${fmtNum(x)} cm. ` +
            `Rameno je prepona pravouhlého trojuholníka s odvesnami ${fmtNum(x)} cm a ${fmtNum(v)} cm: √(${fmtNum(x)}² + ${fmtNum(v)}²) = √${sq(arm)} = ${fmtNum(arm)} cm. ` +
            `Obvod: ${fmtNum(a)} + ${fmtNum(c)} + 2 · ${fmtNum(arm)} = ${fmtNum(o)} cm.`,
          commonMistake: `Výška (${fmtNum(v)} cm) nie je dĺžka ramena – rameno je šikmé, a teda dlhšie. Vypočítaj ho z pravouhlého trojuholníka s odvesnami ${fmtNum(x)} cm a ${fmtNum(v)} cm.`,
          difficulty: 3,
          unit: 'cm',
        };
      }
      case 'cyklisti': {
        const [v1, v2, apart] = rng.pick(SPEEDS);
        const t = rng.int(2, 3);
        const [s1, s2, d] = [v1 * t, v2 * t, apart * t];
        return {
          prompt: fill(variant.text, { v1: fmtUnit(v1, 'km/h'), v2: fmtUnit(v2, 'km/h'), t }),
          correct: km(d),
          distractors: [s1 + s2, apart, s2 - s1, v1 + v2, d + t, d * 2].map(km),
          explanation:
            `Po ${t} hodinách prejde prvý cyklista ${v1} · ${t} = ${s1} km, druhý ${v2} · ${t} = ${s2} km. Cesty sú na seba kolmé, takže vzdialenosť cyklistov je prepona pravouhlého trojuholníka: ` +
            `√(${s1}² + ${s2}²) = √${sq(d)} = ${fmtNum(d)} km.`,
          commonMistake: `Dráhy sa nesčítajú (${s1} + ${s2} = ${s1 + s2} km) – cyklisti nejdú po jednej priamke. Vzdušnou čiarou je to prepona pravouhlého trojuholníka.`,
          difficulty: 3,
          unit: 'km',
        };
      }
      default: {
        const [a, b, c] = rng.pick(PARKS);
        const [first, second] = rng.shuffle([a, b]);
        const shorter = a + b - c;
        return {
          prompt: fill(variant.text, { a: m(first), b: m(second) }),
          correct: m(shorter),
          distractors: [c, a + b, b - a, 2 * (a + b) - c, shorter + 10, shorter * 2].map(m),
          explanation:
            `Starý chodník meria ${fmtNum(first)} + ${fmtNum(second)} = ${fmtNum(a + b)} m. Nový chodník je uhlopriečka obdĺžnika, teda prepona pravouhlého trojuholníka s odvesnami ${fmtNum(first)} m a ${fmtNum(second)} m: ` +
            `√(${fmtNum(first)}² + ${fmtNum(second)}²) = √${sq(c)} = ${fmtNum(c)} m. Rozdiel: ${fmtNum(a + b)} − ${fmtNum(c)} = ${fmtNum(shorter)} m.`,
          commonMistake: `${fmtNum(c)} m je dĺžka nového chodníka. Otázka sa pýta, o koľko je kratší ako starý chodník po dvoch stranách.`,
          difficulty: 2,
          unit: 'm',
        };
      }
    }
  },
};
