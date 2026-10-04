import { fill, fmtNum, joinList } from '../../format';
import { DIGIT_COUNT_WORDS, NUMBER_CONDITIONS, ORDINAL_NEUTER } from '../../forms';
import type { Difficulty } from '../../types';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

type Condition = keyof typeof NUMBER_CONDITIONS | 'none';

interface SucinVariant extends Variant {
  kind: 'numbers' | 'cards' | 'code';
}

const VARIANTS: SucinVariant[] = [
  {
    id: 'cisla',
    text: 'Z cifier {digits} tvoríme {lengthNom} čísla, v ktorých sa {repetition}. {question}',
    kind: 'numbers',
  },
  {
    id: 'karticky',
    text: 'Lucia má kartičky s ciframi {digits}, každú cifru na jednej kartičke. Kladie ich vedľa seba a skladá {lengthNom} čísla. {question}',
    kind: 'cards',
  },
  {
    id: 'kod',
    text: 'Zámok na kufri má {codeAdj} číselný kód. Na každom mieste kódu je jedna z cifier {digits}. {repetition} Koľko rôznych kódov prichádza do úvahy?',
    kind: 'code',
  },
];

export interface CountRules {
  digits: number[];
  length: number;
  repeat: boolean;
  leadingZero: boolean;
  condition: Condition;
}

function lastDigitOk(d: number, condition: Condition): boolean {
  switch (condition) {
    case 'none':
      return true;
    case 'parne':
      return d % 2 === 0;
    case 'neparne':
      return d % 2 === 1;
    case 'delitelne5':
      return d % 5 === 0;
  }
}

/** Lists every valid number (as digit arrays). The answer is the length of this list. */
export function enumerate(rules: CountRules): number[][] {
  const out: number[][] = [];
  const build = (prefix: number[]) => {
    if (prefix.length === rules.length) {
      if (lastDigitOk(prefix[prefix.length - 1], rules.condition)) out.push(prefix);
      return;
    }
    for (const d of rules.digits) {
      if (prefix.length === 0 && d === 0 && !rules.leadingZero) continue;
      if (!rules.repeat && prefix.includes(d)) continue;
      build([...prefix, d]);
    }
  };
  build([]);
  return out;
}

/** Step-by-step product-rule explanation; the tests check it gives the same count as enumerate(). */
export function explainCount(rules: CountRules): { text: string; count: number } {
  const { digits, length, repeat, leadingZero, condition } = rules;
  const m = digits.length;
  const firstOptions = (exclude: number[]) =>
    digits.filter((d) => !exclude.includes(d) && (leadingZero || d !== 0)).length;
  const zeroNote = !leadingZero && digits.includes(0) ? ' (nula nemôže byť na začiatku)' : '';
  const place = (i: number) => `${ORDINAL_NEUTER[i]} miesto`;

  if (condition === 'none') {
    const factors = [firstOptions([])];
    for (let i = 1; i < length; i++) factors.push(repeat ? m : m - i);
    const count = factors.reduce((p, f) => p * f, 1);
    const parts = factors.map((f, i) => `${place(i)}: ${f}${i === 0 ? zeroNote : ''}`);
    return { text: `Počet možností – ${parts.join(', ')}. Spolu ${factors.join(' · ')} = ${fmtNum(count)}.`, count };
  }

  const endings = digits.filter((d) => lastDigitOk(d, condition));
  const rule =
    `${NUMBER_CONDITIONS[condition].lastDigitRule} ` +
    (endings.length === 1
      ? `Z daných cifier je to len ${endings[0]}.`
      : `Z daných cifier sú to ${joinList(endings.map(String), 'alebo')}.`);
  const middle = length - 2; // places between the first and the last

  if (repeat) {
    const factors = [firstOptions([]), ...Array<number>(middle).fill(m), endings.length];
    const count = factors.reduce((p, f) => p * f, 1);
    const parts = factors.map((f, i) =>
      i === length - 1 ? `posledné miesto: ${f}` : `${place(i)}: ${f}${i === 0 ? zeroNote : ''}`,
    );
    return { text: `${rule} Počet možností – ${parts.join(', ')}. Spolu ${factors.join(' · ')} = ${fmtNum(count)}.`, count };
  }

  // Without repetition the first place depends on which digit is last, so count case by case.
  const cases = endings.map((e) => {
    const factors = [firstOptions([e])];
    for (let i = 0; i < middle; i++) factors.push(m - 2 - i);
    return { e, factors, count: factors.reduce((p, f) => p * f, 1) };
  });
  const count = cases.reduce((s, c) => s + c.count, 0);
  const lines = cases.map(
    (c) => `posledná cifra ${c.e}: ${c.factors.length > 1 ? `${c.factors.join(' · ')} = ` : ''}${c.count}`,
  );
  const caseText =
    cases.length === 1
      ? `Na poslednom mieste je ${cases[0].e}. Počet možností pre ostatné miesta${zeroNote}: ${cases[0].factors.length > 1 ? `${cases[0].factors.join(' · ')} = ` : ''}${fmtNum(count)}.`
      : `Rozdeľ to podľa poslednej cifry${zeroNote}: ${lines.join('; ')}. Spolu ${cases.map((c) => c.count).join(' + ')} = ${fmtNum(count)}.`;
  return { text: `${rule} ${caseText}`, count };
}

