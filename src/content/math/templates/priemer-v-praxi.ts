import { fill, fmtNum } from '../../format';
import { NOUNS, withCount } from '../../forms';
import { retry, type MathTemplate, type Variant } from '../template';

/**
 * Averages in two steps, as in the real test (T9 2024, 2026): the average without one outlier,
 * the score needed for a target average, and an unknown value linked to another by a relation.
 * All numbers in the texts are whole and at least 5, so „rokov“, „bodov“ keep one form.
 */
interface AvgVariant extends Variant {
  kind: 'bez-jedneho' | 'potrebne' | 'vztah';
}

const VARIANTS: AvgVariant[] = [
  {
    id: 'tabor',
    kind: 'bez-jedneho',
    text: 'Na tábore je {kids} detí a jeden vedúci. Priemerný vek všetkých {all} účastníkov tábora je {avgAll} rokov. Vedúci má {leader} rokov. Aký je priemerný vek detí?',
  },
  {
    id: 'body',
    kind: 'potrebne',
    text: 'Mária napísala {tests} s priemerom {avg} bodov. Koľko bodov musí získať v ďalšom teste, aby mala priemer zo všetkých testov {target} bodov?',
  },
  {
    id: 'ceresne',
    kind: 'vztah',
    text: 'Päť kamarátov zbieralo čerešne. Každý nazbieral priemerne {avg} kg. Adam nazbieral {x1} kg, Boris {x2} kg a Cyril {x3} kg. Dušan nazbieral {times} viac ako Emil. Koľko kilogramov čerešní nazbieral Emil?',
  },
];

const TIMES: Record<number, string> = { 2: 'dvakrát', 3: 'trikrát' };

export const priemerVPraxi: MathTemplate = {
  id: 'priemer-v-praxi',
  title: 'Priemer v praxi: bez jednej hodnoty, potrebný výsledok, vzťah',
  topic: 'statistika',
  params: 'tábor: 10–30 detí s priemerom 10–14 rokov, vedúci 25–55 rokov; testy: 2–5 testov, priemer 20–40 bodov, maximum 50 bodov; čerešne: priemer 8–20 kg, Dušan 2- alebo 3-krát viac ako Emil',
  constraints: 'všetky priemery a výsledky sú celé čísla aspoň 5; potrebný výsledok je najviac 50 bodov',
  mistakes:
    'tábor: priemer všetkých vrátane vedúceho, odčítanie veku vedúceho od priemeru; testy: chýbajúci rozdiel sa pripočíta raz, cieľový priemer; vzťah: zvyšok vydelený len číslom násobku, súčet Dušana a Emila',
  variants: VARIANTS,
  generate(rng) {
    const variant = rng.pick(VARIANTS);
    if (variant.kind === 'bez-jedneho') {
      const { kids, age, leader } = retry(() => {
        const kids = rng.int(10, 30);
        const age = rng.int(10, 14);
        const leader = rng.int(25, 55);
        return (kids * age + leader) % (kids + 1) === 0 && (kids * age + leader) / (kids + 1) > age ? { kids, age, leader } : null;
      });
      const avgAll = (kids * age + leader) / (kids + 1);
      return {
        prompt: fill(variant.text, { kids, all: kids + 1, avgAll, leader }),
        correct: fmtNum(age),
        distractors: [avgAll, Math.round((((kids + 1) * avgAll - leader) / (kids + 1)) * 10) / 10, avgAll - 1, age + 1, age - 1, age + 2, age - 2].map((x) => fmtNum(x)),
        explanation: `Súčet vekov všetkých ${kids + 1} účastníkov je ${kids + 1} · ${avgAll} = ${(kids + 1) * avgAll}. Bez vedúceho: ${(kids + 1) * avgAll} − ${leader} = ${kids * age}. Priemerný vek detí je ${kids * age} : ${kids} = ${age}.`,
        commonMistake: `Priemer ${avgAll} rokov zahŕňa aj vedúceho. Po jeho odčítaní treba deliť počtom detí (${kids}), nie počtom všetkých účastníkov.`,
        difficulty: 3,
      };
    }
    if (variant.kind === 'potrebne') {
      const { k, avg, target } = retry(() => {
        const k = rng.int(2, 5);
        const avg = rng.int(20, 40);
        const target = avg + rng.int(1, 6);
        const need = (k + 1) * target - k * avg;
        return need <= 50 && need >= 5 ? { k, avg, target } : null;
      });
      const need = (k + 1) * target - k * avg;
      return {
        prompt: fill(variant.text, { tests: withCount(k, NOUNS.test), avg, target }),
        correct: fmtNum(need),
        distractors: [2 * target - avg, target + (target - avg), target, (k + 1) * target, need + k].map((x) => fmtNum(x)),
        explanation: `Po ${k + 1} testoch má byť súčet bodov ${k + 1} · ${target} = ${(k + 1) * target}. Doteraz má ${k} · ${avg} = ${k * avg} bodov, teda potrebuje ${(k + 1) * target} − ${k * avg} = ${need} bodov.`,
        commonMistake: `Nestačí získať o ${target - avg} bodov viac, ako je cieľový priemer – rozdiel ${target - avg} bodov chýba v každom z ${k} doterajších testov.`,
        difficulty: 2,
      };
    }
    const { avg, x, times, emil } = retry(() => {
      const avg = rng.int(8, 20);
      const times = rng.pick([2, 3]);
      const emil = rng.int(3, 12);
      const x = [rng.int(5, 25), rng.int(5, 25), rng.int(5, 25)];
      const ok = x[0] + x[1] + x[2] + emil * (times + 1) === 5 * avg && new Set(x).size === 3 && emil >= 5;
      return ok ? { avg, x, times, emil } : null;
    });
    const rest = 5 * avg - x[0] - x[1] - x[2];
    return {
      prompt: fill(variant.text, { avg, x1: x[0], x2: x[1], x3: x[2], times: TIMES[times] }),
      correct: fmtNum(emil),
      distractors: [rest / times, rest, emil * times, rest / 2, avg].map((v) => fmtNum(Math.round(v * 10) / 10)),
      explanation: `Spolu nazbierali 5 · ${avg} = ${5 * avg} kg. Dušan a Emil nazbierali ${5 * avg} − ${x[0]} − ${x[1]} − ${x[2]} = ${rest} kg. Ak Emil nazbieral x kg, Dušan ${times}x kg, teda ${times + 1}x = ${rest} a x = ${emil}.`,
      commonMistake: `Zvyšných ${rest} kg patrí Dušanovi aj Emilovi spolu: to je x + ${times}x = ${times + 1}x, nie ${times}x.`,
      difficulty: 3,
    };
  },
};

