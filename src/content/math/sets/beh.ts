import { fmtMoney, fmtNum, fmtUnit } from '../../format';
import { retry } from '../template';
import type { MathSet } from './set';

const CLASSES = ['9. A', '9. B', '9. C', '9. D'];

/**
 * A charity run: a bar chart with the laps each class ran, the length of a lap and what a sponsor
 * pays per lap. The tasks ask for one class's distance in kilometres, the average number of laps
 * and the laps still missing to a target sum.
 */
export const beh: MathSet = {
  id: 'zadanie-beh',
  title: 'Beh pre školu',
  about: 'diagram s počtom kôl, ktoré zabehli triedy',
  params: 'štyri triedy, 40–120 kôl; kolo 250, 300 alebo 400 m; sponzor 0,20 až 0,50 € za kolo; do cieľa chýba 20–90 kôl',
  constraints: 'priemerný počet kôl vychádza celý; triedy majú rôzne počty kôl; vzdialenosť v kilometroch má najviac 2 desatinné miesta; cieľová suma je v celých eurách',
  mistakes:
    'kilometre: metre bez premeny alebo premena číslom 100; priemer: súčet, stredná z hodnôt, priemer najväčšej a najmenšej; cieľ: chýbajúce eurá namiesto kôl, cieľ vydelený sumou za kolo bez odpočítania zabehnutých kôl',
  tasks: [
    { topic: 'jednotky', title: 'vzdialenosť jednej triedy v kilometroch' },
    { topic: 'statistika', title: 'priemerný počet kôl' },
    { topic: 'desatinne-cisla', title: 'kolá, ktoré chýbajú do cieľovej sumy' },
  ],
  build(rng) {
    const lap = rng.pick([250, 300, 400]);
    const cents = rng.pick([20, 25, 40, 50]);
    const { laps, missing } = retry(() => {
      const laps = CLASSES.map(() => rng.int(40, 120));
      const total = laps.reduce((s, x) => s + x, 0);
      const missing = rng.int(2, 9) * 10;
      const ok =
        total % 4 === 0 &&
        new Set(laps).size === 4 &&
        // The mean is not one of the bars and not the middle of the smallest and the largest.
        !laps.includes(total / 4) &&
        total / 4 !== (Math.max(...laps) + Math.min(...laps)) / 2 &&
        ((total + missing) * cents) % 100 === 0;
      return ok ? { laps, missing } : null;
    });
    const total = laps.reduce((s, x) => s + x, 0);
    const mean = total / 4;
    const asked = rng.int(0, 3);
    const metres = laps[asked] * lap;
    const km = metres / 1000;
    const target = ((total + missing) * cents) / 100;
    const earned = (total * cents) / 100;
    const sorted = [...laps].sort((a, b) => a - b);

    const kmText = (x: number) => fmtUnit(Math.round(x * 100) / 100, 'km');
    const num = (x: number) => fmtNum(x);
    return {
      body: [
        `Na podujatí Beh pre školu behali triedy 9. ročníka kolá okolo ihriska. Jedno kolo meria ${fmtUnit(lap, 'm')}. Diagram ukazuje, koľko kôl zabehla každá trieda.`,
        `Sponzor daroval škole za každé zabehnuté kolo ${fmtMoney(cents / 100)}.`,
      ],
      chart: { title: 'Počet zabehnutých kôl', bars: CLASSES.map((label, i) => ({ label, value: laps[i] })) },
      tasks: [
        {
          prompt: `Koľko kilometrov zabehla trieda ${CLASSES[asked]}?`,
          correct: kmText(km),
          distractors: [km * 10, km / 10, km * 100, (total * lap) / 1000, km + 1, km + 2.5].filter((x) => x !== km).map(kmText),
          explanation: `Trieda ${CLASSES[asked]} zabehla ${laps[asked]} kôl po ${lap} m: ${laps[asked]} · ${lap} = ${num(metres)} m. Keďže 1 km = ${num(1000)} m, je to ${num(metres)} : ${num(1000)} = ${num(km)} km.`,
          commonMistake: `${num(metres)} sú metre. Na kilometre sa delí číslom ${num(1000)} – desatinná čiarka sa posunie o tri miesta, nie o dve.`,
          difficulty: 2,
          unit: 'km',
        },
        {
          prompt: 'Koľko kôl zabehla v priemere jedna trieda?',
          correct: num(mean),
          distractors: [total, (sorted[1] + sorted[2]) / 2, (sorted[0] + sorted[3]) / 2, sorted[3], mean + 2, mean - 3].filter((x) => x !== mean && x > 0).map(num),
          explanation: `Spolu zabehli ${laps.join(' + ')} = ${total} kôl. Triedy sú štyri, priemer je ${total} : 4 = ${num(mean)} kôl.`,
          commonMistake: 'Priemer nie je prostredná hodnota ani stred medzi najväčším a najmenším stĺpcom. Sčítaj všetky štyri hodnoty a vydeľ ich počtom tried.',
          difficulty: 2,
        },
        {
          prompt: `Škola chcela od sponzora získať ${fmtUnit(target, '€')}. Koľko kôl chýbalo triedam do tohto cieľa?`,
          correct: num(missing),
          distractors: [target - earned, (target * 100) / cents, Math.round(((target - earned) * cents) / 100), total, missing + 10, missing - 5, missing + 20]
            .filter((x) => Number.isInteger(x) && x > 0 && x !== missing)
            .map(num),
          explanation:
            `Triedy zabehli spolu ${laps.join(' + ')} = ${total} kôl a získali ${total} · ${num(cents / 100)} = ${fmtMoney(earned)}. ` +
            `Do cieľa chýba ${num(target)} − ${num(earned)} = ${fmtMoney(target - earned)}, čo je ${num(target - earned)} : ${num(cents / 100)} = ${num(missing)} kôl.`,
          commonMistake: `${fmtMoney(target - earned)} je chýbajúca suma v eurách. Otázka sa pýta na počet kôl – sumu ešte vydeľ tým, čo sponzor dáva za jedno kolo.`,
          difficulty: 3,
        },
      ],
    };
  },
};
