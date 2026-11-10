import { fill, fmtMoney, fmtNum, fmtUnit } from '../../format';
import { range } from '../rng';
import { retry, type MathTemplate, type Variant } from '../template';

interface Form extends Variant {
  form: 'cena' | 'recept' | 'spotreba' | 'tlac';
}

/**
 * Direct proportion: price by weight, a recipe, fuel use, a printer.
 * All counts in the texts are at least 5, so the nouns after them keep one form ("palaciniek", "strán").
 */
const VARIANTS: Form[] = [
  // „Za … kg zaplatíš“, not „… kg stojí/stoja“: the verb would have to agree with the number.
  { id: 'cena', text: 'Za {a} kg jabĺk zaplatíš {p}. Koľko eur zaplatíš za {b} kg jabĺk?', form: 'cena' },
  {
    id: 'recept',
    text: 'Na {n1} palaciniek treba {m1} mlieka. Koľko mililitrov mlieka treba na {n2} palaciniek?',
    form: 'recept',
  },
  {
    id: 'spotreba',
    text: 'Auto spotrebuje na {d1} jazdy {l1} benzínu. Koľko litrov benzínu spotrebuje na {d2}, ak jazdí rovnako?',
    form: 'spotreba',
  },
  {
    id: 'tlac',
    text: 'Tlačiareň vytlačí {n1} strán za {t1} min. Koľko strán vytlačí za {t2} min, ak tlačí rovnako rýchlo?',
    form: 'tlac',
  },
];

interface Problem {
  vars: Record<string, string>;
  answer: number;
  show: (x: number) => string;
  wrong: number[];
  steps: string;
  difficulty: 1 | 2 | 3;
  unit?: string;
}

