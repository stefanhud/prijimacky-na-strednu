import { fill, joinList } from '../../format';
import { BAG_ITEMS, NOUNS, TEACHERS_NOM, withCount } from '../../forms';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * „Najmenej / najviac“ reasoning (T9 2024, 2026): how many pupils must or can do two activities,
 * how many cabins a class needs (rounding up), and how many balls to draw blindly to be sure.
 */
interface ExtremeVariant extends Variant {
  kind: 'oba-najmenej' | 'oba-najviac' | 'oba-ziadny' | 'chatky' | 'istota';
}

const VARIANTS: ExtremeVariant[] = [
  {
    id: 'oba-najmenej',
    kind: 'oba-najmenej',
    text: 'V triede je {n} žiakov. Na {x} chodí {a} z nich a na {y} {b}. Najmenej koľko žiakov chodí na {x} aj na {y}?',
  },
  {
    id: 'oba-najviac',
    kind: 'oba-najviac',
    text: 'V triede je {n} žiakov. Na {x} chodí {a} z nich a na {y} {b}. Najviac koľko žiakov môže chodiť na {x} aj na {y}?',
  },
  {
    id: 'oba-ziadny',
    kind: 'oba-ziadny',
    text: 'V triede je {n} žiakov. Na {x} chodí {a} z nich a na {y} {b}. Ani na {x}, ani na {y} nechodí {c} žiakov. Koľko žiakov chodí na {x} aj na {y}?',
  },
  {
    id: 'chatky',
    kind: 'chatky',
    text: 'Na výlet ide {k} žiakov a sprevádzajú ich {teachers}. Každá chatka má {beds}. Najmenej koľko chatiek potrebujú, ak má každý spať na vlastnej posteli?',
  },
  {
    id: 'istota',
    kind: 'istota',
    text: 'Peter vložil do vrecka {list}. Najmenej koľko guličiek musí potom bez pozerania vytiahnuť, aby mal určite {goal}?',
  },
];

/** Two activities with „na“ + akuzatív: „Na plávanie chodí …“. */
const ACTIVITIES: [string, string][] = [
  ['plávanie', 'futbal'],
  ['volejbal', 'florbal'],
  ['gitaru', 'klavír'],
  ['krúžok robotiky', 'šachový krúžok'],
];

/** Wrong options from typical mistakes, then near misses so there are always three. */
const strings = (answer: number, xs: number[]) => [...xs, answer + 1, answer + 2, answer - 1, answer + 3].filter((x) => x > 0 && x !== answer).map(String);

