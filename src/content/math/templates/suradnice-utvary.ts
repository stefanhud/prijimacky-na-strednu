import { fill, fmtNum, fmtUnit, NBSP } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Shapes in the coordinate system (2026-11-10): the topic only had one-step tasks about a single
 * point, and every mock test took one of them. Here the coordinates have to be turned into lengths
 * first – across an axis, so a negative coordinate is subtracted – and the lengths are then used:
 * the area or perimeter of a rectangle, its fourth vertex, the area of a triangle with one side
 * parallel to an axis, a midpoint (also backwards) and the perimeter of a right triangle.
 */
interface ShapeVariant extends Variant {
  kind: 'obdlznik' | 'vrchol' | 'trojuholnik' | 'stred' | 'obvod';
}

const UNIT_CM = 'Jednotka na oboch osiach má dĺžku 1 cm.';

const VARIANTS: ShapeVariant[] = [
  { id: 'obdlznik', kind: 'obdlznik', text: `Body A{a}, B{b}, C{c} a D{d} sú vrcholy obdĺžnika ABCD. ${UNIT_CM} {question}` },
  {
    id: 'vrchol',
    kind: 'vrchol',
    text: 'Body A{a}, B{b} a C{c} sú tri vrcholy obdĺžnika ABCD, ktorého strany sú rovnobežné s osami súradnicovej sústavy. {question}',
  },
  { id: 'trojuholnik', kind: 'trojuholnik', text: `Body A{a}, B{b} a C{c} sú vrcholy trojuholníka ABC. ${UNIT_CM} Aký obsah má trojuholník ABC?` },
  { id: 'stred', kind: 'stred', text: '{given} {question}' },
  {
    id: 'obvod',
    kind: 'obvod',
    text: `Body A{a}, B{b} a C{c} sú vrcholy pravouhlého trojuholníka ABC s pravým uhlom pri vrchole A. ${UNIT_CM} Aký obvod má trojuholník ABC?`,
  },
];

/** [3; −2] (kept on one line) */
const pt = (x: number, y: number) => `[${fmtNum(x)};${NBSP}${fmtNum(y)}]`;
type Point = [number, number];

/** Legs and hypotenuse of right triangles that fit between −9 and 9 on both axes. */
const TRIPLES: readonly (readonly [number, number, number])[] = [
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
  [8, 6, 10],
  [5, 12, 13],
  [12, 5, 13],
  [8, 15, 17],
  [15, 8, 17],
];

/** „4 − (−3) = 7“: the length between two coordinates, written the way a pupil computes it. */
const span = (from: number, to: number) => `${fmtNum(to)} − ${from < 0 ? `(${fmtNum(from)})` : fmtNum(from)} = ${fmtNum(to - from)}`;

