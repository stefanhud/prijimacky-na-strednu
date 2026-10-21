import { fill, fmtNum, fmtUnit } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * The surface of solids made from cuboids (T9 2025, 2026 – two glued cuboids were the hardest task
 * of the 2026 test): two cuboids glued along a face, a cube glued on a cuboid, a cuboid cut in two,
 * and a box with a lower height.
 */
interface CompositeVariant extends Variant {
  kind: 'dva-kvadre' | 'kocka-na-kvadri' | 'rozrezanie' | 'zmena';
}

const VARIANTS: CompositeVariant[] = [
  {
    id: 'dva-kvadre',
    kind: 'dva-kvadre',
    text: 'Dva rovnaké kvádre s rozmermi {a}, {b} a {c} zlepíme tak, že sa celé prekryjú ich steny s rozmermi {p} a {q}. Aký povrch má vzniknuté teleso?',
  },
  {
    id: 'kocka-na-kvadri',
    kind: 'kocka-na-kvadri',
    text: 'Kváder má podstavu s rozmermi {a} a {b} a výšku {c}. Na jeho hornú stenu prilepíme kocku s hranou {k}. Aký povrch má vzniknuté teleso?',
  },
  {
    id: 'rozrezanie',
    kind: 'rozrezanie',
    text: 'Kváder s rozmermi {a}, {b} a {c} rozrežeme na dve časti rezom rovnobežným so stenou s rozmermi {p} a {q}. O koľko cm² je súčet povrchov oboch častí väčší ako povrch kvádra?',
  },
  {
    id: 'zmena',
    kind: 'zmena',
    text: 'Škatuľa tvaru kvádra má dno s rozmermi {a} a {b} a výšku {c}. Výrobca zníži jej výšku na {c2}, dno nezmení. O koľko cm² menej kartónu bude treba na jej povrch?',
  },
];

const cm = (x: number) => fmtUnit(x, 'cm');
const round = (x: number) => Math.round(x * 1e6) / 1e6;
const surface = (a: number, b: number, c: number) => round(2 * (a * b + b * c + a * c));
const dim = (rng: { int(a: number, b: number): number; chance(p: number): boolean }) => rng.int(2, 10) + (rng.chance(0.2) ? 0.5 : 0);

