import type { Figure, FigurePoint } from '../../types';
import { add, centroid, figure, frame, inAngle, labelsApart, outside, polar, sub, times } from '../figure';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Angles read from a drawn figure (2026-11-17): the text generators of this topic name every angle
 * in words; here the student has to see which angle is given and which is asked. Five figures of
 * our own, drawn with their true angles: a triangle with an exterior angle, an isosceles triangle,
 * two parallel lines with a transversal, a triangle between two parallel lines and a quadrilateral.
 * The tests measure every marked angle in the picture.
 */
type Kind = 'vonkajsi' | 'rovnoramenny-zakladna' | 'rovnoramenny-vrchol' | 'rovnobezky' | 'rovnobezky-trojuholnik' | 'stvoruholnik';

interface AngleVariant extends Variant {
  kind: Kind;
}

const VARIANTS: AngleVariant[] = [
  { id: 'vonkajsi', kind: 'vonkajsi', text: 'Na obrázku je trojuholník, ktorého jedna strana je predĺžená za vrchol. Aká je veľkosť uhla x?' },
  { id: 'rovnoramenny-zakladna', kind: 'rovnoramenny-zakladna', text: 'Trojuholník ABC na obrázku je rovnoramenný so základňou AB. Aká je veľkosť uhla x?' },
  { id: 'rovnoramenny-vrchol', kind: 'rovnoramenny-vrchol', text: 'Trojuholník ABC na obrázku je rovnoramenný so základňou AB. Aká je veľkosť uhla x?' },
  { id: 'rovnobezky', kind: 'rovnobezky', text: 'Priamky p a q na obrázku sú rovnobežné. Aká je veľkosť uhla x?' },
  {
    id: 'rovnobezky-trojuholnik',
    kind: 'rovnobezky-trojuholnik',
    text: 'Priamky p a q na obrázku sú rovnobežné, body A a B ležia na priamke q, bod C na priamke p. Aká je veľkosť uhla x v trojuholníku ABC?',
  },
  { id: 'stvoruholnik', kind: 'stvoruholnik', text: 'Aká je veľkosť uhla x v štvoruholníku na obrázku?' },
];

type P = FigurePoint;
const rad = (x: number) => (x * Math.PI) / 180;
const deg = (x: number) => `${x}°`;
/** Where the ray from p at angle a meets the ray from q at angle b (degrees, y up), or null when they don't. */
function meet(p: P, a: number, q: P, b: number): P | null {
  const [dx1, dy1, dx2, dy2] = [Math.cos(rad(a)), Math.sin(rad(a)), Math.cos(rad(b)), Math.sin(rad(b))];
  const den = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((q[0] - p[0]) * dy2 - (q[1] - p[1]) * dx2) / den;
  const s = ((q[0] - p[0]) * dy1 - (q[1] - p[1]) * dx1) / den;
  return t > 0 && s > 0 ? [p[0] + t * dx1, p[1] + t * dy1] : null;
}

/** An angle of the picture: its mark and the text in it. */
function marked(at: P, a: P, b: P, text: string, unknown = false) {
  return { mark: { at, a, b }, label: { at: inAngle(at, a, b, text), text, unknown } };
}

const wrongAngles = (x: number, candidates: number[]) => [...candidates, x + 10, x - 10, x + 20, x - 20, x + 5].filter((v) => v >= 20 && v <= 170 && v !== x).map(deg);