export const priamaUmernost: MathTemplate = {
  id: 'priama-umernost',
  title: 'Priama úmernosť',
  topic: 'umernost',
  params:
    'jablká 2–6 kg za 0,90–2,50 € za kg, nové množstvo 3–12 kg; palacinky 8–30 kusov, mlieko po 50 ml; auto 100–300 km, spotreba 5–8 l na 100 km; tlačiareň 10–40 strán za 2–5 min',
  constraints: 'pôvodné a nové množstvo sú rôzne; všetky výsledky vychádzajú presne (ceny na centy, ostatné na celé čísla alebo jedno desatinné miesto)',
  mistakes: 'počítané ako nepriama úmernosť; pripočítaný rozdiel namiesto násobenia; cena za 1 kg namiesto ceny nákupu',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    const p = retry((): Problem | null => {
      switch (variant.form) {
        case 'cena': {
          const unitCents = rng.pick(range(90, 250, 10));
          const a = rng.int(2, 6);
          const b = rng.int(3, 12);
          if (a === b) return null;
          const eur = (c: number) => fmtMoney(c / 100);
          return {
            vars: { a: fmtNum(a), p: eur(a * unitCents), b: fmtNum(b) },
            answer: b * unitCents,
            show: eur,
            wrong: [unitCents, a * unitCents + (b - a) * 100, Math.round((a * a * unitCents) / b), b * a * unitCents],
            steps: `1 kg stojí ${fmtNum((a * unitCents) / 100, 2)} : ${a} = ${eur(unitCents)}. ${b} kg stojí ${b} · ${fmtNum(unitCents / 100, 2)} = ${eur(b * unitCents)}.`,
            difficulty: 1,
            unit: '€',
          };
        }
        case 'recept': {
          const n1 = rng.pick([8, 10, 12, 15, 16, 20]);
          const n2 = rng.pick([5, 6, 10, 12, 20, 24, 25, 30]);
          const m1 = rng.pick(range(200, 600, 50));
          const m2 = (m1 * n2) / n1;
          if (n1 === n2 || !Number.isInteger(m2)) return null;
          const ml = (x: number) => fmtUnit(x, 'ml');
          return {
            vars: { n1: fmtNum(n1), m1: ml(m1), n2: fmtNum(n2) },
            answer: m2,
            show: ml,
            wrong: [(m1 * n1) / n2, m1 + (n2 - n1), m1 * n2, m1 / n1].map((x) => Math.round(x)),
            // Numbers are printed only when they are short decimals: not 250 : 12 = 20,8333… and not 1,666…-krát.
            steps:
              (Number.isInteger((m1 * 100) / n1)
                ? `Na jednu palacinku treba ${m1} : ${n1} = ${fmtNum(m1 / n1)} ml mlieka, na ${n2} palaciniek ${n2} · ${fmtNum(m1 / n1)} = ${fmtNum(m2)} ml.`
                : `Na jednu palacinku treba ${m1} : ${n1} ml mlieka, na ${n2} palaciniek ${n2}-krát viac: ${m1} : ${n1} · ${n2} = ${fmtNum(m2)} ml.`) +
              (n2 > n1 && Number.isInteger((n2 * 100) / n1) ? ` (Alebo: ${n2} : ${n1} = ${fmtNum(n2 / n1)}-krát viac palaciniek, teda aj ${fmtNum(n2 / n1)}-krát viac mlieka.)` : ''),
            difficulty: 2,
            unit: 'ml',
          };
        }
        case 'spotreba': {
          const d1 = rng.pick([100, 200, 300]);
          const per100 = rng.pick(range(10, 16)) / 2; // 5–8 l by 0,5
          const d2 = rng.pick(range(50, 600, 50));
          if (d1 === d2) return null;
          const l1 = (per100 * d1) / 100;
          const l2 = (per100 * d2) / 100;
          if (l2 * 100 !== Math.round(l2 * 100)) return null;
          const l = (x: number) => fmtUnit(x, 'l');
          return {
            vars: { d1: fmtUnit(d1, 'km'), l1: l(l1), d2: fmtUnit(d2, 'km') },
            answer: l2,
            show: (x) => l(Math.round(x * 100) / 100),
            wrong: [(l1 * d1) / d2, l1 + (d2 - d1) / 100, per100, l2 * 10],
            steps: `Na 100 km spotrebuje ${fmtNum(l1)} : ${d1 / 100} = ${fmtNum(per100)} l. Na ${d2} km: ${fmtNum(per100)} · ${fmtNum(d2 / 100)} = ${fmtNum(l2)} l.`,
            difficulty: 2,
            unit: 'l',
          };
        }
        default: {
          const t1 = rng.int(2, 5);
          const perMin = rng.int(5, 12);
          const t2 = rng.int(3, 15);
          if (t1 === t2) return null;
          return {
            vars: { n1: fmtNum(perMin * t1), t1: fmtNum(t1), t2: fmtNum(t2) },
            answer: perMin * t2,
            show: (x) => fmtNum(x),
            wrong: [Math.round((perMin * t1 * t1) / t2), perMin * t1 + (t2 - t1), perMin, perMin * t1 * t2],
            steps: `Za 1 minútu vytlačí ${perMin * t1} : ${t1} = ${perMin} strán, za ${t2} min ${perMin} · ${t2} = ${perMin * t2} strán.`,
            difficulty: 1,
          };
        }
      }
    });
    return {
      prompt: fill(variant.text, p.vars),
      correct: p.show(p.answer),
      // Typical mistakes first; neighbours of the answer when several mistakes give the same number.
      distractors: [...p.wrong, p.answer * 2, p.answer + (p.unit === '€' ? 50 : 1)].filter((x) => x > 0).map(p.show),
      explanation: p.steps,
      commonMistake:
        'Pri priamej úmernosti sa obe veličiny zväčšujú (alebo zmenšujú) rovnako veľa krát: dvakrát viac kilogramov – dvakrát vyššia cena. Pri nepriamej úmernosti je to naopak.',
      difficulty: p.difficulty,
      unit: p.unit,
    };
  },
};