export const zlozeneTelesa: MathTemplate = {
  id: 'zlozene-telesa',
  title: 'Povrch zložených telies: zlepené kvádre, kocka na kvádri, rozrezaný kváder, nižšia škatuľa',
  topic: 'telesa',
  params: 'rozmery 2–10 cm (niekedy s polovicou, napr. 2,5 cm); kocka s hranou do kratšej strany podstavy; nová výška škatule o 1–6 cm nižšia',
  constraints: 'kocka sa celá zmestí na hornú stenu kvádra; zlepené a rozrezané steny sú celé steny kvádra; výsledky majú najviac 2 desatinné miesta',
  mistakes:
    'povrchy sa len sčítajú; pri zlepení sa odčíta len jedna stena (skryjú sa dve); pri reze sa pripočíta len jedna nová stena; pri zmene výšky sa zmenia len dve bočné steny alebo sa počíta s objemom',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const cm2 = (x: number) => fmtUnit(round(x), 'cm²');
    const show = (x: number) => (type === 'mc' ? cm2(x) : fmtNum(round(x)));

    switch (variant.kind) {
      case 'dva-kvadre': {
        const { a, b, c } = retry(() => {
          const [a, b, c] = [dim(rng), dim(rng), dim(rng)];
          return new Set([a, b, c]).size === 3 ? { a, b, c } : null;
        });
        const faces: [number, number][] = [
          [a, b],
          [b, c],
          [a, c],
        ];
        const [p, q] = rng.pick(faces);
        const other = faces.find(([x, y]) => x * y !== p * q)!;
        const one = surface(a, b, c);
        const answer = round(2 * one - 2 * p * q);
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b), c: cm(c), p: cm(p), q: cm(q) }),
          correct: show(answer),
          distractors: [2 * one, 2 * one - p * q, 2 * one - 2 * other[0] * other[1], one, answer - p * q].map(show),
          explanation: `Povrch jedného kvádra: 2 · (${fmtNum(a)} · ${fmtNum(b)} + ${fmtNum(b)} · ${fmtNum(c)} + ${fmtNum(a)} · ${fmtNum(c)}) = ${fmtNum(one)} cm², dvoch ${fmtNum(2 * one)} cm². Zlepením sa skryjú dve steny ${fmtNum(p)} cm × ${fmtNum(q)} cm – jedna na každom kvádri: 2 · ${fmtNum(round(p * q))} = ${fmtNum(round(2 * p * q))} cm². Povrch telesa: ${fmtNum(2 * one)} − ${fmtNum(round(2 * p * q))} = ${fmtNum(answer)} cm².`,
          commonMistake: 'Zlepené steny sú vnútri telesa a do povrchu nepatria. Skryjú sa dve – jedna na každom kvádri.',
          difficulty: 3,
          unit: 'cm²',
        };
      }
      case 'kocka-na-kvadri': {
        const { a, b, c, k } = retry(() => {
          const [a, b, c] = [dim(rng), dim(rng), dim(rng)];
          const k = rng.int(1, 6);
          return k < Math.min(a, b) && a !== b ? { a, b, c, k } : null;
        });
        const box = surface(a, b, c);
        const cube = 6 * k * k;
        const answer = round(box + cube - 2 * k * k);
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b), c: cm(c), k: cm(k) }),
          correct: show(answer),
          distractors: [box + cube, box + cube - k * k, box + 3 * k * k, box, answer + 2 * k * k + k].map(show),
          explanation: `Povrch kvádra: 2 · (${fmtNum(a)} · ${fmtNum(b)} + ${fmtNum(b)} · ${fmtNum(c)} + ${fmtNum(a)} · ${fmtNum(c)}) = ${fmtNum(box)} cm². Povrch kocky: 6 · ${k} · ${k} = ${cube} cm². Spodná stena kocky a rovnako veľká časť hornej steny kvádra sú zlepené, do povrchu nepatria: ${fmtNum(box)} + ${cube} − 2 · ${k * k} = ${fmtNum(answer)} cm².`,
          commonMistake: 'Kocka zakryje časť hornej steny kvádra a sama tam stratí spodnú stenu – odčítajú sa dva štvorce s hranou kocky.',
          difficulty: 3,
          unit: 'cm²',
        };
      }
      case 'rozrezanie': {
        const { a, b, c } = retry(() => {
          const [a, b, c] = [dim(rng), dim(rng), dim(rng)];
          return new Set([a * b, b * c, a * c]).size === 3 ? { a, b, c } : null;
        });
        const faces: [number, number][] = [
          [a, b],
          [b, c],
          [a, c],
        ];
        const [p, q] = rng.pick(faces);
        const other = faces.find(([x, y]) => x * y !== p * q)!;
        const answer = round(2 * p * q);
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b), c: cm(c), p: cm(p), q: cm(q) }),
          correct: show(answer),
          distractors: [p * q, 2 * other[0] * other[1], surface(a, b, c), 4 * p * q, other[0] * other[1]].map(show),
          explanation: `Rez vytvorí na každej časti jednu novú stenu s rozmermi ${fmtNum(p)} cm × ${fmtNum(q)} cm. Povrch sa zväčší o dve také steny: 2 · ${fmtNum(p)} · ${fmtNum(q)} = ${fmtNum(answer)} cm². Ostatné steny kvádra sa len rozdelia medzi obe časti.`,
          commonMistake: 'Nová stena vznikne na oboch častiach – povrch sa zväčší o dve steny, nie o jednu.',
          difficulty: 2,
          unit: 'cm²',
        };
      }
      default: {
        const { a, b, c, c2 } = retry(() => {
          const [a, b] = [dim(rng), dim(rng)];
          const c = rng.int(4, 15);
          const c2 = c - rng.int(1, 6);
          return a !== b && c2 >= 2 ? { a, b, c, c2 } : null;
        });
        const answer = round(surface(a, b, c) - surface(a, b, c2));
        const sideBefore = round(2 * (a + b) * c);
        const sideAfter = round(2 * (a + b) * c2);
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b), c: cm(c), c2: cm(c2) }),
          correct: show(answer),
          distractors: [(a + b) * (c - c2), a * b * (c - c2), 2 * a * (c - c2), 4 * (a + b) * (c - c2), c - c2].map(show),
          explanation: `Dno a veko sa nezmenia, znížia sa len štyri bočné steny (plášť). Plášť mal 2 · (${fmtNum(a)} + ${fmtNum(b)}) · ${c} = ${fmtNum(sideBefore)} cm², teraz má 2 · (${fmtNum(a)} + ${fmtNum(b)}) · ${c2} = ${fmtNum(sideAfter)} cm². Rozdiel: ${fmtNum(sideBefore)} − ${fmtNum(sideAfter)} = ${fmtNum(answer)} cm².`,
          commonMistake: 'Zníženie výšky sa týka všetkých štyroch bočných stien, nie len dvoch. Dno a veko ostanú rovnaké.',
          difficulty: 3,
          unit: 'cm²',
        };
      }
    }
  },
};
