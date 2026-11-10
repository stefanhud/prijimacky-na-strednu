import { fill, fmtNum, fmtUnit, MINUS, NBSP } from '../../format';
import { noWrap, sup } from '../expr';
import { range } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Whole numbers with reasoning (2026-11-10): the topic only had expressions a calculator solves and
 * one-step temperature tasks. Four kinds of our own that need the sign rules several times: which
 * of four expressions is the largest (−3² against (−3)²), a temperature that changes three times,
 * two numbers from their product and sum, and a payment computed back from a bank balance.
 */
interface IntVariant extends Variant {
  kind: 'najvacsi' | 'zmeny' | 'sucin-sucet' | 'ucet';
}

const VARIANTS: IntVariant[] = [
  { id: 'najvacsi', kind: 'najvacsi', text: 'Ktorý z výrazov má {which} hodnotu?', types: ['mc'] },
  {
    id: 'zmeny',
    kind: 'zmeny',
    text: 'Ráno o šiestej bola teplota {t0}. Do obeda stúpla o {up}, do večera klesla o {down1} a v noci klesla o ďalších {down2}. {question}',
  },
  { id: 'sucin-sucet', kind: 'sucin-sucet', text: 'Súčin dvoch celých čísel je {product} a ich súčet je {sum}. Ktoré z týchto dvoch čísel je {which}?' },
  {
    id: 'ucet',
    kind: 'ucet',
    text: 'Stav účtu pána Kováča bol {start}. Na účet mu prišla výplata {pay}. Potom z účtu zaplatil {payments} a stav účtu bol {end}. Koľko eur mala jedna splátka?',
  },
];

/** „tri rovnaké splátky“ – written out, the numeral and the noun change with the count. */
export const PAYMENTS: Record<number, string> = {
  2: 'dve rovnaké splátky',
  3: 'tri rovnaké splátky',
  4: 'štyri rovnaké splátky',
  5: 'päť rovnakých splátok',
  6: 'šesť rovnakých splátok',
};

interface Expr {
  text: string;
  value: number;
}

/** Expressions whose value depends on where the minus sign and the brackets are. */
function expressions(n: number, m: number): Expr[] {
  return [
    { text: `(${MINUS}${n})${sup(2)}`, value: n * n },
    { text: `${MINUS}${n}${sup(2)}`, value: -n * n },
    { text: `(${MINUS}${n})${sup(3)}`, value: -(n ** 3) },
    { text: `${MINUS}(${MINUS}${n})`, value: n },
    { text: `${MINUS}${n} · (${MINUS}${m})`, value: n * m },
    { text: `${MINUS}${n} ${MINUS} ${m}`, value: -n - m },
    { text: `${MINUS}${n} + ${m}`, value: m - n },
    { text: `${n} · (${MINUS}${m})`, value: -n * m },
  ];
}

const celsius = (t: number) => `${fmtNum(t)}${NBSP}°C`;
const eur = (x: number) => fmtUnit(x, '€');
/** A number as it stands after „+“ in a sum: negative ones in brackets. */
const added = (x: number) => (x < 0 ? `(${fmtNum(x)})` : fmtNum(x));