export const sucinovePravidlo: MathTemplate = {
  id: 'sucinove-pravidlo',
  title: 'Súčinové pravidlo',
  topic: 'kombinatorika',
  params: '3–5 rôznych cifier (niekedy aj 0), dvoj- alebo trojciferné čísla, kód s 3 alebo 4 miestami; s opakovaním alebo bez; podmienka párne, nepárne, deliteľné 5',
  constraints: 'výsledok počíta kód vypísaním všetkých možností a vysvetlenie súčinovým pravidlom musí dať rovnaké číslo; výsledok 2–300',
  mistakes: 'ignorovaná podmienka; ignorované pravidlo o opakovaní; nula na prvom mieste',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const rules = retry<CountRules>(() => {
      const m = rng.int(3, 5);
      const pool = rng.chance(0.35) ? range(0, 9) : range(1, 9);
      const digits = rng.shuffle(pool).slice(0, m).sort((x, y) => x - y);
      const isCode = variant.kind === 'code';
      const length = isCode ? rng.int(3, 4) : rng.int(2, 3);
      const repeat = variant.kind === 'cards' ? false : rng.chance(0.5);
      const condition: Condition = isCode ? 'none' : rng.pick(['none', 'parne', 'neparne', 'delitelne5'] as const);
      if (!repeat && length > m) return null;
      if (condition !== 'none') {
        const endings = digits.filter((d) => lastDigitOk(d, condition)).length;
        if (endings === 0 || endings === m) return null; // the condition must matter
      }
      const count = enumerate({ digits, length, repeat, leadingZero: isCode, condition }).length;
      if (count < 2 || count > 300) return null;
      return { digits, length, repeat, leadingZero: isCode, condition };
    });

    const count = enumerate(rules).length;
    const { text: explanation } = explainCount(rules);
    const alt = (patch: Partial<CountRules>) => enumerate({ ...rules, ...patch }).length;
    const hasZero = rules.digits.includes(0) && !rules.leadingZero;

    const candidates: number[] = [];
    if (rules.condition !== 'none') candidates.push(alt({ condition: 'none' }));
    if (hasZero) candidates.push(alt({ leadingZero: true }));
    if (rules.repeat || rules.length <= rules.digits.length) candidates.push(alt({ repeat: !rules.repeat }));
    if (rules.condition !== 'none' && hasZero) candidates.push(alt({ condition: 'none', leadingZero: true }));
    candidates.push(rules.digits.length ** rules.length, count * 2, count + 1, count - 1, count + 2);

    const words = DIGIT_COUNT_WORDS[rules.length];
    const cond = rules.condition === 'none' ? null : NUMBER_CONDITIONS[rules.condition].genPl;
    const question =
      variant.kind === 'cards'
        ? cond
          ? `Koľko z čísel, ktoré takto môže zložiť, je ${cond}?`
          : 'Koľko rôznych čísel môže takto zložiť?'
        : cond
          ? `Koľko z týchto čísel je ${cond}?`
          : 'Koľko takých čísel môžeme vytvoriť?';
    const repetition =
      variant.kind === 'code'
        ? rules.repeat
          ? 'Cifry sa v kóde môžu opakovať.'
          : 'Žiadna cifra sa v kóde neopakuje.'
        : rules.repeat
          ? 'cifry môžu opakovať'
          : 'žiadna cifra neopakuje';

    const mistakeParts = [];
    if (rules.condition !== 'none') mistakeParts.push(`Nezabudni na podmienku – bez nej by vyšlo ${alt({ condition: 'none' })}.`);
    if (hasZero) mistakeParts.push('Číslo nemôže začínať nulou.');
    mistakeParts.push(rules.repeat ? 'Cifry sa smú opakovať, takže na každom mieste môže byť ktorákoľvek z cifier.' : 'Cifra použitá na jednom mieste už nemôže byť na inom mieste.');

    let difficulty: Difficulty = 1;
    if (rules.condition !== 'none' || hasZero) difficulty = 2;
    if (rules.condition !== 'none' && hasZero && !rules.repeat) difficulty = 3;

    return {
      prompt: fill(variant.text, {
        digits: joinList(rules.digits.map(String)),
        lengthNom: words.nomPl,
        codeAdj: words.codeAdj,
        repetition,
        question,
      }),
      correct: fmtNum(count),
      distractors: candidates.filter((c) => c > 0).map((c) => fmtNum(c)),
      explanation,
      commonMistake: mistakeParts.join(' '),
      difficulty,
    };
  },
};
