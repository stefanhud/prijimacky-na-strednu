import { fill, fmtNum } from '../../format';
import { range, type Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * A number machine with a condition, described in words (the real test draws it as a flow chart,
 * T9 2023–2025): one pass, two passes, and back from the output to the input. The machine's two
 * branches are built from short operations, and every result is computed.
 */
interface MachineVariant extends Variant {
  kind: 'jeden' | 'dvakrat' | 'naspat';
}

const MACHINE = 'Číselný automat spracuje každé vložené celé číslo takto: ak je číslo {condition}, {yes}; ak nie je, {no}.';

const VARIANTS: MachineVariant[] = [
  { id: 'jeden', kind: 'jeden', text: `${MACHINE} Aké číslo vyjde z automatu, ak doň vložíme {x}?` },
  {
    id: 'dvakrat',
    kind: 'dvakrat',
    text: `${MACHINE} Do automatu vložíme {x} a číslo, ktoré z neho vyjde, doň vložíme ešte raz. Aké číslo vyjde po druhom prechode?`,
  },
  { id: 'naspat', kind: 'naspat', text: `${MACHINE} Z automatu vyšlo číslo {y}. Aké číslo sme doň vložili?` },
];

interface Op {
  kind: string;
  /** „vynásobí ho číslom 3 a od výsledku odčíta 5“ */
  text: string;
  f: (x: number) => number;
  /** The same steps in the wrong order. */
  wrong: (x: number) => number;
  inverse: (y: number) => number;
  /** „3 · 8 − 5“ */
  show: (x: number) => string;
  /** „(19 + 5) : 3“ */
  showInverse: (y: number) => string;
}

/** A number inside an expression: negative ones in parentheses after an operator. */
const inner = (x: number) => (x < 0 ? `(${fmtNum(x)})` : fmtNum(x));

function makeOp(rng: Rng, kind: string): Op {
  const a = rng.int(2, 5);
  const c = rng.int(1, 9);
  switch (kind) {
    case 'nasob-odcitaj':
      return {
        kind,
        text: `vynásobí ho číslom ${a} a od výsledku odčíta ${c}`,
        f: (x) => a * x - c,
        wrong: (x) => a * (x - c),
        inverse: (y) => (y + c) / a,
        show: (x) => `${a} · ${inner(x)} − ${c}`,
        showInverse: (y) => `(${fmtNum(y)} + ${c}) : ${a}`,
      };
    case 'pripocitaj-vydel':
      return {
        kind,
        text: `pripočíta k nemu ${c} a súčet vydelí číslom ${a}`,
        f: (x) => (x + c) / a,
        wrong: (x) => x / a + c,
        inverse: (y) => y * a - c,
        show: (x) => `(${fmtNum(x)} + ${c}) : ${a}`,
        showInverse: (y) => `${inner(y)} · ${a} − ${c}`,
      };
    case 'odcitaj-nasob':
      return {
        kind,
        text: `odčíta od neho ${c} a rozdiel vynásobí číslom ${a}`,
        f: (x) => (x - c) * a,
        wrong: (x) => x - c * a,
        inverse: (y) => y / a + c,
        show: (x) => `(${fmtNum(x)} − ${c}) · ${a}`,
        showInverse: (y) => `${inner(y)} : ${a} + ${c}`,
      };
    default:
      return {
        kind,
        text: `vydelí ho dvomi a k výsledku pripočíta ${c}`,
        f: (x) => x / 2 + c,
        wrong: (x) => (x + c) / 2,
        inverse: (y) => (y - c) * 2,
        show: (x) => `${inner(x)} : 2 + ${c}`,
        showInverse: (y) => `(${fmtNum(y)} − ${c}) · 2`,
      };
  }
}

/** Conditions with the inputs to try; „väčšie ako 10“ sometimes gets exactly 10. */
const CONDITIONS: { text: string; test: (x: number) => boolean; sample: (rng: Rng) => number; ops: string[] }[] = [
  { text: 'párne', test: (x) => x % 2 === 0, sample: (rng) => rng.int(2, 40), ops: ['vydel-pripocitaj', 'nasob-odcitaj', 'odcitaj-nasob'] },
  {
    text: 'deliteľné tromi',
    test: (x) => x % 3 === 0,
    sample: (rng) => rng.int(2, 40),
    ops: ['nasob-odcitaj', 'pripocitaj-vydel', 'odcitaj-nasob'],
  },
  {
    text: 'väčšie ako 10',
    test: (x) => x > 10,
    sample: (rng) => (rng.chance(0.25) ? 10 : rng.int(2, 30)),
    ops: ['nasob-odcitaj', 'pripocitaj-vydel', 'odcitaj-nasob'],
  },
  {
    text: 'záporné',
    test: (x) => x < 0,
    sample: (rng) => rng.int(-15, 15),
    ops: ['nasob-odcitaj', 'pripocitaj-vydel', 'odcitaj-nasob'],
  },
];

const isWhole = (x: number) => Number.isInteger(x);
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

export const automat: MathTemplate = {
  id: 'automat',
  title: 'Číselný automat s podmienkou',
  topic: 'vyrazy',
  params:
    'podmienka: párne, deliteľné tromi, väčšie ako 10 (niekedy presne 10), záporné; vetvy: a · x − c, (x + c) : a, (x − c) · a, x : 2 + c (len pre párne), a = 2–5, c = 1–9; vložené číslo 2–40 alebo −15 až 15',
  constraints: 'všetky medzivýsledky sú celé čísla; pri ceste naspäť je vložené číslo jediné celé číslo od −300 do 300, z ktorého vyjde dané číslo',
  mistakes: 'použitá nesprávna vetva (hlavne pri hraničnom čísle 10), operácie v opačnom poradí, pri dvoch prechodoch druhý raz rovnaká vetva, pri ceste naspäť číslo, ktoré nespĺňa podmienku svojej vetvy',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { cond, yes, no, x } = retry(() => {
      const cond = rng.pick(CONDITIONS);
      const [yesKind, noKind] = rng.shuffle(cond.ops).slice(0, 2);
      // x : 2 only works on even numbers, so it belongs to the „párne“ branch.
      if (noKind === 'vydel-pripocitaj') return null;
      const yes = makeOp(rng, yesKind);
      const no = makeOp(rng, noKind);
      const run = (v: number) => (cond.test(v) ? yes : no).f(v);
      const x = cond.sample(rng);
      const first = run(x);
      if (!isWhole(first) || first === x) return null;
      if (variant.kind === 'dvakrat') {
        const second = run(first);
        // Two passes are only interesting when the second one takes the other branch.
        if (!isWhole(second) || cond.test(first) === cond.test(x) || Math.abs(second) > 400) return null;
      }
      if (variant.kind === 'naspat') {
        const inputs = range(-300, 300).filter((v) => run(v) === first);
        if (inputs.length !== 1) return null;
        // The other branch must give a whole number too, so it is a real trap – one that fails its
        // branch's condition (each branch is one-to-one, so x is then the only input, at any size).
        const other = (cond.test(x) ? no : yes).inverse(first);
        if (!isWhole(other) || other === x || cond.test(other) !== cond.test(x)) return null;
      }
      return { cond, yes, no, x };
    });
    const run = (v: number) => (cond.test(v) ? yes : no).f(v);
    const branch = (v: number) => (cond.test(v) ? yes : no);
    const otherBranch = (v: number) => (cond.test(v) ? no : yes);
    const is = (v: number) => `číslo ${fmtNum(v)} ${cond.test(v) ? 'je' : 'nie je'} ${cond.text}`;
    const step = (v: number) => `${is(v)}, preto automat počíta ${branch(v).show(v)} = ${fmtNum(run(v))}.`;
    const machine = { condition: cond.text, yes: yes.text, no: no.text };
    const whole = (xs: number[], answer: number) =>
      [...xs, answer + 1, answer - 1, answer + 2, answer - 2].filter((v) => isWhole(v) && v !== answer).map((v) => fmtNum(v));
    const first = run(x);

    if (variant.kind === 'jeden') {
      return {
        prompt: fill(variant.text, { ...machine, x: fmtNum(x) }),
        correct: fmtNum(first),
        distractors: whole([otherBranch(x).f(x), branch(x).wrong(x), otherBranch(x).wrong(x), first + 1, first - 1], first),
        explanation: capital(step(x)),
        commonMistake:
          cond.text === 'väčšie ako 10' && x === 10
            ? 'Číslo 10 nie je väčšie ako 10 – platí vetva „ak nie je“.'
            : 'Najprv over podmienku a potom urob kroky v poradí, v akom sú napísané.',
        difficulty: 2,
      };
    }
    if (variant.kind === 'dvakrat') {
      const second = run(first);
      return {
        prompt: fill(variant.text, { ...machine, x: fmtNum(x) }),
        correct: fmtNum(second),
        distractors: whole([branch(x).f(first), first, otherBranch(first).f(first), branch(first).wrong(first), second + 2], second),
        explanation: `Prvý prechod: ${step(x)} Druhý prechod: ${step(first)}`,
        commonMistake: 'Pri druhom prechode treba podmienku overiť znova – nové číslo môže ísť inou vetvou.',
        difficulty: 3,
      };
    }
    const other = otherBranch(x);
    const trap = other.inverse(first);
    return {
      prompt: fill(variant.text, { ...machine, y: fmtNum(first) }),
      correct: fmtNum(x),
      distractors: whole([trap, branch(x).wrong(first), first, run(first), x + 1], x),
      explanation: `Vyskúšame obe vetvy. Vetva „ak je“: ${yes.showInverse(first)} = ${fmtNum(yes.inverse(first))}. Vetva „ak nie je“: ${no.showInverse(first)} = ${fmtNum(no.inverse(first))}. ${capital(is(trap))}, takže z ${fmtNum(trap)} by automat použil inú vetvu a ${fmtNum(first)} by nevyšlo. Vložili sme ${fmtNum(x)}: ${step(x)}`,
      commonMistake: 'Pri ceste naspäť over, či nájdené číslo naozaj spĺňa podmienku vetvy, ktorou si počítal.',
      difficulty: 3,
    };
  },
};
