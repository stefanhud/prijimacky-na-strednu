import { fill, fmtNum, fmtUnit } from '../../format';
import type { Figure, FigurePoint } from '../../types';
import { beside, figure, frame } from '../figure';
import { sup } from '../expr';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Perimeter and area read from a drawn figure with labelled sides (2026-11-17): in the real test a
 * part of the geometry tasks gives its numbers only in a picture, and until now all our figures
 * were on a square grid. Four shapes of our own, each drawn to scale from the task's numbers: an
 * L-shaped floor with two sides left unlabelled, a right trapezoid, a triangle with its height and
 * two extra sides, and a wall with a gable. The tests measure the drawn shapes.
 */
type Kind = 'podorys' | 'lichobeznik' | 'trojuholnik-obsah' | 'trojuholnik-vyska' | 'stit';

interface ShapeVariant extends Variant {
  kind: Kind;
}

const VARIANTS: ShapeVariant[] = [
  // {what}: „obvod“ or „obsah“ – the same picture, two questions.
  { id: 'podorys', kind: 'podorys', text: 'Na obrázku je pôdorys {thing}. Všetky susedné strany pôdorysu sú na seba kolmé. Aký {what} má {name}?' },
  { id: 'lichobeznik', kind: 'lichobeznik', text: 'Na obrázku je pravouhlý lichobežník. Aký je jeho {what}?' },
  { id: 'trojuholnik-obsah', kind: 'trojuholnik-obsah', text: 'Na obrázku je trojuholník s vyznačenou výškou. Aký je jeho obsah?' },
  { id: 'trojuholnik-vyska', kind: 'trojuholnik-vyska', text: 'Trojuholník na obrázku má obsah {area}. Aká dlhá je jeho výška x?' },
  {
    id: 'stit',
    kind: 'stit',
    text: 'Na obrázku je predná stena záhradného domčeka: obdĺžnik, na ktorom je rovnoramenný trojuholník. Aký {what} má celá stena?',
  },
];

/** What the L-shaped floor is: genitive („pôdorys terasy“) and nominative („má terasa“). */
export const FLOORS: readonly (readonly [gen: string, nom: string])[] = [
  ['terasy', 'terasa'],
  ['dielne', 'dielňa'],
  ['chodby', 'chodba'],
];

/** Right trapezoids: the difference of the bases, the height and the slanted side (a whole-number right triangle). */
export const TRAPEZOIDS: readonly (readonly [number, number, number])[] = [
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
  [8, 6, 10],
  [5, 12, 13],
  [12, 5, 13],
  [9, 12, 15],
  [8, 15, 17],
];

/** Triangles with whole sides and a whole height: the two parts of the base and the height. */
export const TRIANGLES: readonly (readonly [number, number, number])[] = [
  [5, 9, 12],
  [9, 5, 12],
  [5, 16, 12],
  [16, 5, 12],
  [6, 15, 8],
  [15, 6, 8],
  [9, 16, 12],
  [6, 6, 8],
  [5, 5, 12],
  [8, 8, 15],
];

/** Gables in decimetres: the width of the wall, the height of the roof and its slanted side. */
export const GABLES: readonly (readonly [number, number, number])[] = [
  [12, 8, 10],
  [16, 6, 10],
  [24, 5, 13],
  [18, 12, 15],
  [24, 9, 15],
  [30, 8, 17],
];

type P = FigurePoint;

