import { fmtNum, fmtPercent } from '../../format';
import { NOUNS, withCount } from '../../forms';
import { retry } from '../template';
import type { MathSet } from './set';

/** Candidates: the name in the table and after „hlas pre“ (accusative) – written out. */
export const CANDIDATES = [
  { nom: 'Adam', acc: 'Adama' },
  { nom: 'Ema', acc: 'Emu' },
  { nom: 'Jakub', acc: 'Jakuba' },
  { nom: 'Nina', acc: 'Ninu' },
  { nom: 'Šimon', acc: 'Šimona' },
  { nom: 'Lea', acc: 'Leu' },
];
const CLASSES = ['9. A', '9. B', '9. C'];

/** A percentage that rounds clearly (not 37,5 %). */
const clearRound = (x: number) => Math.abs((x % 1) - 0.5) > 0.1;

/**
 * An election of the pupils' council chairman: a table of votes for four candidates in three
 * classes. The tasks ask for the winner's share of all votes, the winner's lead over the second
 * candidate and the chance that a ballot drawn from one class is for a given candidate.
 */
export const volby: MathSet = {
  id: 'zadanie-volby',
  title: 'Voľby do žiackej rady',
  about: 'tabuľka hlasov pre štyroch kandidátov v troch triedach',
  params: 'štyria kandidáti, tri triedy s 20 alebo 25 žiakmi; každý kandidát má v každej triede 1–12 hlasov',
  constraints:
    'kandidáti majú rôzne súčty hlasov (víťaz aj druhý v poradí sú jednoznační); podiel víťaza nevychádza celý a zaokrúhľuje sa jednoznačne; pravdepodobnosť v percentách vychádza celá, lebo trieda má 20 alebo 25 žiakov',
  mistakes:
    'podiel víťaza: hlasy víťaza delené hlasmi ostatných, najlepší výsledok v jednej triede, nesprávne zaokrúhlenie; náskok: rozdiel len v jednej triede, rozdiel oproti poslednému; pravdepodobnosť: počet hlasov ako percentá, podiel zo všetkých hlasov kandidáta, podiel zo všetkých žiakov',
  tasks: [
    { topic: 'percenta', title: 'podiel hlasov víťaza' },
    { topic: 'tabulky-diagramy', title: 'náskok víťaza pred druhým' },
    { topic: 'pravdepodobnost', title: 'náhodne vytiahnutý lístok' },
  ],
  build(rng) {
    const names = rng.shuffle(CANDIDATES).slice(0, 4);
    const votes = retry(() => {
      // votes[candidate][class]; every class has 20 or 25 pupils.
      const votes = names.map(() => CLASSES.map(() => 0));
      for (let c = 0; c < 3; c++) {
        const size = rng.pick([20, 25]);
        const first = [rng.int(1, 12), rng.int(1, 12), rng.int(1, 12)];
        const last = size - first[0] - first[1] - first[2];
        if (last < 1 || last > 12) return null;
        [...first, last].forEach((v, i) => (votes[i][c] = v));
      }
      const sums = votes.map((row) => row[0] + row[1] + row[2]);
      const total = sums.reduce((s, x) => s + x, 0);
      const best = Math.max(...sums);
      return new Set(sums).size === 4 && (best * 100) % total !== 0 && clearRound((best / total) * 100) ? votes : null;
    });
    const sums = votes.map((row) => row[0] + row[1] + row[2]);
    const total = sums.reduce((s, x) => s + x, 0);
    const order = [0, 1, 2, 3].sort((x, y) => sums[y] - sums[x]);
    const [winner, second, , lastOne] = order;
    const share = (sums[winner] / total) * 100;
    const rounded = Math.round(share);
    const lead = sums[winner] - sums[second];
    // The ballot is drawn from one class, for any of the four candidates.
    const cls = rng.int(0, 2);
    const who = rng.int(0, 3);
    const size = votes.reduce((s, row) => s + row[cls], 0);
    const chance = (votes[who][cls] / size) * 100;

    const num = (x: number) => fmtNum(x);
    return {
      body: ['Žiaci troch tried volili predsedu žiackej rady. Každý žiak odovzdal jeden hlas jednému zo štyroch kandidátov. V tabuľke je počet hlasov v jednotlivých triedach.'],
      table: { header: ['Kandidát', ...CLASSES], rows: names.map((name, i) => [name.nom, ...votes[i].map(String)]) },
      tasks: [
        {
          prompt: 'Koľko percent všetkých hlasov získal víťaz volieb? Výsledok zaokrúhli na celé číslo.',
          correct: fmtPercent(rounded),
          distractors: [Math.round((sums[winner] / (total - sums[winner])) * 100), rounded === Math.floor(share) ? rounded + 1 : rounded - 1, Math.round((sums[second] / total) * 100), sums[winner], 25, rounded + 5]
            .filter((x) => x > 0 && x !== rounded)
            .map(fmtPercent),
          explanation:
            `Súčty hlasov: ${names.map((name, i) => `${name.nom} ${votes[i].join(' + ')} = ${sums[i]}`).join('; ')}. Najviac hlasov má ${names[winner].nom} (${sums[winner]}). ` +
            `Všetkých hlasov je ${total}. ${sums[winner]} : ${total} · 100 ≐ ${num(Math.round(share * 10) / 10)} %, po zaokrúhlení ${fmtPercent(rounded)}.`,
          commonMistake: `Základom percent sú všetky odovzdané hlasy (${total}), nie hlasy ostatných kandidátov. A víťaza určuje súčet zo všetkých troch tried, nie výsledok v jednej triede.`,
          difficulty: 3,
          unit: '%',
        },
        {
          prompt: 'O koľko hlasov viac získal víťaz volieb ako kandidát, ktorý skončil druhý?',
          correct: num(lead),
          distractors: [sums[winner] - sums[lastOne], Math.max(...votes[winner]) - Math.max(...votes[second]), sums[second], sums[winner], lead + 1, lead + 2, lead + 3]
            .filter((x) => x > 0 && x !== lead)
            .map(num),
          explanation:
            `Súčty hlasov: ${names.map((name, i) => `${name.nom} ${votes[i].join(' + ')} = ${sums[i]}`).join('; ')}. Najviac hlasov má ${names[winner].nom} (${sums[winner]}), druhý najvyšší počet ${names[second].nom} (${sums[second]}). ` +
            `Rozdiel: ${sums[winner]} − ${sums[second]} = ${lead}.`,
          commonMistake: 'Najprv sčítaj hlasy každého kandidáta zo všetkých troch tried. Poradie podľa jednej triedy môže byť iné ako celkové.',
          difficulty: 2,
        },
        {
          prompt: `Z hlasovacích lístkov triedy ${CLASSES[cls]} náhodne vytiahneme jeden. Aká je pravdepodobnosť, že je na ňom hlas pre ${names[who].acc}? Výsledok uveď v percentách.`,
          correct: fmtPercent(chance),
          distractors: [votes[who][cls], Math.round((votes[who][cls] / sums[who]) * 100), Math.round((votes[who][cls] / total) * 100), 25, chance + 5, chance + 10, chance + 2]
            .filter((x) => x > 0 && x !== chance)
            .map(fmtPercent),
          explanation:
            `V triede ${CLASSES[cls]} hlasovalo ${votes.map((row) => row[cls]).join(' + ')} = ${size} žiakov a ${names[who].nom} tam má ${withCount(votes[who][cls], NOUNS.hlas)}. ` +
            `Pravdepodobnosť: ${votes[who][cls]} : ${size} = ${num(chance / 100)}, teda ${fmtPercent(chance)}.`,
          commonMistake: `Lístok ťaháme len z triedy ${CLASSES[cls]}, preto delíme počtom jej žiakov (${size}), nie počtom všetkých hlasov. Počet hlasov (${votes[who][cls]}) ešte nie sú percentá.`,
          difficulty: 2,
          unit: '%',
        },
      ],
    };
  },
};
