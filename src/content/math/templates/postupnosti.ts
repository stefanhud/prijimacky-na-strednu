import { fill, fmtNum, isInt } from '../../format';
import { BEAD_COLOURS } from '../../forms';
import type { TextTable } from '../../types';
import { type Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Patterns (T9 2025 asks one with steps): a figure that grows by the same number each step, read
 * from a table – the count far ahead and back from a count; a staircase (1 + 2 + … + n); and
 * beads repeating in a fixed order.
 */
interface PatternVariant extends Variant {
  kind: 'dopredu' | 'spat' | 'schody' | 'koralka' | 'koralky-pocet';
}

const VARIANTS: PatternVariant[] = [
  { id: 'dopredu', kind: 'dopredu', text: '{intro} Prvé tri kroky sú v tabuľke. {question}' },
  { id: 'spat', kind: 'spat', text: '{intro} Prvé tri kroky sú v tabuľke. {question}' },
  {
    id: 'schody',
    kind: 'schody',
    text: 'Zo štvorcových kartičiek staviame schody. Tabuľka ukazuje, koľko kartičiek treba na schody s 1 až 4 schodíkmi. Koľko kartičiek treba na schody s {n} schodíkmi?',
  },
  {
    id: 'koralka',
    kind: 'koralka',
    text: 'Ema navlieka na niť korálky stále v rovnakom poradí: {pattern}, potom znova {first} a tak ďalej. Akej farby bude {n}. korálka?',
    types: ['mc'],
  },
  {
    id: 'koralky-pocet',
    kind: 'koralky-pocet',
    text: 'Ema navlieka na niť korálky stále v rovnakom poradí: {pattern}, potom znova {first} a tak ďalej. Koľko {colour} korálok bude medzi prvými {n} korálkami?',
  },
];

/** A figure that grows by d each step: first count a, labels for the table, and both questions. */
interface Linear {
  a: number;
  d: number;
  intro: string;
  columns: string;
  counts: string;
  forward: string;
  back: { kind: 'najviac' | 'najmenej' | 'presne'; text: string };
}

function linear(rng: Rng): Linear {
  return rng.pick<Linear>([
    {
      a: 4,
      d: 3,
      intro: 'Zo zápaliek skladáme rad štvorčekov tak, že susedné štvorčeky majú jednu stranu spoločnú.',
      columns: 'Počet štvorčekov',
      counts: 'Počet zápaliek',
      forward: 'Koľko zápaliek treba na rad s {n} štvorčekmi?',
      back: { kind: 'najviac', text: 'Najviac koľko štvorčekov môže mať takýto rad, ak máme {x} zápaliek?' },
    },
    {
      a: 3,
      d: 2,
      intro: 'Zo zápaliek skladáme rad trojuholníkov tak, že susedné trojuholníky majú jednu stranu spoločnú.',
      columns: 'Počet trojuholníkov',
      counts: 'Počet zápaliek',
      forward: 'Koľko zápaliek treba na rad s {n} trojuholníkmi?',
      back: { kind: 'najviac', text: 'Najviac koľko trojuholníkov môže mať takýto rad, ak máme {x} zápaliek?' },
    },
    {
      a: 4,
      d: 2,
      intro: 'V jedálni zrážame štvorcové stoly do jedného dlhého radu. Pri každej voľnej strane stola môže sedieť jeden človek.',
      columns: 'Počet stolov',
      counts: 'Počet miest',
      forward: 'Koľko ľudí si môže sadnúť k radu z {n} stolov?',
      back: { kind: 'najmenej', text: 'Najmenej koľko stolov treba zraziť do radu, aby si mohlo sadnúť {x} ľudí?' },
    },
    {
      a: rng.int(2, 7),
      d: rng.int(2, 6),
      intro: 'Obrazce z bodiek rastú stále podľa rovnakého pravidla.',
      columns: 'Obrazec',
      counts: 'Počet bodiek',
      forward: 'Koľko bodiek bude mať {n}. obrazec?',
      back: { kind: 'presne', text: 'Ktorý obrazec bude mať presne {x} bodiek?' },
    },
  ]);
}

const table = (columns: string, counts: string, values: number[], ordinal: boolean): TextTable => ({
  header: [columns, ...values.map((_, i) => (ordinal ? `${i + 1}.` : String(i + 1)))],
  rows: [[counts, ...values.map((v) => String(v))]],
});

export const postupnosti: MathTemplate = {
  id: 'postupnosti',
  title: 'Postupnosti a opakujúce sa vzory',
  topic: 'logicke-ulohy',
  params:
    'rad štvorčekov alebo trojuholníkov zo zápaliek, stoly v rade, obrazce z bodiek (prvý 2–7, prírastok 2–6), 10.–60. obrazec; schody s 8–20 schodíkmi; korálky so vzorom zo 3–5 korálok a 2–3 farieb, 20.–100. korálka',
  constraints:
    'tabuľka ukazuje prvé tri obrazce (schody štyri); pri „najmenej“ nevychádza počet presne, takže treba zaokrúhliť nahor, pri „najviac“ zvyšné zápalky nestačia na ďalší obrazec; pri „presne“ obrazec existuje',
  mistakes:
    'počet pre n-tý obrazec ako n · (prvý obrazec) alebo prvý + n · prírastok; pri spätnej otázke zabudnutý prvý obrazec alebo zlé zaokrúhlenie; schody ako n · n alebo predĺženie posledného prírastku; korálky: posun o jednu, zvyšok po delení prečítaný od konca',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'dopredu': {
        const p = linear(rng);
        const n = rng.int(10, 60);
        const v = p.a + (n - 1) * p.d;
        return {
          prompt: fill(variant.text, { intro: p.intro, question: fill(p.forward, { n }) }),
          correct: fmtNum(v),
          distractors: [p.a * n, p.a + n * p.d, p.d * n, v + p.d, v - p.d, v + 2 * p.d, v - 2 * p.d].filter((x) => x > 0 && x !== v).map((x) => fmtNum(x)),
          explanation: `Z tabuľky: na začiatku je ${p.a} a pri každom ďalšom kroku pribudne ${p.d}. Pre ${n}: ${p.a} + (${n} − 1) · ${p.d} = ${fmtNum(v)}.`,
          commonMistake: `Prvý obrazec má ${p.a}, ale každý ďalší pridá len ${p.d}. Preto to nie je ${n} · ${p.a} – a prírastok sa pripočíta (${n} − 1)-krát, nie ${n}-krát.`,
          difficulty: 2,
          table: table(p.columns, p.counts, [p.a, p.a + p.d, p.a + 2 * p.d], p.columns === 'Obrazec'),
        };
      }
      case 'spat': {
        const p = linear(rng);
        const { x, answer } = retry(() => {
          if (p.back.kind === 'presne') {
            const n = rng.int(10, 50);
            return { x: p.a + (n - 1) * p.d, answer: n };
          }
          // A long table seats at most about 60 people; matches can be more.
          const x = p.back.kind === 'najmenej' ? rng.int(15, 60) : rng.int(25, 150);
          const steps = (x - p.a) / p.d;
          if (Number.isInteger(steps)) return null;
          return { x, answer: (p.back.kind === 'najviac' ? Math.floor(steps) : Math.ceil(steps)) + 1 };
        });
        const steps = (x - p.a) / p.d;
        const rounded = p.back.kind === 'najviac' ? Math.floor(steps) : Math.ceil(steps);
        const exact = Number.isInteger(steps);
        return {
          prompt: fill(variant.text, { intro: p.intro, question: fill(p.back.text, { x }) }),
          correct: String(answer),
          // The last three only fill up: with a small answer the typical mistakes often give the same number.
          distractors: [rounded, Math.round(x / p.a), Math.floor(x / p.d), answer + 1, answer - 1, exact ? answer + 2 : p.back.kind === 'najviac' ? Math.ceil(steps) + 1 : Math.floor(steps) + 1, answer + 2, answer - 2, answer + 3]
            .filter((v) => v > 0 && v !== answer)
            .map(String),
          explanation:
            `Na začiatku je ${p.a} a pri každom ďalšom kroku pribudne ${p.d}, teda v n-tom kroku je ${p.a} + (n − 1) · ${p.d}. ` +
            `Z čísla ${x}: (${x} − ${p.a}) : ${p.d} ${isInt(steps * 100) ? '=' : '≐'} ${fmtNum(Math.round(steps * 100) / 100)}` +
            (exact
              ? `, teda n − 1 = ${steps} a n = ${answer}.`
              : p.back.kind === 'najviac'
                ? `. Celých krokov je najviac ${rounded}, teda n = ${rounded} + 1 = ${answer} (na ďalší by už nestačilo).`
                : `. Krokov musí byť aspoň ${rounded}, teda n = ${rounded} + 1 = ${answer} (s menej by miesta nestačili).`),
          commonMistake: 'Prvý obrazec má viac ako ostatné prírastky – najprv od počtu odčítaj prvý obrazec, vydeľ prírastkom a nakoniec pripočítaj 1.',
          difficulty: 3,
          table: table(p.columns, p.counts, [p.a, p.a + p.d, p.a + 2 * p.d], p.columns === 'Obrazec'),
        };
      }
      case 'schody': {
        const n = rng.int(8, 20);
        const v = (n * (n + 1)) / 2;
        return {
          prompt: fill(variant.text, { n }),
          correct: fmtNum(v),
          distractors: [n * n, n * (n + 1), 10 + (n - 4) * 4, (n * (n - 1)) / 2, v + n].filter((x) => x !== v).map((x) => fmtNum(x)),
          explanation: `Schody s ${n} schodíkmi majú v stĺpcoch 1, 2, 3, …, ${n} kartičiek. Spolu 1 + 2 + … + ${n} = ${n} · ${n + 1} : 2 = ${fmtNum(v)} (dvojice 1 + ${n}, 2 + ${n - 1}, … majú vždy súčet ${n + 1}).`,
          commonMistake: 'Prírastok tu nie je stále rovnaký: pribúda 2, 3, 4, … kartičiek. Spočítaj 1 + 2 + … + n.',
          difficulty: 3,
          table: table('Počet schodíkov', 'Počet kartičiek', [1, 3, 6, 10], false),
        };
      }
      default: {
        const { pattern, colours } = retry(() => {
          const colours = rng.shuffle(BEAD_COLOURS).slice(0, rng.int(2, 3));
          const length = rng.int(3, 5);
          const pattern = Array.from({ length }, (_, i) => (i < colours.length ? colours[i] : rng.pick(colours)));
          const shuffled = [pattern[0], ...rng.shuffle(pattern.slice(1))];
          // The pattern ends with another colour than it starts, and no colour fills more than two places.
          const ok =
            new Set(shuffled.map((c) => c.nom)).size === colours.length &&
            shuffled[shuffled.length - 1] !== shuffled[0] &&
            colours.every((c) => shuffled.filter((x) => x === c).length <= 2);
          return ok ? { pattern: shuffled, colours } : null;
        });
        const n = rng.int(20, 100);
        const L = pattern.length;
        const at = (k: number) => pattern[(((k - 1) % L) + L) % L];
        const r = n % L;
        const vars = { pattern: pattern.map((c) => c.nom).join(', '), first: pattern[0].nom, n };
        const steps = `Vzor má dĺžku ${L} a stále sa opakuje. ${n} = ${Math.floor(n / L)} · ${L} + ${r}`;
        if (variant.kind === 'koralka') {
          const answer = at(n).nom;
          const others = BEAD_COLOURS.map((c) => c.nom).filter((c) => c !== answer);
          return {
            prompt: fill(variant.text, vars),
            correct: answer,
            distractors: [at(n + 1).nom, at(n - 1).nom, ...rng.shuffle(others)].filter((c) => c !== answer),
            explanation: `${steps}, teda ${n}. korálka je ${r === 0 ? `posledná vo vzore` : `${r}. vo vzore`}: ${answer}.`,
            commonMistake: `Zvyšok po delení ${n} : ${L} hovorí, koľkatá je korálka vo vzore. Zvyšok 0 znamená poslednú korálku vzoru, nie prvú.`,
            difficulty: 2,
            item: vars.pattern,
          };
        }
        const colour = rng.pick(colours);
        const inPattern = pattern.filter((c) => c === colour).length;
        const inRest = pattern.slice(0, r).filter((c) => c === colour).length;
        const answer = Math.floor(n / L) * inPattern + inRest;
        return {
          prompt: fill(variant.text, { ...vars, colour: colour.genPl }),
          correct: String(answer),
          distractors: [Math.floor(n / L) * inPattern, Math.ceil(n / L) * inPattern, Math.round((n * inPattern) / L), answer + inPattern, answer + 1, answer - 1, answer + 2]
            .filter((v) => v >= 0 && v !== answer)
            .map(String),
          explanation: `${steps}: vzor sa zopakuje ${Math.floor(n / L)}-krát celý a potom ${r === 0 ? 'už nič' : `ešte ${r} ${r === 1 ? 'korálka' : 'korálky'} zo začiatku vzoru`}. Počet ${colour.genPl} korálok v jednom vzore: ${inPattern}${r ? `, v zvyšku: ${inRest}` : ''}. Spolu ${Math.floor(n / L)} · ${inPattern}${r ? ` + ${inRest}` : ''} = ${answer}.`,
          commonMistake: 'Nezabudni na korálky, ktoré zostanú na konci po posledných celých vzoroch.',
          difficulty: 3,
          item: vars.pattern,
        };
      }
    }
  },
};