export const utvaryZObrazka: MathTemplate = {
  id: 'utvary-z-obrazka',
  title: 'Obvod a obsah útvaru z obrázka: pôdorys v tvare L, pravouhlý lichobežník, trojuholník s výškou, stena so štítom',
  topic: 'trojuholniky',
  params:
    'pôdorys: 8–14 m × 6–10 m s vyrezaným rohom 2–6 m; lichobežník: kratšia základňa 4–12 cm, rozdiel základní, výška a rameno z pytagorejskej trojice; trojuholník: celočíselné strany aj výška (13-14-15, 10-17-21 …); stena: šírka 12–30 dm, výška múru 14–22 dm, strecha z pytagorejskej trojice',
  constraints:
    'obrázok je v mierke; pri pôdoryse sú označené len štyri strany zo šiestich a všetky označené dĺžky sú rôzne; pri obvode lichobežníka a steny chýba šikmá strana (Pytagorova veta), pri obsahu trojuholníka sú navyše označené dve strany, ktoré netreba',
  mistakes:
    'pôdorys: súčet len označených strán, obsah celého obdĺžnika; lichobežník: rameno namiesto výšky, zabudnuté delenie dvoma, rameno vynechané alebo nahradené rozdielom základní; trojuholník: súčin strany a výšky bez delenia, súčin dvoch strán; stena: trojuholník bez delenia dvoma, čiarkovaná čiara pripočítaná k obvodu, výška strechy namiesto šikmej strany',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { kind } = variant;

    // The same picture asks for the perimeter or for the area.
    const area = rng.chance(0.5);
    const what = area ? 'obsah' : 'obvod';

    if (kind === 'podorys') {
      const { a, b, c, d } = retry(() => {
        const a = rng.int(8, 14);
        const b = rng.int(6, 10);
        const c = rng.int(2, a - 3);
        const d = rng.int(2, b - 3);
        // Four different labels, and the missing sides are not among them.
        return new Set([a, b, a - c, b - d]).size === 4 && c !== d ? { a, b, c, d } : null;
      });
      const [thing, name] = rng.pick(FLOORS);
      const m = (x: number) => fmtUnit(x, 'm');
      const pts: P[] = [[0, 0], [a, 0], [a, b - d], [a - c, b - d], [a - c, b], [0, b]];
      const f = frame(pts);
      const q = pts.map(f.at);
      const inner = f.at([(a - c) / 2, (b - d) / 2]);
      const picture: Figure = figure(f, {
        polygons: [q],
        labels: [
          { at: beside(q[0], q[1], inner, m(a)), text: m(a) },
          { at: beside(q[1], q[2], inner, m(b - d)), text: m(b - d) },
          { at: beside(q[4], q[5], inner, m(a - c)), text: m(a - c) },
          { at: beside(q[5], q[0], inner, m(b)), text: m(b) },
        ],
        description: `Pôdorys v tvare písmena L so šiestimi stranami. Označené sú štyri: dolná ${m(a)}, ľavá ${m(b)}, horná ${m(a - c)} a pravá ${m(b - d)}. Dve strany vo vyrezanom rohu označené nie sú.`,
      });
      const missing = `Dve strany na obrázku nie sú označené: vodorovná meria ${a} − ${a - c} = ${c} m, zvislá ${b} − ${b - d} = ${d} m.`;
      if (!area) {
        const o = 2 * (a + b);
        return {
          prompt: fill(variant.text, { thing, name, what }),
          correct: m(o),
          distractors: [2 * a + 2 * b - c - d, o + c + d, a + b, a * b - c * d, o - c, o + 2].map(m),
          explanation: `${missing} Obvod: ${a} + ${b - d} + ${c} + ${d} + ${a - c} + ${b} = ${o} m. (Rovnaký obvod má obdĺžnik ${a} m × ${b} m.)`,
          commonMistake: 'Na obrázku sú označené len štyri strany, pôdorys ich má šesť. Dve chýbajúce dĺžky treba dopočítať a pripočítať.',
          difficulty: 2,
          unit: 'm',
          figure: picture,
        };
      }
      const s = a * b - c * d;
      const m2 = (x: number) => fmtUnit(x, `m${sup(2)}`);
      return {
        prompt: fill(variant.text, { thing, name, what }),
        correct: m2(s),
        distractors: [a * b, (a - c) * (b - d), a * b - (a - c) * (b - d), 2 * (a + b), s + c * d + 1, s - 2].filter((x) => x > 0).map(m2),
        explanation: `${missing} Doplň pôdorys na obdĺžnik ${a} m × ${b} m: ${a} · ${b} = ${a * b} m². Chýbajúci roh má ${c} · ${d} = ${c * d} m². Obsah: ${a * b} − ${c * d} = ${s} m².`,
        commonMistake: `${a} · ${b} = ${a * b} m² je obsah celého obdĺžnika – roh, ktorý na obrázku chýba, treba odčítať. Jeho rozmery na obrázku nie sú, treba ich dopočítať.`,
        difficulty: 3,
        unit: `m${sup(2)}`,
        figure: picture,
      };
    }

    if (kind === 'lichobeznik') {
      const { c, x, v, s } = retry(() => {
        const [x, v, s] = rng.pick(TRAPEZOIDS);
        const c = rng.int(4, 12);
        // A whole area, and no two equal labels.
        return ((2 * c + x) * v) % 2 === 0 && new Set([c + x, c, v, s]).size === 4 ? { c, x, v, s } : null;
      });
      const a = c + x;
      const cm = (y: number) => fmtUnit(y, 'cm');
      const pts: P[] = [[0, 0], [a, 0], [c, v], [0, v]];
      const f = frame(pts);
      const q = pts.map(f.at);
      const inner = f.at([c / 2, v / 2]);
      const picture: Figure = figure(f, {
        polygons: [q],
        rightAngles: [
          { at: q[0], a: q[1], b: q[3] },
          { at: q[3], a: q[0], b: q[2] },
        ],
        labels: [
          { at: beside(q[0], q[1], inner, cm(a)), text: cm(a) },
          area ? { at: beside(q[1], q[2], inner, cm(s)), text: cm(s) } : null,
          { at: beside(q[2], q[3], inner, cm(c)), text: cm(c) },
          { at: beside(q[3], q[0], inner, cm(v)), text: cm(v) },
        ],
        description:
          `Pravouhlý lichobežník: dolná základňa ${cm(a)}, horná základňa ${cm(c)}, ľavé rameno kolmé na základne ${cm(v)}` +
          (area ? `, pravé šikmé rameno ${cm(s)}.` : '. Pravé šikmé rameno nie je označené.'),
      });
      if (area) {
        const S = ((a + c) * v) / 2;
        const cm2 = (y: number) => fmtUnit(y, `cm${sup(2)}`);
        return {
          prompt: fill(variant.text, { what }),
          correct: cm2(S),
          distractors: [(a + c) * v, ((a + c) * s) / 2, a * v, a + c + v + s, (a * v) / 2, S + v].map(cm2),
          explanation: `Obsah lichobežníka: S = (a + c) · v : 2 = (${a} + ${c}) · ${v} : 2 = ${fmtNum(S)} cm². Výškou je rameno kolmé na základne (${v} cm).`,
          commonMistake: `Šikmé rameno ${s} cm nie je výška – výška je kolmá na základne. A súčin (a + c) · v treba ešte deliť dvoma.`,
          difficulty: 2,
          unit: `cm${sup(2)}`,
          figure: picture,
        };
      }
      const o = a + c + v + s;
      return {
        prompt: fill(variant.text, { what }),
        correct: cm(o),
        distractors: [a + c + v, a + c + 2 * v, a + c + v + x, ((a + c) * v) / 2, o + x, o - 1].map(cm),
        explanation:
          `Šikmé rameno na obrázku označené nie je. Je preponou pravouhlého trojuholníka s odvesnami ${a} − ${c} = ${x} cm a ${v} cm: ` +
          `√(${x}² + ${v}²) = √${x * x + v * v} = ${s} cm. Obvod: ${a} + ${s} + ${c} + ${v} = ${o} cm.`,
        commonMistake: `Štvrtú stranu nemožno vynechať ani odhadnúť. Nie je to ani rozdiel základní (${x} cm) – ten je len jednou odvesnou trojuholníka, ktorého preponou je šikmé rameno.`,
        difficulty: 3,
        unit: 'cm',
        figure: picture,
      };
    }

    if (kind === 'trojuholnik-obsah' || kind === 'trojuholnik-vyska') {
      const [p, r, v] = rng.pick(TRIANGLES);
      const a = p + r;
      const [b, c] = [Math.hypot(p, v), Math.hypot(r, v)];
      const S = (a * v) / 2;
      const cm = (y: number) => fmtUnit(y, 'cm');
      const cm2 = (y: number) => fmtUnit(y, `cm${sup(2)}`);
      const pts: P[] = [[0, 0], [a, 0], [p, v]];
      const f = frame(pts);
      const q = pts.map(f.at);
      const foot = f.at([p, 0]);
      const inner = f.at([(a + p) / 3, v / 3]);
      const asked = kind === 'trojuholnik-vyska';
      const heightText = asked ? 'x' : cm(v);
      // The height's label goes into the wider part of the triangle, near the foot, where there is room for it.
      const heightAt = beside(q[2], foot, p >= r ? q[1] : q[0], heightText, 0, 0.82);
      const picture: Figure = figure(f, {
        polygons: [q],
        lines: [{ from: q[2], to: foot, dashed: true }],
        // … and the right-angle mark on the other side of the height.
        rightAngles: [{ at: foot, a: q[2], b: p >= r ? q[1] : q[0] }],
        labels: [
          { at: beside(q[0], q[1], inner, cm(a)), text: cm(a) },
          asked ? null : { at: beside(q[1], q[2], inner, cm(c)), text: cm(c) },
          asked ? null : { at: beside(q[2], q[0], inner, cm(b)), text: cm(b) },
          { at: heightAt, text: heightText, unknown: asked },
        ],
        description: asked
          ? `Trojuholník so stranou ${cm(a)} a čiarkovane vyznačenou výškou x na túto stranu.`
          : `Trojuholník so stranami ${cm(a)}, ${cm(b)} a ${cm(c)}. Na stranu ${cm(a)} je čiarkovane vyznačená výška ${cm(v)}.`,
      });
      if (asked) {
        return {
          prompt: fill(variant.text, { area: cm2(S) }),
          correct: cm(v),
          distractors: [S / a, 2 * v, a, v + 2, v - 2, v + 4].filter((y) => y > 0).map((y) => cm(Math.round(y * 10) / 10)),
          explanation: `S = a · v : 2, preto v = 2 · S : a = 2 · ${fmtNum(S)} : ${a} = ${v} cm.`,
          commonMistake: `${fmtNum(S)} : ${a} = ${fmtNum(Math.round((S / a) * 10) / 10)} je len polovica výšky – obsah trojuholníka je polovica súčinu strany a výšky.`,
          difficulty: 2,
          unit: 'cm',
          figure: picture,
        };
      }
      return {
        prompt: variant.text,
        correct: cm2(S),
        distractors: [a * v, (b * c) / 2, (a * b) / 2, a + b + c, (a * c) / 2, S + a].map((y) => cm2(Math.round(y * 10) / 10)),
        explanation: `S = a · v : 2 = ${a} · ${v} : 2 = ${fmtNum(S)} cm². Výška ${v} cm patrí k strane ${a} cm – je na ňu kolmá.`,
        commonMistake: `Ostatné dve strany (${b} cm a ${c} cm) na výpočet obsahu netreba. Súčin strany a výšky treba deliť dvoma.`,
        difficulty: 2,
        unit: `cm${sup(2)}`,
        figure: picture,
      };
    }

    // The wall with a gable.
    const [a, v, s] = rng.pick(GABLES);
    const b = retry(() => {
      const b = rng.int(14, 22);
      return new Set([a, b, v, s]).size === 4 ? b : null;
    });
    const dm = (y: number) => fmtUnit(y, 'dm');
    const pts: P[] = [[0, 0], [a, 0], [a, b], [a / 2, b + v], [0, b]];
    // The roof's height is written beside the wall, between two guide lines; the extra point leaves room for it.
    const f = frame([...pts, [a * 1.5, 0]]);
    const q = pts.map(f.at);
    const inner = f.at([a / 2, b / 2]);
    const guide = q[2][0] + 9;
    const picture: Figure = figure(f, {
      polygons: [q],
      lines: [
        { from: q[4], to: q[2], dashed: true },
        { from: q[2], to: [guide + 4, q[2][1]], dashed: true },
        { from: q[3], to: [guide + 4, q[3][1]], dashed: true },
        { from: [guide, q[3][1]], to: [guide, q[2][1]], thin: true },
      ],
      labels: [
        { at: beside(q[0], q[1], inner, dm(a)), text: dm(a) },
        { at: beside(q[4], q[0], inner, dm(b)), text: dm(b) },
        { at: beside([guide, q[3][1]], [guide, q[2][1]], q[3], dm(v)), text: dm(v) },
      ],
      description: `Päťuholník: obdĺžnik široký ${dm(a)} a vysoký ${dm(b)}, na ňom rovnoramenný trojuholník vysoký ${dm(v)} (výška je vyznačená vedľa obrázka). Šikmé strany trojuholníka označené nie sú.`,
    });
    if (area) {
      const S = a * b + (a * v) / 2;
      const dm2 = (y: number) => fmtUnit(y, `dm${sup(2)}`);
      return {
        prompt: fill(variant.text, { what }),
        correct: dm2(S),
        distractors: [a * b + a * v, a * b, a * (b + v), (a * (b + v)) / 2, S + a, S - v].map(dm2),
        explanation: `Obdĺžnik: ${a} · ${b} = ${a * b} dm². Trojuholník: ${a} · ${v} : 2 = ${(a * v) / 2} dm². Spolu: ${a * b} + ${(a * v) / 2} = ${S} dm².`,
        commonMistake: `Obsah trojuholníka je polovica súčinu strany a výšky: ${a} · ${v} = ${a * v} dm² by bol obsah obdĺžnika s rovnakou šírkou a výškou.`,
        difficulty: 3,
        unit: `dm${sup(2)}`,
        figure: picture,
      };
    }
    const o = a + 2 * b + 2 * s;
    return {
      prompt: fill(variant.text, { what }),
      correct: dm(o),
      distractors: [a + 2 * b + 2 * v, 2 * a + 2 * b + 2 * s, a + 2 * b + s, a + 2 * b + 2 * Math.round(Math.hypot(a, v)), o + v, o - 2].map(dm),
      explanation:
        `Šikmá strana strechy je preponou pravouhlého trojuholníka s odvesnami ${a / 2} dm (polovica šírky) a ${v} dm: ` +
        `√(${a / 2}² + ${v}²) = √${(a / 2) ** 2 + v * v} = ${s} dm. Obvod steny: ${a} + 2 · ${b} + 2 · ${s} = ${o} dm.`,
      commonMistake: 'Čiarkovaná čiara medzi obdĺžnikom a trojuholníkom leží vnútri steny – do obvodu nepatrí. Odvesnou trojuholníka je polovica šírky steny, nie celá šírka.',
      difficulty: 3,
      unit: 'dm',
      figure: picture,
    };
  },
};