export const suradniceUtvary: MathTemplate = {
  id: 'suradnice-utvary',
  title: 'Útvary v súradnicovej sústave: obdĺžnik, trojuholník, stred úsečky',
  topic: 'suradnice',
  params:
    'súradnice celé čísla od −9 po 9; obdĺžnik so stranami 3–14 jednotiek rovnobežnými s osami; trojuholník so stranou rovnobežnou s osou x; stred úsečky s celočíselnými súradnicami; pravouhlý trojuholník s odvesnami 3-4, 6-8, 5-12, 8-15',
  constraints:
    'obdĺžnik aj základňa trojuholníka pretínajú aspoň jednu os (dĺžka strany je rozdiel kladnej a zápornej súradnice); obsah trojuholníka vychádza celý; stred úsečky nie je jeden z daných bodov',
  mistakes:
    'dĺžka strany ako rozdiel bez ohľadu na znamienko (4 − 3 namiesto 4 − (−3)); obsah namiesto obvodu a naopak; zámena súradníc x a y; pri trojuholníku zabudnuté delenie dvomi alebo výška meraná od osi x; pri strede súčet bez delenia alebo polovica rozdielu; obvod bez prepony',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const cm = (x: number) => fmtUnit(x, 'cm');
    const cm2 = (x: number) => fmtUnit(x, 'cm²');
    const asked = rng.pick([0, 1] as const);
    const coordName = ['x-ovú', 'y-ovú'][asked];
    /**
     * A point answer: MC shows whole points, the open task asks for one coordinate. Points named in
     * the task (`given`) are never offered as wrong options – they are obviously taken.
     */
    const pointAnswer = (point: Point, wrong: Point[], given: Point[]) => {
      const fallback: Point[] = [
        [point[0] + 1, point[1]],
        [point[0], point[1] - 1],
        [point[0] - 1, point[1] + 1],
        [point[0] + 1, point[1] + 1],
        [point[0] - 1, point[1] - 1],
      ];
      const free = [...wrong, ...fallback].filter((q) => !given.some((g) => g[0] === q[0] && g[1] === q[1]));
      return type === 'mc'
        ? { correct: pt(...point), distractors: free.map((q) => pt(...q)) }
        : { correct: fmtNum(point[asked]), distractors: [-point[asked], point[1 - asked], point[asked] + 1, point[asked] - 1].map((v) => fmtNum(v)) };
    };
    /** A rectangle that crosses at least one axis: x1 < x2, y1 < y2. */
    const rectangle = () =>
      retry(() => {
        const [x1, y1] = [rng.int(-9, 6), rng.int(-9, 6)];
        const [x2, y2] = [x1 + rng.int(3, 14), y1 + rng.int(3, 14)];
        const crosses = (x1 < 0 && x2 > 0) || (y1 < 0 && y2 > 0);
        return x2 <= 9 && y2 <= 9 && crosses && x2 - x1 !== y2 - y1 && x1 !== 0 && y1 !== 0 && x2 !== 0 && y2 !== 0 ? { x1, y1, x2, y2 } : null;
      });

    switch (variant.kind) {
      case 'obdlznik': {
        const { x1, y1, x2, y2 } = rectangle();
        const [w, h] = [x2 - x1, y2 - y1];
        const area = rng.chance(0.6);
        const answer = area ? w * h : 2 * (w + h);
        // Lengths taken without the signs: 4 − 3 instead of 4 − (−3).
        const [w0, h0] = [Math.abs(Math.abs(x2) - Math.abs(x1)), Math.abs(Math.abs(y2) - Math.abs(y1))];
        const show = area ? cm2 : cm;
        return {
          prompt: fill(variant.text, {
            a: pt(x1, y1),
            b: pt(x2, y1),
            c: pt(x2, y2),
            d: pt(x1, y2),
            question: area ? 'Aký obsah má obdĺžnik ABCD?' : 'Aký obvod má obdĺžnik ABCD?',
          }),
          correct: show(answer),
          distractors: [area ? 2 * (w + h) : w * h, area ? w0 * h0 : 2 * (w0 + h0), area ? w * h0 : 2 * (w + h0), w + h, answer + 2, answer + 4].filter((v) => v > 0 && v !== answer).map(show),
          explanation:
            `Strana AB je rovnobežná s osou x (body A a B majú rovnakú y-ovú súradnicu) a meria ${span(x1, x2)} cm. Strana BC je rovnobežná s osou y a meria ${span(y1, y2)} cm. ` +
            (area ? `Obsah: ${w} · ${h} = ${fmtNum(answer)} cm².` : `Obvod: 2 · (${w} + ${h}) = ${fmtNum(answer)} cm.`),
          commonMistake: 'Keď strana pretína os, jej dĺžka je súčet vzdialeností oboch koncov od osi: od zápornej súradnice po nulu a od nuly po kladnú. Pomôže náčrt.',
          difficulty: 2,
          unit: area ? 'cm²' : 'cm',
        };
      }
      case 'vrchol': {
        const { x1, y1, x2, y2 } = rectangle();
        // The three given vertices follow each other around the rectangle; the start and the direction vary.
        const corners: Point[] = [
          [x1, y1],
          [x2, y1],
          [x2, y2],
          [x1, y2],
        ];
        const start = rng.int(0, 3);
        const order = rng.chance(0.5) ? [0, 1, 2, 3] : [0, 3, 2, 1];
        const [a, b, c, d] = order.map((i) => corners[(start + i) % 4]);
        const answer = pointAnswer(
          d,
          [
            [d[1], d[0]],
            [-d[0], d[1]],
            [d[0], -d[1]],
            [-d[0], -d[1]],
          ],
          [a, b, c],
        );
        return {
          prompt: fill(variant.text, {
            a: pt(...a),
            b: pt(...b),
            c: pt(...c),
            question: type === 'mc' ? 'Aké súradnice má vrchol D?' : `Akú ${coordName} súradnicu má vrchol D?`,
          }),
          ...answer,
          explanation:
            `Strany obdĺžnika sú rovnobežné s osami, takže jeho vrcholy majú len dve rôzne x-ové súradnice (${fmtNum(x1)} a ${fmtNum(x2)}) a dve rôzne y-ové (${fmtNum(y1)} a ${fmtNum(y2)}). ` +
            `Vrchol D leží oproti vrcholu B${pt(...b)}, má teda tú druhú x-ovú aj tú druhú y-ovú súradnicu: D${pt(...d)}.`,
          commonMistake: 'Vrchol D je oproti vrcholu B: s vrcholom A má spoločnú jednu súradnicu a s vrcholom C druhú. Náčrt v súradnicovej sústave to ukáže hneď.',
          difficulty: 2,
        };
      }
      case 'trojuholnik': {
        const { x1, x2, y1, x3, y3 } = retry(() => {
          const x1 = rng.int(-9, -1);
          const x2 = rng.int(1, 9);
          const y1 = rng.int(-6, 6);
          const x3 = rng.int(-9, 9);
          const y3 = rng.int(-9, 9);
          const [base, height] = [x2 - x1, Math.abs(y3 - y1)];
          // The height is not simply |y3|, the area is whole, and C is not above an end of AB.
          return base >= 4 && height >= 3 && (base * height) % 2 === 0 && y1 !== 0 && y3 !== 0 && Math.abs(y3) !== height && x3 !== x1 && x3 !== x2 ? { x1, x2, y1, x3, y3 } : null;
        });
        const [base, height] = [x2 - x1, Math.abs(y3 - y1)];
        const area = (base * height) / 2;
        return {
          prompt: fill(variant.text, { a: pt(x1, y1), b: pt(x2, y1), c: pt(x3, y3) }),
          correct: cm2(area),
          // The last three only fill up: for a small triangle the typical mistakes often give the same number.
          distractors: [base * height, (base * Math.abs(y3)) / 2, (Math.abs(Math.abs(x2) - Math.abs(x1)) * height) / 2, base + height, area + base, area + 3, area + 1, area + 2, area + 4]
            .filter((v) => Number.isInteger(v) && v > 0 && v !== area)
            .map(cm2),
          explanation:
            `Body A a B majú rovnakú y-ovú súradnicu, strana AB je teda rovnobežná s osou x a meria ${span(x1, x2)} cm. ` +
            `Výška na stranu AB je vzdialenosť bodu C od priamky AB, teda rozdiel y-ových súradníc: ${y3 > y1 ? span(y1, y3) : span(y3, y1)} cm. ` +
            `Obsah: ${base} · ${height} : 2 = ${fmtNum(area)} cm².`,
          commonMistake: `Výška sa nemeria od osi x, ale od priamky AB, ktorá je vo výške y = ${fmtNum(y1)}. A súčin strany a výšky treba ešte vydeliť dvomi.`,
          difficulty: 3,
          unit: 'cm²',
        };
      }
      case 'stred': {
        const { a, b, s } = retry(() => {
          const a: Point = [rng.int(-9, 9), rng.int(-9, 9)];
          const b: Point = [rng.int(-9, 9), rng.int(-9, 9)];
          const s: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const ok = Number.isInteger(s[0]) && Number.isInteger(s[1]) && a[0] !== b[0] && a[1] !== b[1] && a[0] * b[0] < 0 && s[0] !== s[1] && Math.abs(s[0]) !== Math.abs(s[1]);
          return ok ? { a, b, s } : null;
        });
        if (rng.chance(0.4)) {
          // Backwards: the midpoint and one end are known.
          const answer = pointAnswer(
            b,
            [
              [s[0] - a[0], s[1] - a[1]],
              [Math.round((s[0] + a[0]) / 2), Math.round((s[1] + a[1]) / 2)],
              [2 * s[0] + a[0], 2 * s[1] + a[1]],
              [b[1], b[0]],
            ],
            [a, s],
          );
          return {
            prompt: fill(variant.text, {
              given: `Bod S${pt(...s)} je stred úsečky AB a bod A má súradnice ${pt(...a)}.`,
              question: type === 'mc' ? 'Aké súradnice má bod B?' : `Akú ${coordName} súradnicu má bod B?`,
            }),
            ...answer,
            explanation:
              `Zo stredu S je to do bodu B rovnako ďaleko a rovnakým smerom ako z bodu A do stredu S. V smere osi x: z ${fmtNum(a[0])} do ${fmtNum(s[0])} je to ${fmtNum(s[0] - a[0])}, preto x = ${fmtNum(s[0])} ${s[0] - a[0] < 0 ? '−' : '+'} ${Math.abs(s[0] - a[0])} = ${fmtNum(b[0])}. ` +
              `V smere osi y: z ${fmtNum(a[1])} do ${fmtNum(s[1])} je to ${fmtNum(s[1] - a[1])}, preto y = ${fmtNum(s[1])} ${s[1] - a[1] < 0 ? '−' : '+'} ${Math.abs(s[1] - a[1])} = ${fmtNum(b[1])}. Bod B${pt(...b)}.`,
            commonMistake: 'Stred úsečky nie je jej koniec: súradnice bodu B nie sú priemerom súradníc bodov A a S. Od stredu treba pokračovať o rovnaký kus ďalej.',
            difficulty: 3,
          };
        }
        const answer = pointAnswer(
          s,
          [
            [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2],
            [a[0] + b[0], a[1] + b[1]],
            [s[1], s[0]],
            [-s[0], s[1]],
          ],
          [a, b],
        );
        return {
          prompt: fill(variant.text, {
            given: `Bod S je stred úsečky AB, kde A${pt(...a)} a B${pt(...b)}.`,
            question: type === 'mc' ? 'Aké súradnice má bod S?' : `Akú ${coordName} súradnicu má bod S?`,
          }),
          ...answer,
          explanation:
            `Súradnice stredu úsečky sú priemery súradníc jej koncov. x: (${fmtNum(a[0])} + ${b[0] < 0 ? `(${fmtNum(b[0])})` : fmtNum(b[0])}) : 2 = ${fmtNum(s[0])}; ` +
            `y: (${fmtNum(a[1])} + ${b[1] < 0 ? `(${fmtNum(b[1])})` : fmtNum(b[1])}) : 2 = ${fmtNum(s[1])}. Bod S${pt(...s)}.`,
          commonMistake: 'Súradnice koncov sa sčítajú (aj so znamienkom) a súčet sa delí dvomi. Polovica rozdielu je polovica dĺžky úsečky, nie stred.',
          difficulty: 2,
        };
      }
      default: {
        const { ax, ay, p, q, r, sx, sy } = retry(() => {
          const [p, q, r] = rng.pick(TRIPLES);
          const [sx, sy] = [rng.pick([1, -1]), rng.pick([1, -1])];
          const [ax, ay] = [rng.int(-9, 9), rng.int(-9, 9)];
          const [bx, cy] = [ax + sx * p, ay + sy * q];
          return Math.abs(bx) <= 9 && Math.abs(cy) <= 9 && ax !== 0 && ay !== 0 ? { ax, ay, p, q, r, sx, sy } : null;
        });
        const [bx, cy] = [ax + sx * p, ay + sy * q];
        const perimeter = p + q + r;
        return {
          prompt: fill(variant.text, { a: pt(ax, ay), b: pt(bx, ay), c: pt(ax, cy) }),
          correct: cm(perimeter),
          distractors: [p + q, (p * q) / 2, 2 * (p + q), r, perimeter + 2, perimeter - 2].filter((v) => v > 0 && v !== perimeter).map(cm),
          explanation:
            `Odvesna AB je rovnobežná s osou x a meria ${span(Math.min(ax, bx), Math.max(ax, bx))} cm, odvesna AC je rovnobežná s osou y a meria ${span(Math.min(ay, cy), Math.max(ay, cy))} cm. ` +
            `Prepona BC: √(${p}² + ${q}²) = √${fmtNum(r * r)} = ${r} cm. Obvod: ${p} + ${q} + ${r} = ${perimeter} cm.`,
          commonMistake: `Obvod tvoria všetky tri strany. Dĺžky odvesien sa dajú odčítať zo súradníc, preponu BC treba dopočítať Pytagorovou vetou – nie je to ${p} + ${q}.`,
          difficulty: 3,
          unit: 'cm',
        };
      }
    }
  },
};