export const celeCislaUvahy: MathTemplate = {
  id: 'cele-cisla-uvahy',
  title: 'Celé čísla: porovnanie výrazov, zmeny teploty, súčin a súčet, stav účtu',
  topic: 'cele-cisla',
  params:
    'výrazy so základom 2–5: (−n)², −n², (−n)³, −(−n), −n · (−m), −n − m, −n + m, n · (−m); teploty −12 až −2 °C a zmeny o 2–15 °C; dve celé čísla od −12 po 12; účet: stav −400 až −50 €, výplata 600–1 500 €, 2–6 splátok',
  constraints:
    'štyri výrazy majú rôzne hodnoty a vždy sú medzi nimi (−n)² aj −n²; pri súčine a súčte je aspoň jedno číslo záporné a dvojica je jediná; splátka vychádza v celých desiatkach eur',
  mistakes:
    'výrazy: −n² počítané ako (−n)², mínus krát mínus ako mínus; teplota: zmeny sčítané bez znamienok, len posledná zmena; súčin a súčet: druhé číslo z dvojice, dvojica s opačnými znamienkami; účet: záporný stav pripočítaný ako kladný, konečný stav vynechaný',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));

    switch (variant.kind) {
      case 'najvacsi': {
        const largest = rng.chance(0.5);
        const { chosen, answer } = retry(() => {
          const all = expressions(rng.int(2, 5), rng.int(2, 5));
          // Always the pair (−n)² and −n², plus two of the others; four different values.
          const chosen = rng.shuffle([all[0], all[1], ...rng.shuffle(all.slice(2)).slice(0, 2)]);
          if (new Set(chosen.map((e) => e.value)).size !== 4) return null;
          const values = chosen.map((e) => e.value);
          const answer = chosen.find((e) => e.value === (largest ? Math.max(...values) : Math.min(...values)))!;
          return { chosen, answer };
        });
        return {
          prompt: fill(variant.text, { which: largest ? 'najväčšiu' : 'najmenšiu' }),
          correct: noWrap(answer.text),
          distractors: chosen.filter((e) => e !== answer).map((e) => noWrap(e.text)),
          explanation: `${chosen.map((e) => `${noWrap(e.text)} = ${fmtNum(e.value)}`).join('; ')}. ${largest ? 'Najväčšiu' : 'Najmenšiu'} hodnotu má výraz ${noWrap(answer.text)}.`,
          commonMistake:
            'Bez zátvorky sa umocňuje len samotné číslo a mínus zostáva pred výsledkom: −3² = −9, ale (−3)² = 9. Súčin dvoch záporných čísel je kladný, tretia mocnina záporného čísla je záporná.',
          difficulty: 3,
        };
      }
      case 'zmeny': {
        const { t0, up, d1, d2 } = retry(() => {
          const t0 = -rng.int(2, 12);
          const up = rng.int(5, 15);
          const d1 = rng.int(3, 10);
          const d2 = rng.int(2, 8);
          // The night is colder than the morning (so both questions make sense) and no number repeats.
          return d1 + d2 > up && new Set([-t0, up, d1, d2]).size === 4 ? { t0, up, d1, d2 } : null;
        });
        const night = t0 + up - d1 - d2;
        const drop = t0 - night;
        const askNight = rng.chance(0.6);
        const answer = askNight ? night : drop;
        return {
          prompt: fill(variant.text, {
            t0: celsius(t0),
            up: celsius(up),
            down1: celsius(d1),
            down2: celsius(d2),
            question: askNight ? 'Aká bola teplota v noci?' : 'O koľko stupňov Celzia bola teplota v noci nižšia ako ráno?',
          }),
          correct: celsius(answer),
          // A difference („o koľko nižšia“) is never offered as a negative number.
          distractors: (askNight ? [-t0 + up - d1 - d2, t0 - up + d1 + d2, t0 + up - d1, -night, night + 2, night - 2] : [up + d1 + d2, d1 + d2, -t0 + drop, -night, drop + 2, drop + 1])
            .filter((v) => v !== answer && (askNight || v > 0))
            .map(celsius),
          explanation:
            `Na obed: ${fmtNum(t0)} + ${up} = ${fmtNum(t0 + up)} °C. Večer: ${fmtNum(t0 + up)} ${MINUS} ${d1} = ${fmtNum(t0 + up - d1)} °C. V noci: ${fmtNum(t0 + up - d1)} ${MINUS} ${d2} = ${fmtNum(night)} °C.` +
            (askNight ? '' : ` Oproti ránu: ${fmtNum(t0)} ${MINUS} ${added(night)} = ${fmtNum(drop)}, v noci bolo o ${fmtNum(drop)} °C chladnejšie. (Alebo: ${d1} + ${d2} ${MINUS} ${up} = ${fmtNum(drop)}.)`),
          commonMistake: 'Keď teplota stúpa, pripočítavaš, keď klesá, odčítavaš – aj keď je východisková teplota záporná. Pomôže teplomer (číselná os): stúpanie je pohyb nahor, klesanie nadol.',
          difficulty: 2,
          unit: '°C',
        };
      }
      case 'sucin-sucet': {
        const { x, y } = retry(() => {
          const bothNegative = rng.chance(0.3);
          const x = -rng.int(2, 12);
          const y = bothNegative ? -rng.int(2, 12) : rng.int(2, 12);
          // Different sizes (the sum is not 0), not equal, and the pair must not look the same with swapped signs.
          return Math.abs(x) !== Math.abs(y) ? { x: Math.min(x, y), y: Math.max(x, y) } : null;
        });
        const [product, sum] = [x * y, x + y];
        const smaller = rng.chance(0.5);
        const answer = smaller ? x : y;
        const other = smaller ? y : x;
        const size = Math.abs(product);
        const pairs = range(1, Math.floor(Math.sqrt(size)))
          .filter((d) => size % d === 0)
          .map((d) => `${d} a ${size / d}`);
        return {
          prompt: fill(variant.text, { product: fmtNum(product), sum: fmtNum(sum), which: smaller ? 'menšie' : 'väčšie' }),
          correct: fmtNum(answer),
          distractors: [other, -answer, -other, answer + 1, answer - 1, answer + 2].filter((v) => v !== answer).map((v) => fmtNum(v)),
          explanation:
            `Číslo ${size} sa dá rozložiť na súčin takto: ${pairs.join(', ')}. ` +
            (product < 0 ? 'Súčin je záporný, takže jedno z čísel je kladné a druhé záporné. ' : 'Súčin je kladný a súčet záporný, takže obe čísla sú záporné. ') +
            `Súčet ${fmtNum(sum)} dáva dvojica ${fmtNum(x)} a ${fmtNum(y)}: ${fmtNum(x)} + ${added(y)} = ${fmtNum(sum)} a ${fmtNum(x)} · ${added(y)} = ${fmtNum(product)}. ${smaller ? 'Menšie' : 'Väčšie'} z nich je ${fmtNum(answer)}.`,
          commonMistake: `Over súčin aj súčet. ${smaller ? 'Menšie' : 'Väčšie'} z dvoch čísel je to, ktoré leží na číselnej osi viac ${smaller ? 'vľavo' : 'vpravo'} – zo záporných čísel je menšie to, ktoré je ďalej od nuly.`,
          difficulty: 3,
        };
      }
      default: {
        const { start, pay, k, x, end } = retry(() => {
          const start = -rng.int(5, 40) * 10;
          const pay = rng.int(12, 30) * 50;
          const k = rng.int(2, 6);
          const x = rng.int(6, 30) * 10;
          const end = start + pay - k * x;
          return end !== 0 && end >= -300 && end <= 400 && end !== start ? { start, pay, k, x, end } : null;
        });
        return {
          prompt: fill(variant.text, { start: eur(start), pay: eur(pay), payments: PAYMENTS[k], end: eur(end) }),
          correct: eur(x),
          distractors: [(pay + start) / k, (pay - start - end) / k, (pay + start + end) / k, k * x, x + 10, x - 10, x + 20].filter((v) => Number.isInteger(v) && v > 0 && v !== x).map(eur),
          explanation:
            `Po výplate bol stav účtu ${fmtNum(start)} + ${fmtNum(pay)} = ${fmtNum(start + pay)} €. Po splátkach bol ${fmtNum(end)} €, splátky teda spolu stáli ${fmtNum(start + pay)} ${MINUS} ${added(end)} = ${fmtNum(k * x)} €. ` +
            `Jedna splátka: ${fmtNum(k * x)} : ${k} = ${fmtNum(x)} €.`,
          commonMistake: `Záporný stav účtu je dlh: z výplaty sa najprv vyrovná, preto ${fmtNum(start)} + ${fmtNum(pay)} = ${fmtNum(start + pay)}, nie ${fmtNum(pay - start)}. Nezabudni ani na to, čo na účte zostalo${end < 0 ? ' (znova dlh)' : ''}.`,
          difficulty: 3,
          unit: '€',
        };
      }
    }
  },
};
