import { fill, fmtNum } from '../../format';
import { NOUNS, withCount } from '../../forms';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface UmernostVariant extends Variant {
  /** Time unit in the reviewed word-form table. */
  time: 'den' | 'hodina';
  /** Genitive plural used in the explanation: "počet robotníkov". */
  workersGen: string;
  timeGen: string;
}

const VARIANTS: UmernostVariant[] = [
  {
    id: 'oprava-cesty',
    text: 'S {n1} robotníkmi by oprava cesty trvala {t1}. Koľko dní by oprava trvala s {n2} robotníkmi, ak každý pracuje rovnakým tempom?',
    time: 'den',
    workersGen: 'robotníkov',
    timeGen: 'dní',
  },
  {
    id: 'seno',
    text: 'Zásoba sena vystačí {n1} koňom na {t1}. Na koľko dní by rovnaká zásoba vystačila {n2} koňom, ak každý kôň zje za deň rovnako veľa?',
    time: 'den',
    workersGen: 'koní',
    timeGen: 'dní',
  },
  {
    id: 'kombajny',
    text: 'S {n1} kombajnmi by družstvo zožalo pšenicu za {t1}. Za koľko dní by ju zožalo s {n2} kombajnmi, ak všetky kombajny pracujú rovnako rýchlo?',
    time: 'den',
    workersGen: 'kombajnov',
    timeGen: 'dní',
  },
  {
    id: 'upratovanie-parku',
    text: 'Upratovanie parku by {n1} dobrovoľníkom trvalo {t1}. Koľko hodín by upratovanie trvalo {n2} dobrovoľníkom, ak všetci pracujú rovnakým tempom?',
    time: 'hodina',
    workersGen: 'dobrovoľníkov',
    timeGen: 'hodín',
  },
];

export const nepriamaUmernost: MathTemplate = {
  id: 'nepriama-umernost',
  title: 'Nepriama úmernosť',
  topic: 'umernost',
  params: '2–12 pracovníkov (pôvodne aj nový počet, rôzne), 2–20 dní alebo hodín',
  constraints: 'nový čas = pôvodný počet · pôvodný čas : nový počet je celé číslo',
  mistakes: 'počítané ako priama úmernosť; „o koľko menej pracovníkov, o toľko viac dní“; zabudnuté delenie',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { n1, n2, t1, t2 } = retry(() => {
      const n1 = rng.int(2, 12);
      const n2 = rng.int(2, 12);
      const t1 = rng.int(2, 20);
      if (n1 === n2 || (n1 * t1) % n2 !== 0) return null;
      const t2 = (n1 * t1) / n2;
      return t2 !== t1 ? { n1, n2, t1, t2 } : null;
    });
    const work = n1 * t1;
    const direct = (t1 * n2) / n1;
    const additive = t1 + (n1 - n2);

    return {
      prompt: fill(variant.text, { n1, n2, t1: withCount(t1, NOUNS[variant.time]) }),
      correct: fmtNum(t2),
      distractors: [direct, additive, work, t2 + 1, t2 - 1, t2 + 2]
        .filter((x) => x > 0)
        .map((x) => fmtNum(Math.round(x * 10) / 10)),
      explanation:
        `Ide o nepriamu úmernosť: súčin počtu ${variant.workersGen} a počtu ${variant.timeGen} sa nemení. ` +
        `${n1} · ${t1} = ${work}, teda ${work} : ${n2} = ${t2}.`,
      commonMistake:
        `Čím viac ${variant.workersGen}, tým menej času – nie viac. ` +
        `Výpočet ako pri priamej úmernosti (${t1} · ${n2} : ${n1}) dá nesprávny výsledok ${fmtNum(Math.round(direct * 10) / 10)}.`,
      difficulty: 2,
    };
  },
};