export const najmenejNajviac: MathTemplate = {
  id: 'najmenej-najviac',
  title: 'Najmenej a najviac: dve aktivity, chatky, istota pri ťahaní',
  topic: 'logicke-ulohy',
  params:
    'trieda 20–32 žiakov, na každú aktivitu 8–28 z nich, mimo oboch 5–8; výlet 20–60 žiakov, 2–4 učitelia, chatky so 4–8 posteľami; vrecko s 2–4 farbami guličiek, 2–9 z každej',
  constraints:
    'najmenej: a + b > n, takže niekto chodí na obe; najviac: menší z počtov; chatky: počet osôb nie je násobkom počtu postelí; pri ťahaní je odpoveď najhorší prípad + 1',
  mistakes:
    'najmenej: rozdiel počtov, n − a; najviac: a + b − n; chatky: zaokrúhlenie nadol, zabudnutí učitelia; ťahanie: počet farieb bez + 1, počet guličiek danej farby',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'oba-najmenej':
      case 'oba-najviac':
      case 'oba-ziadny': {
        const [x, y] = rng.pick(ACTIVITIES);
        const { n, a, b, c } = retry(() => {
          const n = rng.int(20, 32);
          const a = rng.int(8, 28);
          const b = rng.int(8, 28);
          const c = rng.int(5, 8);
          if (a >= n || b >= n || a === b) return null;
          if (variant.kind === 'oba-ziadny') return a + b > n - c && a <= n - c && b <= n - c ? { n, a, b, c } : null;
          return a + b > n + 1 ? { n, a, b, c } : null;
        });
        const vars = { n, a, b, c, x, y };
        if (variant.kind === 'oba-najmenej') {
          const answer = a + b - n;
          return {
            prompt: fill(variant.text, vars),
            correct: String(answer),
            distractors: strings(answer, [Math.abs(a - b), n - Math.max(a, b), Math.min(a, b), answer + 1, answer - 1, n - Math.min(a, b)]),
            explanation: `Spolu ${a} + ${b} = ${a + b}, ale žiakov je len ${n}. Aj keby každý žiak chodil aspoň na jednu z aktivít, aspoň ${a + b} − ${n} = ${answer} z nich by sme započítali dvakrát – tí chodia na obe.`,
            commonMistake: `Najmenej žiakov na oboch je vtedy, keď na žiadnu nechodí čo najmenej žiakov. Počty ${a} a ${b} spolu presahujú ${n} o ${answer}.`,
            difficulty: 3,
          };
        }
        if (variant.kind === 'oba-najviac') {
          const answer = Math.min(a, b);
          return {
            prompt: fill(variant.text, vars),
            correct: String(answer),
            distractors: strings(answer, [a + b - n, Math.max(a, b), n - Math.max(a, b), Math.abs(a - b), answer - 1]),
            explanation: `Na obe aktivity môže chodiť najviac toľko žiakov, koľko chodí na tú s menším počtom: ${answer}. To nastane, keď každý z nich chodí aj na druhú.`,
            commonMistake: 'Na obe aktivity nemôže chodiť viac žiakov, ako chodí na tú menej obľúbenú.',
            difficulty: 2,
          };
        }
        const some = n - c;
        const answer = a + b - some;
        return {
          prompt: fill(variant.text, vars),
          correct: String(answer),
          distractors: strings(answer, [a + b - n, Math.abs(a - b), n - c - Math.min(a, b), answer + c, answer + 1, answer - 1]),
          explanation: `Aspoň na jednu z aktivít chodí ${n} − ${c} = ${some} žiakov. Počty ${a} + ${b} = ${a + b} sú o ${answer} väčšie, lebo žiakov, ktorí chodia na obe, sme započítali dvakrát: ${a + b} − ${some} = ${answer}.`,
          commonMistake: `Najprv odčítaj ${c} žiakov, ktorí nechodia nikam – až potom porovnaj súčet ${a} + ${b} s počtom ostatných.`,
          difficulty: 3,
        };
      }
      case 'chatky': {
        const { k, t, m } = retry(() => {
          const k = rng.int(20, 60);
          const t = rng.int(2, 4);
          const m = rng.int(4, 8);
          return (k + t) % m !== 0 && Math.ceil(k / m) !== Math.ceil((k + t) / m) ? { k, t, m } : null;
        });
        const answer = Math.ceil((k + t) / m);
        return {
          prompt: fill(variant.text, { k, teachers: TEACHERS_NOM[t], beds: withCount(m, NOUNS.postel) }),
          correct: String(answer),
          distractors: strings(answer, [Math.floor((k + t) / m), Math.ceil(k / m), answer + 1, Math.round(k / m)]),
          explanation: `Spať musí ${k} + ${t} = ${k + t} osôb. ${k + t} : ${m} = ${Math.floor((k + t) / m)}, zvyšok ${(k + t) % m}. Na zvyšok treba ešte jednu chatku, teda ${answer}.`,
          commonMistake: 'Počet chatiek sa zaokrúhľuje nahor – a nezabudni, že spať musia aj učitelia.',
          difficulty: 2,
        };
      }
      default: {
        const set = BAG_ITEMS.gulicka.kinds as Record<string, { one: string; few: string; many: string }>;
        const kinds = rng.shuffle(Object.keys(set)).slice(0, rng.int(2, 4));
        const counts = retry(() => {
          const counts = kinds.map(() => rng.int(2, 9));
          return new Set(counts).size === counts.length ? counts : null;
        });
        const total = counts.reduce((p, q) => p + q, 0);
        const goal = rng.int(0, 2);
        const target = rng.int(0, kinds.length - 1);
        const min = Math.min(...counts);
        const answer = goal === 0 ? kinds.length + 1 : goal === 1 ? total - counts[target] + 1 : total - min + 1;
        const goalText =
          goal === 0 ? 'dve guličky rovnakej farby' : goal === 1 ? `aspoň jednu ${set[kinds[target]].one}` : 'aspoň jednu guličku z každej farby';
        const worst =
          goal === 0
            ? `V najhoršom prípade vytiahne najprv po jednej guličke z každej farby (${kinds.length}). Ďalšia už určite zopakuje niektorú farbu: ${kinds.length} + 1 = ${answer}.`
            : goal === 1
              ? `V najhoršom prípade vytiahne najprv všetky ostatné guličky: ${total} − ${counts[target]} = ${total - counts[target]}. Ďalšia už musí byť tej farby: ${total - counts[target]} + 1 = ${answer}.`
              : `V najhoršom prípade vytiahne najprv všetky guličky okrem farby, ktorej je najmenej (${min}): ${total} − ${min} = ${total - min}. Ďalšia už je tej farby: ${total - min} + 1 = ${answer}.`;
        return {
          prompt: fill(variant.text, { list: joinList(kinds.map((k, i) => withCount(counts[i], set[k]))), goal: goalText }),
          correct: String(answer),
          distractors: strings(answer, [
            goal === 0 ? kinds.length : total - counts[target],
            goal === 1 ? counts[target] + 1 : kinds.length + 2,
            total,
            goal === 2 ? total - Math.max(...counts) + 1 : total - min + 1,
            answer + 1,
            answer - 1,
          ]),
          explanation: `Pri „určite“ rátame s najhorším prípadom. ${worst}`,
          commonMistake: 'Otázka „aby mal určite“ znamená, že to musí platiť aj pri najväčšej smole – počítaj s najhorším možným poradím.',
          difficulty: 3,
        };
      }
    }
  },
};
