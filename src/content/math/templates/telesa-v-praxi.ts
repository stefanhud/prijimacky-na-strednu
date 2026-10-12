import { fill, fmtNum, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Solids in two steps (T9 2023–2026): how many cubes fit in a box, the surface of cubes glued
 * in a row, the surface gained by cutting a cube, and the water level after sinking a stone.
 */
interface SolidVariant extends Variant {
  kind: 'krabica' | 'rad' | 'rozrezanie' | 'kamen-objem' | 'kamen-hladina';
}

const VARIANTS: SolidVariant[] = [
  {
    id: 'krabica',
    kind: 'krabica',
    text: 'Do krabice tvaru kvádra s vnútornými rozmermi {a}, {b} a {c} ukladáme drevené kocky s hranou {k}. Najviac koľko kociek sa do krabice zmestí?',
  },
  {
    id: 'rad',
    kind: 'rad',
    text: 'Z {n} rovnakých kociek s hranou {a} zlepíme kváder tak, že ich položíme do radu jednu za druhou. Aký povrch má tento kváder?',
  },
  {
    id: 'rozrezanie',
    kind: 'rozrezanie',
    text: 'Kocku s hranou {a} rozrežeme na rovnaké kocky s hranou {b}. O koľko cm² je súčet povrchov všetkých malých kociek väčší ako povrch pôvodnej kocky?',
  },
  {
    id: 'kamen-objem',
    kind: 'kamen-objem',
    text: 'Akvárium tvaru kvádra má dno s rozmermi {a} a {b}. Keď doň ponoríme kameň, hladina vody stúpne o {h} a voda nevytečie. Aký objem má kameň v cm³?',
  },
  {
    id: 'kamen-hladina',
    kind: 'kamen-hladina',
    text: 'Akvárium tvaru kvádra má dno s rozmermi {a} a {b}. O koľko centimetrov stúpne hladina vody, ak doň ponoríme kameň s objemom {v}? Voda z akvária nevytečie.',
  },
];

const cm = (x: number) => fmtUnit(x, 'cm');
const cm2 = (x: number) => fmtUnit(x, 'cm²');
const cm3 = (x: number) => fmtUnit(x, 'cm³');

export const telesaVPraxi: MathTemplate = {
  id: 'telesa-v-praxi',
  title: 'Telesá v praxi: kocky v krabici, zlepené a rozrezané kocky, hladina vody',
  topic: 'telesa',
  params:
    'krabica: rozmery 12–60 cm, kocky s hranou 3–8 cm; rad: 3–8 kociek s hranou 2–6 cm; rozrezanie: hrana 4–12 cm na kocky s hranou 1–4 cm; akvárium: dno 20–60 cm × 15–40 cm (po 5), hladina stúpne o 0,5–4 cm',
  constraints:
    'krabica: aspoň jeden rozmer nie je násobkom hrany kocky a delenie objemov dá iný výsledok; rozrezanie: hrana veľkej kocky je násobkom hrany malej; akvárium: objem a výška vychádzajú na najviac 1 desatinné miesto',
  mistakes:
    'krabica: objem krabice vydelený objemom kocky, zaokrúhlenie nahor; rad: súčet povrchov všetkých kociek, za každý spoj odčítaná len jedna stena; rozrezanie: celkový povrch malých kociek namiesto rozdielu; akvárium: objem celej vody, delenie len jedným rozmerom dna',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'krabica': {
        const { dims, k } = retry(() => {
          const k = rng.int(3, 8);
          const dims = [rng.int(12, 60), rng.int(12, 60), rng.int(12, 40)];
          const fits = dims.map((d) => Math.floor(d / k));
          const byVolume = Math.floor((dims[0] * dims[1] * dims[2]) / k ** 3);
          const count = fits[0] * fits[1] * fits[2];
          return dims.some((d) => d % k !== 0) && byVolume !== count && count <= 2000 && fits.every((f) => f >= 2) ? { dims, k } : null;
        });
        const fits = dims.map((d) => Math.floor(d / k));
        const count = fits[0] * fits[1] * fits[2];
        const volume = dims[0] * dims[1] * dims[2];
        return {
          prompt: fill(variant.text, { a: cm(dims[0]), b: cm(dims[1]), c: cm(dims[2]), k: cm(k) }),
          correct: fmtNum(count),
          distractors: [
            Math.floor(volume / k ** 3),
            Math.round(volume / k ** 3),
            dims.map((d) => Math.ceil(d / k)).reduce((p, x) => p * x, 1),
            count + fits[0] * fits[1],
            count - fits[0] * fits[1],
            count + fits[1] * fits[2],
            2 * count,
          ]
            .filter((x) => x !== count)
            .map((x) => fmtNum(x)),
          explanation: `Pozdĺž každej hrany krabice sa zmestí len celý počet kociek: ${dims.map((d, i) => `${d} : ${k} ${(d * 100) % k === 0 ? '=' : '≐'} ${fmtNum(Math.round((d / k) * 100) / 100)}, teda ${fits[i]}`).join('; ')}. Spolu ${fits.join(' · ')} = ${fmtNum(count)} kociek.`,
          commonMistake: `Objem krabice vydelený objemom kocky (${fmtNum(volume)} : ${k ** 3}) nestačí – kocky sa nedajú rozrezať, takže zvyšné miesto pri stenách zostane prázdne.`,
          difficulty: 3,
        };
      }
      case 'rad': {
        const n = rng.int(3, 8);
        const a = rng.int(2, 6);
        const face = a * a;
        const answer = (4 * n + 2) * face;
        return {
          prompt: fill(variant.text, { n, a: cm(a) }),
          correct: cm2(answer),
          distractors: [6 * n * face, (6 * n - (n - 1)) * face, (4 * n + 2) * a, answer + 2 * face].filter((x) => x !== answer).map(cm2),
          explanation: `Kváder má rozmery ${a} cm, ${a} cm a ${n * a} cm. Jeho povrch je 2 · (${a} · ${a} + ${a} · ${n * a} + ${a} · ${n * a}) = ${fmtNum(answer)} cm². Inak: všetky kocky (${n}) majú spolu ${n} · 6 · ${face} = ${fmtNum(6 * n * face)} cm², pri každom z ${n - 1} spojov sa skryjú 2 steny: ${fmtNum(6 * n * face)} − ${n - 1} · 2 · ${face} = ${fmtNum(answer)} cm².`,
          commonMistake: 'Pri každom spoji sa skryjú dve steny – jedna na každej z dvoch kociek.',
          difficulty: 3,
        };
      }
      case 'rozrezanie': {
        const { a, b } = retry(() => {
          const b = rng.int(1, 4);
          const a = b * rng.int(2, 4);
          return a >= 4 && a <= 12 ? { a, b } : null;
        });
        const pieces = (a / b) ** 3;
        const big = 6 * a * a;
        const small = pieces * 6 * b * b;
        const answer = small - big;
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b) }),
          correct: fmtNum(answer),
          distractors: [small, big, small - 6 * b * b, answer / 2, answer + 6 * b * b].filter((x) => x > 0 && x !== answer).map((x) => fmtNum(x)),
          explanation: `Pozdĺž každej hrany budú ${a} : ${b} = ${a / b} malé kocky, spolu ${a / b} · ${a / b} · ${a / b} = ${pieces}. Povrch jednej malej kocky je 6 · ${b} · ${b} = ${6 * b * b} cm², všetkých ${pieces} · ${6 * b * b} = ${fmtNum(small)} cm². Povrch pôvodnej kocky je 6 · ${a} · ${a} = ${fmtNum(big)} cm². Rozdiel: ${fmtNum(small)} − ${fmtNum(big)} = ${fmtNum(answer)} cm².`,
          commonMistake: 'Pýtame sa, o koľko sa povrch zväčšil – treba odčítať povrch pôvodnej kocky.',
          difficulty: 3,
          unit: 'cm²',
        };
      }
      default: {
        const { a, b, h } = retry(() => {
          const a = rng.pick(range(20, 60, 5));
          const b = rng.pick(range(15, 40, 5));
          const h = rng.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
          return a > b ? { a, b, h } : null;
        });
        const v = a * b * h;
        const base = a * b;
        if (variant.kind === 'kamen-objem') {
          return {
            prompt: fill(variant.text, { a: cm(a), b: cm(b), h: cm(h) }),
            correct: fmtNum(v),
            distractors: [base, a * h + b * h, v / 1000, 2 * v, (a + b) * h].filter((x) => x !== v).map((x) => fmtNum(x)),
            explanation: `Kameň vytlačí toľko vody, aký má objem. Voda nad pôvodnou hladinou tvorí kváder ${a} cm × ${b} cm × ${fmtNum(h)} cm: ${a} · ${b} · ${fmtNum(h)} = ${fmtNum(v)} cm³.`,
            commonMistake: 'Objem kameňa sa rovná objemu vody, o ktorý hladina stúpla: obsah dna krát zmena výšky.',
            difficulty: 2,
            unit: 'cm³',
          };
        }
        return {
          prompt: fill(variant.text, { a: cm(a), b: cm(b), v: cm3(v) }),
          correct: fmtNum(h),
          distractors: [v / a, v / b, h * 10, v / 1000, h + 1].filter((x) => x !== h && x < 1000).map((x) => fmtNum(Math.round(x * 100) / 100)),
          explanation: `Voda, ktorú kameň vytlačí, má objem ${fmtNum(v)} cm³ a tvorí kváder s dnom ${a} cm × ${b} cm = ${fmtNum(base)} cm². Jeho výška: ${fmtNum(v)} : ${fmtNum(base)} = ${fmtNum(h)} cm.`,
          commonMistake: 'Objem treba vydeliť obsahom celého dna (a · b), nie len jednou jeho stranou.',
          difficulty: 3,
          unit: 'cm',
        };
      }
    }
  },
};
