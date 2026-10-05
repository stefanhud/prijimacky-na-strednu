import { fill, fmtNum, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

interface PovrchVariant extends Variant {
  kind: 'kvader' | 'bez-veka' | 'kocka';
  unit: 'cm' | 'm';
  a: number[];
  b: number[];
  c: number[];
}

/** Surface area of a cuboid or a cube: wrapping, an open box, painting, tiling a pool. */
const VARIANTS: PovrchVariant[] = [
  {
    id: 'darcek',
    text: 'Darčeková krabica má tvar kvádra s rozmermi {a}, {b} a {c}. Koľko cm² baliaceho papiera treba na jej obalenie, ak sa papier nikde neprekrýva?',
    kind: 'kvader',
    unit: 'cm',
    a: range(10, 40, 2),
    b: range(8, 30, 2),
    c: range(4, 20, 2),
  },
  {
    id: 'krabica',
    text: 'Krabica tvaru kvádra nemá veko. Jej dno má rozmery {a} a {b}, výška krabice je {c}. Koľko cm² kartónu treba na jej výrobu (bez spojov)?',
    kind: 'bez-veka',
    unit: 'cm',
    a: range(20, 60, 5),
    b: range(15, 40, 5),
    c: range(10, 30, 5),
  },
  {
    id: 'kocka',
    text: 'Drevená kocka má hranu dlhú {a}. Natrieme ju farbou zo všetkých strán. Koľko cm² natrieme?',
    kind: 'kocka',
    unit: 'cm',
    // Not 6: then the volume (216 cm³) equals the surface (216 cm²) and the hint would confuse.
    a: range(4, 30).filter((a) => a !== 6),
    b: [],
    c: [],
  },
  {
    id: 'bazen',
    text: 'Bazén tvaru kvádra je dlhý {a}, široký {b} a hlboký {c}. Koľko m² dlaždíc treba na obloženie dna a stien bazéna?',
    kind: 'bez-veka',
    unit: 'm',
    a: range(8, 25),
    b: range(4, 10),
    c: [1.5, 2, 2.5],
  },
];

export const povrchKvadra: MathTemplate = {
  id: 'povrch-kvadra',
  title: 'Povrch kvádra a kocky',
  topic: 'telesa',
  params:
    'darček: 10–40 × 8–30 × 4–20 cm (párne); krabica bez veka: 20–60 × 15–40 × 10–30 cm (po 5); kocka: hrana 4–30 cm; bazén: 8–25 × 4–10 m, hĺbka 1,5–2,5 m',
  constraints: 'rozmery kvádra sú rôzne a prvý je najväčší; pri krabici a bazéne sa nepočíta jedna (horná) stena',
  mistakes: 'objem namiesto povrchu; zabudnuté násobenie dvomi (len tri steny); pri krabici bez veka celý povrch; pri kocke 4 steny alebo 6 · a namiesto 6 · a²',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const u = (x: number) => fmtUnit(x, variant.unit);
    const sq = `${variant.unit}²`;
    const area = (x: number) => fmtUnit(x, sq);

    if (variant.kind === 'kocka') {
      const a = rng.pick(variant.a);
      return {
        prompt: fill(variant.text, { a: u(a) }),
        correct: area(6 * a * a),
        distractors: [4 * a * a, a * a * a, 6 * a, 12 * a, a * a].filter((x) => x !== 6 * a * a).map((x) => fmtUnit(x, sq)),
        explanation: `Kocka má 6 rovnakých štvorcových stien s obsahom ${a} · ${a} = ${a * a} ${sq}. Povrch: 6 · ${a * a} = ${fmtNum(6 * a * a)} ${sq}.`,
        commonMistake: `${fmtNum(a * a * a)} je objem kocky (a · a · a) v ${variant.unit}³, nie povrch. Povrch tvoria steny, preto sa počíta s obsahmi štvorcov.`,
        difficulty: 1,
        unit: sq,
      };
    }

    const { a, b, c } = retry(() => {
      const a = rng.pick(variant.a);
      const b = rng.pick(variant.b);
      const c = rng.pick(variant.c);
      return a > b && b !== c && a !== c ? { a, b, c } : null;
    });
    const full = 2 * (a * b + a * c + b * c);
    const open = a * b + 2 * (a * c + b * c);
    const correct = variant.kind === 'kvader' ? full : open;
    const shown = (x: number) => area(Math.round(x * 100) / 100);
    const steps =
      variant.kind === 'kvader'
        ? `Kváder má 3 dvojice rovnakých stien: S = 2 · (${fmtNum(a)} · ${fmtNum(b)} + ${fmtNum(a)} · ${fmtNum(c)} + ${fmtNum(b)} · ${fmtNum(c)}) = 2 · (${fmtNum(a * b)} + ${fmtNum(a * c)} + ${fmtNum(b * c)}) = ${fmtNum(full)} ${sq}.`
        : `Bez hornej steny: dno ${fmtNum(a)} · ${fmtNum(b)} = ${fmtNum(a * b)} ${sq}, dve dlhšie steny 2 · ${fmtNum(a)} · ${fmtNum(c)} = ${fmtNum(2 * a * c)} ${sq}, dve kratšie steny 2 · ${fmtNum(b)} · ${fmtNum(c)} = ${fmtNum(2 * b * c)} ${sq}. Spolu ${fmtNum(open)} ${sq}.`;
    return {
      prompt: fill(variant.text, { a: u(a), b: u(b), c: u(c) }),
      correct: shown(correct),
      distractors: [a * b * c, variant.kind === 'kvader' ? full / 2 : full, a * b + a * c + b * c, 2 * (a * c + b * c), correct + a * b].map(shown),
      explanation: steps,
      commonMistake:
        variant.kind === 'kvader'
          ? `Súčin ${fmtNum(a)} · ${fmtNum(b)} · ${fmtNum(c)} = ${fmtNum(a * b * c)} je objem, nie povrch. A každá stena má na kvádri dvojičku – preto 2 · (…).`
          : `Horná stena (veko alebo hladina) sa nepočíta. Celý povrch kvádra (${fmtNum(full)} ${sq}) je o ${fmtNum(a * b)} ${sq} väčší.`,
      difficulty: variant.kind === 'kvader' ? 2 : 3,
      unit: sq,
    };
  },
};
