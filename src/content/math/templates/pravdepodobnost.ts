import { fill, joinList } from '../../format';
import { BAG_ITEMS, withCount, type BagItemSet } from '../../forms';
import { gcd } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface BagVariant extends Variant {
  items: keyof typeof BAG_ITEMS;
  /** Verb used in the explanation, matching the prompt: "vytiahne", "si vezme". */
  verb: string;
}

const VARIANTS: BagVariant[] = [
  {
    id: 'vrecko',
    text: 'Mária vložila do vrecka {list}. Bez pozerania z neho vytiahne jednu guličku. Aká je pravdepodobnosť, že vytiahne {target}?',
    items: 'gulicka',
    verb: 'vytiahne',
  },
  {
    id: 'cukriky',
    text: 'Peter má v krabičke {list}. Bez pozerania si z nej vezme jeden cukrík. Aká je pravdepodobnosť, že si vezme {target}?',
    items: 'cukrik',
    verb: 'si vezme',
  },
  {
    id: 'zetony',
    text: 'Lukáš vložil do vrecúška na spoločenskú hru {list}. Náhodne z neho vytiahne jeden žetón. Aká je pravdepodobnosť, že vytiahne {target}?',
    items: 'zeton',
    verb: 'vytiahne',
  },
];

interface Fraction {
  num: number;
  den: number;
}

function reduce(num: number, den: number): Fraction {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

const show = (f: Fraction) => `${f.num}/${f.den}`;

export const pravdepodobnost: MathTemplate = {
  id: 'pravdepodobnost',
  title: 'Pravdepodobnosť – vrecko',
  topic: 'pravdepodobnost',
  params: '2–4 druhy (farby, príchute), 1–12 kusov z každého',
  constraints: 'spolu 6 až 30 kusov; výsledok je zlomok v základnom tvare',
  mistakes: 'pomer k zvyšku namiesto k celku; opačný jav; 1 : počet druhov (všetky druhy rovnako pravdepodobné)',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const set: BagItemSet = BAG_ITEMS[variant.items];
    const kindCount = rng.int(2, 4);
    const kinds = rng.shuffle(Object.keys(set.kinds)).slice(0, kindCount);
    const counts = retry(() => {
      const counts = kinds.map(() => rng.int(1, 12));
      // Keep the bag realistic and the two main distractors meaningful.
      const total = counts.reduce((s, c) => s + c, 0);
      return total >= 6 && total <= 30 ? counts : null;
    });
    const targetIndex = rng.int(0, kindCount - 1);
    const target = counts[targetIndex];
    const total = counts.reduce((s, c) => s + c, 0);
    const answer = reduce(target, total);

    const value = (f: Fraction) => f.num / f.den;
    const candidates: Fraction[] = [];
    if (target < total - target) candidates.push(reduce(target, total - target)); // ratio to the rest
    candidates.push(reduce(total - target, total)); // complement
    candidates.push({ num: 1, den: kindCount }); // every kind equally likely
    for (let delta = 1; delta <= 5; delta++) {
      candidates.push(reduce(target + delta, total), reduce(target, total + delta));
      if (target > delta) candidates.push(reduce(target - delta, total));
    }
    const distractors = candidates
      .filter((f) => Math.abs(value(f) - value(answer)) > 1e-9 && value(f) < 1)
      .map(show);

    const list = joinList(kinds.map((k, i) => withCount(counts[i], set.kinds[k])));
    const targetForms = set.kinds[kinds[targetIndex]];
    const suffix = type === 'open' ? ' Výsledok zapíš ako zlomok v základnom tvare.' : '';
    const unreduced = `${target}/${total}`;

    return {
      prompt: fill(variant.text, { list, target: targetForms.one }) + suffix,
      correct: show(answer),
      distractors,
      explanation:
        `Počet všetkých možností: ${counts.join(' + ')} = ${total}. ` +
        `Priaznivé sú možnosti, keď ${variant.verb} ${targetForms.one}: ${target}. ` +
        `Pravdepodobnosť: ${unreduced}${unreduced === show(answer) ? '' : ` = ${show(answer)}`}.`,
      commonMistake:
        `Pravdepodobnosť je počet priaznivých možností delený počtom všetkých možností, nie počtom ostatných. ` +
        `Zlomok vždy skráť na základný tvar.`,
      difficulty: kindCount === 4 ? 2 : 1,
      answerKind: 'fraction',
    };
  },
};