export const uhlyZObrazka: MathTemplate = {
  id: 'uhly-z-obrazka',
  title: 'Uhly z obrázka: vonkajší uhol trojuholníka, rovnoramenný trojuholník, rovnobežky s priečkou, trojuholník medzi rovnobežkami, štvoruholník',
  topic: 'uhly',
  params:
    'trojuholník s vonkajším uhlom: vnútorný uhol 35°–65°, hľadaný 35°–70°; rovnoramenný trojuholník: uhol pri hlavnom vrchole 30°–110° (párny); rovnobežky: priečka pod uhlom 40°–75°; trojuholník medzi rovnobežkami: uhly 40°–70°; štvoruholník: uhly 65°–125° po 5°',
  constraints: 'obrázok má skutočné veľkosti uhlov; daný a hľadaný uhol nie sú nikdy rovnako veľké okrem rovnobežiek (súhlasné a striedavé uhly)',
  mistakes:
    'vonkajší uhol: vnútorný uhol pri tom istom vrchole ako výsledok, 180° − x; rovnoramenný: uhly pri základni nerozdelené na dva, základňa zamenená s ramenom; rovnobežky: vedľajší uhol namiesto rovnakého a naopak; štvoruholník: súčet 180° namiesto 360°',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { kind } = variant;

    if (kind === 'vonkajsi') {
      const { alpha, x } = retry(() => {
        const alpha = rng.int(35, 65);
        const x = rng.int(35, 70);
        const outer = alpha + x;
        return outer >= 95 && outer <= 140 && alpha !== x ? { alpha, x } : null;
      });
      const outer = alpha + x;
      const [A, B]: P[] = [[0, 0], [10, 0]];
      const C = meet(A, alpha, B, outer)!;
      const D: P = [14.5, 0];
      const f = frame([A, B, C, D]);
      const [a, b, c, d] = [A, B, C, D].map(f.at);
      const parts = [marked(a, b, c, deg(alpha)), marked(b, d, c, deg(outer)), marked(c, a, b, 'x', true)];
      const picture: Figure = figure(f, {
        polygons: [[a, b, c]],
        lines: [{ from: b, to: d }],
        angles: parts.map((p) => p.mark),
        labels: parts.map((p) => p.label),
        description: `Trojuholník, ktorého dolná strana je predĺžená doprava za vrchol. Vnútorný uhol pri ľavom dolnom vrchole má ${deg(alpha)}, vonkajší uhol pri pravom dolnom vrchole ${deg(outer)}. Uhol x je pri hornom vrchole.`,
      });
      const inner = 180 - outer;
      return {
        prompt: variant.text,
        correct: deg(x),
        distractors: wrongAngles(x, [inner, 180 - x, 180 - alpha, outer - 90, 90 - alpha]),
        explanation:
          `Vnútorný uhol pri pravom vrchole je vedľajší k uhlu ${deg(outer)}: 180° − ${deg(outer)} = ${deg(inner)}. Súčet uhlov v trojuholníku je 180°: ` +
          `x = 180° − ${deg(alpha)} − ${deg(inner)} = ${deg(x)}. (Kratšie: vonkajší uhol sa rovná súčtu dvoch vnútorných uhlov pri ostatných vrcholoch, x = ${deg(outer)} − ${deg(alpha)}.)`,
        commonMistake: `Uhol ${deg(outer)} neleží v trojuholníku – je to vonkajší uhol. Do súčtu 180° patrí jeho vedľajší uhol ${deg(inner)}.`,
        difficulty: 2,
        unit: '°',
        figure: picture,
      };
    }

    if (kind === 'rovnoramenny-zakladna' || kind === 'rovnoramenny-vrchol') {
      const apex = 2 * rng.int(15, 55);
      const base = (180 - apex) / 2;
      const [A, B]: P[] = [[0, 0], [10, 0]];
      const C: P = [5, 5 * Math.tan(rad(base))];
      const f = frame([A, B, C]);
      const [a, b, c] = [A, B, C].map(f.at);
      const centre = centroid([a, b, c]);
      const askBase = kind === 'rovnoramenny-zakladna';
      const parts = askBase ? [marked(c, a, b, deg(apex)), marked(a, b, c, 'x', true)] : [marked(a, b, c, deg(base)), marked(c, a, b, 'x', true)];
      const picture: Figure = figure(f, {
        polygons: [[a, b, c]],
        angles: parts.map((p) => p.mark),
        labels: [...parts.map((p) => p.label), { at: outside(a, centre), text: 'A' }, { at: outside(b, centre), text: 'B' }, { at: outside(c, centre), text: 'C' }],
        description: askBase
          ? `Rovnoramenný trojuholník ABC so základňou AB dole a vrcholom C hore. Uhol pri vrchole C má ${deg(apex)}, uhol x je pri vrchole A.`
          : `Rovnoramenný trojuholník ABC so základňou AB dole a vrcholom C hore. Uhol pri vrchole A má ${deg(base)}, uhol x je pri vrchole C.`,
      });
      if (askBase) {
        return {
          prompt: variant.text,
          correct: deg(base),
          distractors: wrongAngles(base, [180 - apex, apex, 90 - apex / 2 + 10, 90 - apex]),
          explanation: `Uhly pri základni rovnoramenného trojuholníka sú rovnaké. Na oba spolu zostáva 180° − ${deg(apex)} = ${deg(180 - apex)}, na jeden ${deg(180 - apex)} : 2 = ${deg(base)}.`,
          commonMistake: `180° − ${deg(apex)} = ${deg(180 - apex)} je súčet oboch uhlov pri základni – jeden z nich je polovica.`,
          difficulty: 2,
          unit: '°',
          figure: picture,
        };
      }
      return {
        prompt: variant.text,
        correct: deg(apex),
        distractors: wrongAngles(apex, [180 - base, 90 - base, base, 180 - apex]),
        explanation: `Uhly pri základni rovnoramenného trojuholníka sú rovnaké, aj uhol pri vrchole B má teda ${deg(base)}. Na uhol x zostáva 180° − 2 · ${deg(base)} = ${deg(apex)}.`,
        commonMistake: `180° − ${deg(base)} = ${deg(180 - base)} počíta len s jedným uhlom pri základni – pri základni sú dva rovnaké.`,
        difficulty: 2,
        unit: '°',
        figure: picture,
      };
    }

    if (kind === 'rovnobezky') {
      const { g, h, given, asked, f, lines, parts, names } = retry(() => {
        const alpha = rng.int(40, 75);
        const dir: P = [Math.cos(rad(alpha)), Math.sin(rad(alpha))];
        const Q: P = [0, 0];
        // Far enough apart for two labels between the lines.
        const GAP = 9;
        const T: P = times(dir, GAP / dir[1]);
        const [left, right] = [Math.min(0, T[0]) - 7.5, Math.max(0, T[0]) + 7.5];
        // The four angles at a crossing, counter-clockwise from the right: between the line and the transversal.
        const corners = (X: P) => {
          const [R, U, L, D]: P[] = [add(X, [1, 0]), add(X, dir), sub(X, [1, 0]), sub(X, dir)];
          return [
            { a: R, b: U, size: alpha },
            { a: U, b: L, size: 180 - alpha },
            { a: L, b: D, size: alpha },
            { a: D, b: R, size: 180 - alpha },
          ];
        };
        const [g, h] = [rng.int(0, 3), rng.int(0, 3)];
        const given = corners(T)[g];
        const asked = corners(Q)[h];
        const ends: P[] = [[left, 0], [right, 0], [left, GAP], [right, GAP], sub(Q, times(dir, 3.2)), add(T, times(dir, 3.2))];
        const f = frame(ends, { maxH: 66 });
        const [q1, q2, p1, p2, t1, t2] = ends.map(f.at);
        const parts = [marked(f.at(T), f.at(given.a), f.at(given.b), deg(given.size)), marked(f.at(Q), f.at(asked.a), f.at(asked.b), 'x', true)];
        const names = [
          { at: [p2[0] + 5, p2[1]] as P, text: 'p' },
          { at: [q2[0] + 5, q2[1]] as P, text: 'q' },
        ];
        const lines = [
          { from: q1, to: q2 },
          { from: p1, to: p2 },
          { from: t1, to: t2 },
        ];
        return labelsApart([...parts.map((p) => p.label), ...names]) ? { g, h, given, asked, f, lines, parts, names } : null;
      });
      const picture: Figure = figure(f, {
        lines,
        angles: parts.map((p) => p.mark),
        labels: [...parts.map((p) => p.label), ...names],
        description:
          `Dve vodorovné rovnobežky, hore p a dole q, pretína šikmá priečka. Pri priesečníku s priamkou p je vyznačený uhol ${deg(given.size)} ` +
          `(${['vpravo hore', 'vľavo hore', 'vľavo dole', 'vpravo dole'][g]} od priesečníka), pri priesečníku s priamkou q uhol x (${['vpravo hore', 'vľavo hore', 'vľavo dole', 'vpravo dole'][h]}).`,
      });
      const x = asked.size;
      const same = x === given.size;
      const relation = g === h ? 'súhlasné' : 'striedavé';
      return {
        prompt: variant.text,
        correct: deg(x),
        distractors: wrongAngles(x, [180 - x, 90 - Math.min(x, 180 - x), Math.abs(90 - x) + 90]),
        explanation: same
          ? `Priečka zviera s oboma rovnobežkami rovnaké uhly. Uhol x a uhol ${deg(given.size)} sú ${relation} uhly, preto x = ${deg(x)}.`
          : `Priečka zviera s oboma rovnobežkami rovnaké uhly, pri priamke q je teda tiež uhol ${deg(given.size)}. Uhol x je k nemu vedľajší: x = 180° − ${deg(given.size)} = ${deg(x)}.`,
        commonMistake: same
          ? 'Súhlasné a striedavé uhly pri rovnobežkách sú rovnako veľké – netreba nič odčítať od 180°.'
          : `Uhol x neleží pri priečke na rovnakej strane ako uhol ${deg(given.size)} – jeden je ostrý a druhý tupý, spolu majú 180°.`,
        difficulty: 2,
        unit: '°',
        figure: picture,
      };
    }

    if (kind === 'rovnobezky-trojuholnik') {
      const { alpha, beta } = retry(() => {
        const alpha = rng.int(40, 70);
        const beta = rng.int(40, 70);
        return alpha !== beta && 180 - alpha - beta !== alpha && 180 - alpha - beta !== beta ? { alpha, beta } : null;
      });
      const x = 180 - alpha - beta;
      const A: P = [0, 0];
      const C: P = [6 / Math.tan(rad(alpha)), 6];
      const B: P = [C[0] + 6 / Math.tan(rad(beta)), 0];
      // Short ends beyond A and B: the wider the picture, the smaller the triangle and its three angle labels.
      const [left, right] = [-2.5, B[0] + 2.5];
      const ends: P[] = [[left, 0], [right, 0], [left, 6], [right, 6]];
      const f = frame(ends, { maxH: 52 });
      const [q1, q2, p1, p2] = ends.map(f.at);
      const [a, b, c] = [A, B, C].map(f.at);
      const parts = [marked(c, p1, a, deg(alpha)), marked(b, a, c, deg(beta)), marked(c, a, b, 'x', true)];
      const picture: Figure = figure(f, {
        lines: [
          { from: q1, to: q2 },
          { from: p1, to: p2 },
          { from: a, to: c },
          { from: b, to: c },
        ],
        angles: parts.map((p) => p.mark),
        labels: [
          ...parts.map((p) => p.label),
          { at: [a[0], a[1] + 9], text: 'A' },
          { at: [b[0], b[1] + 9], text: 'B' },
          { at: [c[0], c[1] - 9], text: 'C' },
          { at: [p2[0] + 5, p2[1]], text: 'p' },
          { at: [q2[0] + 5, q2[1]], text: 'q' },
        ],
        description: `Dve vodorovné rovnobežky, hore p a dole q. Body A (vľavo) a B (vpravo) ležia na q, bod C na p. Uhol medzi priamkou p a úsečkou CA (vľavo od bodu C) má ${deg(alpha)}, uhol pri vrchole B v trojuholníku ABC má ${deg(beta)}. Uhol x je uhol ACB.`,
      });
      return {
        prompt: variant.text,
        correct: deg(x),
        distractors: wrongAngles(x, [180 - alpha, 180 - beta, alpha + beta - 90, 90 - Math.abs(alpha - beta)]),
        explanation: `Uhol ${deg(alpha)} pri bode C a uhol CAB sú striedavé uhly pri rovnobežkách, uhol CAB má teda tiež ${deg(alpha)}. V trojuholníku ABC: x = 180° − ${deg(alpha)} − ${deg(beta)} = ${deg(x)}.`,
        commonMistake: `Uhol ${deg(alpha)} neleží v trojuholníku ABC. Rovnako veľký je však striedavý uhol pri vrchole A – ten do trojuholníka patrí.`,
        difficulty: 3,
        unit: '°',
        figure: picture,
      };
    }

    // The quadrilateral.
    const { sizes, asked, f, q, parts } = retry(() => {
      const [alpha, beta, delta] = [5 * rng.int(13, 25), 5 * rng.int(13, 25), 5 * rng.int(13, 25)];
      const gamma = 360 - alpha - beta - delta;
      if (gamma < 65 || gamma > 125 || new Set([alpha, beta, gamma, delta]).size < 3) return null;
      const [A, B]: P[] = [[0, 0], [10, 0]];
      const D = polar(A, alpha, rng.int(60, 80) / 10);
      const C = meet(B, 180 - beta, D, alpha + 180 + delta);
      if (!C) return null;
      const points = [A, B, C, D];
      const sides = points.map((p, i) => Math.hypot(points[(i + 1) % 4][0] - p[0], points[(i + 1) % 4][1] - p[1]));
      if (Math.min(...sides) < 4.5 || Math.max(...sides) > 13) return null;
      const sizes = [alpha, beta, gamma, delta];
      const asked = rng.int(0, 3);
      const f = frame(points);
      const q = points.map(f.at);
      const parts = q.map((p, i) => marked(p, q[(i + 3) % 4], q[(i + 1) % 4], i === asked ? 'x' : deg(sizes[i]), i === asked));
      // Two angles at a short side would be written over each other.
      return labelsApart(parts.map((p) => p.label)) ? { sizes, asked, f, q, parts } : null;
    });
    const where = ['ľavom dolnom', 'pravom dolnom', 'pravom hornom', 'ľavom hornom'];
    const givenSizes = sizes.filter((_, i) => i !== asked);
    const picture: Figure = figure(f, {
      polygons: [q],
      angles: parts.map((p) => p.mark),
      labels: parts.map((p) => p.label),
      description: `Štvoruholník. Vnútorné uhly: ${sizes.map((s, i) => `pri ${where[i]} vrchole ${i === asked ? 'x' : deg(s)}`).join(', ')}.`,
    });
    const x = sizes[asked];
    const sum = givenSizes.reduce((s, v) => s + v, 0);
    return {
      prompt: variant.text,
      correct: deg(x),
      distractors: wrongAngles(x, [180 - x, Math.round(sum / 3 / 5) * 5, 360 - givenSizes[0] - givenSizes[1] - 90]),
      explanation: `Súčet vnútorných uhlov štvoruholníka je 360°: x = 360° − (${givenSizes.map(deg).join(' + ')}) = 360° − ${deg(sum)} = ${deg(x)}.`,
      commonMistake: 'Súčet uhlov 180° platí pre trojuholník. Štvoruholník sa dá rozdeliť uhlopriečkou na dva trojuholníky, jeho uhly majú spolu 2 · 180° = 360°.',
      difficulty: 2,
      unit: '°',
      figure: picture,
    };
  },
};
