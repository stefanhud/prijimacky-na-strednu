import { fill, fmtNum } from '../../format';
import { NOUNS, withCount } from '../../forms';
import { range } from '../rng';
import { variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Counting with a condition, in context (T9 2023–2026): books in a row with two fixed or adjacent,
 * a flag of three stripes, a lunch with an optional dessert, and a round-robin tournament.
 * Each answer is also counted by listing every arrangement in the tests.
 */
interface CountVariant extends Variant {
  kind: 'kraje' | 'vedla' | 'vlajka' | 'obed' | 'turnaj';
}

const VARIANTS: CountVariant[] = [
  {
    id: 'polica-kraje',
    kind: 'kraje',
    text: 'Tamara chce na poličku postaviť vedľa seba {n} rôznych kníh. Dve z nich sú atlasy a majú stáť na oboch krajoch radu. Koľkými spôsobmi môže knihy zoradiť?',
  },
  {
    id: 'polica-vedla',
    kind: 'vedla',
    text: 'Tamara chce na poličku postaviť vedľa seba {n} rôznych kníh. Dve z nich sú diely jednej encyklopédie a majú stáť hneď vedľa seba, v ľubovoľnom poradí. Koľkými spôsobmi môže knihy zoradiť?',
  },
  {
    id: 'vlajka',
    kind: 'vlajka',
    text: 'Trieda navrhuje vlajku s tromi vodorovnými pruhmi. Každý pruh bude mať jednu z {k} farieb. Koľko rôznych vlajok môže navrhnúť, ak {condition}?',
  },
  {
    id: 'obed',
    kind: 'obed',
    text: 'V jedálni si žiak skladá obed z polievky, hlavného jedla a dezertu. Na výber sú {a} polievky, {b} hlavné jedlá a {c} dezerty. Polievku a hlavné jedlo si dá vždy, dezert si dať nemusí. Koľko rôznych obedov si môže zostaviť?',
  },
  {
    id: 'turnaj',
    kind: 'turnaj',
    text: 'Na turnaji vo volejbale hrá {n} družstiev. Každé družstvo odohrá s každým iným družstvom práve jeden zápas. Koľko zápasov sa na turnaji odohrá?',
  },
];

const ways = (n: number) => withCount(n, NOUNS.moznost);

/** Stripe rules: the words after „ak“, the count and how it is explained. */
const FLAG_RULES = [
  {
    condition: 'susedné pruhy nesmú mať rovnakú farbu',
    count: (k: number) => k * (k - 1) * (k - 1),
    steps: (k: number) => `horný pruh má ${ways(k)}, stredný ${ways(k - 1)} (iná farba ako horný), dolný ${ways(k - 1)} (iná ako stredný, ale môže byť rovnaká ako horný)`,
    factors: (k: number) => [k, k - 1, k - 1],
  },
  {
    condition: 'každý pruh musí mať inú farbu',
    count: (k: number) => k * (k - 1) * (k - 2),
    steps: (k: number) => `horný pruh má ${ways(k)}, stredný ${ways(k - 1)}, dolný ${ways(k - 2)}`,
    factors: (k: number) => [k, k - 1, k - 2],
  },
  {
    condition: 'farby sa môžu opakovať',
    count: (k: number) => k ** 3,
    steps: (k: number) => `každý z troch pruhov má ${ways(k)}`,
    factors: (k: number) => [k, k, k],
  },
];

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
/** "4 · 3 · 2 · 1" */
const product = (n: number) => range(1, n).reverse().join(' · ');
const distinct = (answer: number, xs: number[]) => xs.filter((x) => Number.isInteger(x) && x > 0 && x !== answer).map((x) => fmtNum(x));

export const kombinatorikaPodmienky: MathTemplate = {
  id: 'kombinatorika-podmienky',
  title: 'Kombinatorika s podmienkou: poradie kníh, vlajky, obed, turnaj',
  topic: 'kombinatorika',
  params: 'knihy: 5–7 rôznych kníh; vlajka: 4–6 farieb, 3 pruhy; obed: 2–4 polievky, hlavné jedlá a dezerty; turnaj: 5–12 družstiev',
  constraints: 'výsledok počíta kód a testy ho overia vypísaním všetkých možností',
  mistakes:
    'knihy: podmienka ignorovaná (n!), zabudnuté výmeny dvoch kníh medzi sebou; vlajka: iná podmienka (opakovanie, všetky rôzne); obed: dezert povinný, sčítanie namiesto násobenia; turnaj: každý zápas započítaný dvakrát, n · n',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'kraje': {
        const n = rng.int(5, 7);
        const answer = 2 * factorial(n - 2);
        return {
          prompt: fill(variant.text, { n }),
          correct: fmtNum(answer),
          distractors: distinct(answer, [factorial(n), factorial(n - 2), 2 * factorial(n - 1), factorial(n) - answer, answer + 2]),
          explanation: `Atlasy môžu stáť na krajoch dvoma spôsobmi (prvý vľavo a druhý vpravo, alebo naopak). Ostatné knihy (${n - 2}) medzi nimi zoradíme ${product(n - 2)} = ${factorial(n - 2)} spôsobmi. Spolu 2 · ${factorial(n - 2)} = ${fmtNum(answer)}.`,
          commonMistake: 'Atlasy si môžu krajné miesta aj vymeniť – preto sa počet poradí ostatných kníh násobí dvomi.',
          difficulty: 3,
        };
      }
      case 'vedla': {
        const n = rng.int(5, 7);
        const answer = 2 * factorial(n - 1);
        return {
          prompt: fill(variant.text, { n }),
          correct: fmtNum(answer),
          distractors: distinct(answer, [factorial(n - 1), factorial(n), 2 * factorial(n - 2), (n - 1) * 2, answer / 2 + factorial(n - 2)]),
          explanation: `Oba diely si predstavíme ako jednu hrubú knihu. Potom zoraďujeme o jednu knihu menej: ${product(n - 1)} = ${fmtNum(factorial(n - 1))} spôsobmi. Diely môžu stáť v dvoch poradiach, preto spolu 2 · ${fmtNum(factorial(n - 1))} = ${fmtNum(answer)}.`,
          commonMistake: 'Dva diely vedľa seba môžu byť v dvoch poradiach (1. a 2. diel, alebo 2. a 1.) – nezabudni násobiť dvomi.',
          difficulty: 3,
        };
      }
      case 'vlajka': {
        const k = rng.int(4, 6);
        const rule = rng.pick(FLAG_RULES);
        const answer = rule.count(k);
        return {
          prompt: fill(variant.text, { k, condition: rule.condition }),
          correct: fmtNum(answer),
          distractors: distinct(answer, [...FLAG_RULES.map((r) => r.count(k)), 3 * k, k * (k - 1), answer + k]),
          explanation: `Počítame postupne: ${rule.steps(k)}. Spolu ${rule.factors(k).join(' · ')} = ${fmtNum(answer)}.`,
          commonMistake:
            rule.condition === 'susedné pruhy nesmú mať rovnakú farbu'
              ? 'Dolný pruh sa musí líšiť len od stredného – rovnakú farbu ako horný mať môže.'
              : 'Pozorne si prečítaj podmienku: rozhoduje, koľko farieb zostáva pre ďalší pruh.',
          difficulty: rule.condition === 'farby sa môžu opakovať' ? 1 : 2,
        };
      }
      case 'obed': {
        const [a, b, c] = [rng.int(2, 4), rng.int(2, 4), rng.int(2, 4)];
        const answer = a * b * (c + 1);
        return {
          prompt: fill(variant.text, { a, b, c }),
          correct: fmtNum(answer),
          distractors: distinct(answer, [a * b * c, a + b + c + 1, a * b * c + 1, a * b + c, a * b * (c + 2)]),
          explanation: `Polievku vyberá z ${a} možností, hlavné jedlo z ${b}. Pri dezerte má ${ways(c + 1)}: jeden z ${c} dezertov alebo žiadny. Spolu ${a} · ${b} · ${c + 1} = ${answer}.`,
          commonMistake: '„Bez dezertu“ je ďalšia možnosť – pri dezerte je o jednu možnosť viac, než je dezertov.',
          difficulty: 2,
        };
      }
      default: {
        const n = rng.int(5, 12);
        const answer = (n * (n - 1)) / 2;
        return {
          prompt: fill(variant.text, { n }),
          correct: fmtNum(answer),
          distractors: distinct(answer, [n * (n - 1), n * n, (n * n) / 2, n * (n + 1) / 2, answer - 1]),
          explanation: `Každé z ${n} družstiev hrá s ${n - 1} ostatnými: ${n} · ${n - 1} = ${n * (n - 1)}. Každý zápas sme tak počítali dvakrát (pri oboch družstvách), preto zápasov je ${n * (n - 1)} : 2 = ${answer}.`,
          commonMistake: 'Zápas družstiev A a B je ten istý ako zápas B a A – súčin n · (n − 1) treba vydeliť dvomi.',
          difficulty: 2,
        };
      }
    }
  },
};
