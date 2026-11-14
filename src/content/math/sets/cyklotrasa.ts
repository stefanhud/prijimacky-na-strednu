import { fmtNum, fmtPercent, fmtUnit } from '../../format';
import { retry } from '../template';
import type { MathSet } from './set';

/** Where a class can cycle to: the three legs of the trip, as they stand in the table. */
const ROUTES: readonly (readonly [string, string, string])[] = [
  ['zo školy k jazeru', 'od jazera na hrad', 'z hradu späť do školy'],
  ['zo školy k priehrade', 'od priehrady na rozhľadňu', 'z rozhľadne späť do školy'],
  ['zo školy do kempu', 'z kempu k jaskyni', 'od jaskyne späť do školy'],
];

/** „1 h 12 min“, „48 min“ – units only, so no word has to agree with the number. */
const duration = (minutes: number) => {
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`;
};

/** A percentage that rounds clearly (not 37,5 %). */
const clearRound = (x: number) => Math.abs((x % 1) - 0.5) > 0.1;

/**
 * A class trip by bike in three legs: the table gives each leg's length and riding time. The tasks
 * ask for the speed on one leg, the longest leg as a share of the whole route and the time of the
 * whole trip with two breaks.
 */
export const cyklotrasa: MathSet = {
  id: 'zadanie-cyklotrasa',
  title: 'Cyklotrasa',
  about: 'tabuľka s úsekmi výletu na bicykli',
  params: 'tri úseky 8–30 km, rýchlosť 12–24 km/h, čas jazdy 30–120 minút; prestávky 20–45 minút',
  constraints: 'časy sú v celých minútach, rýchlosti v celých km/h; úseky majú rôzne dĺžky; percento nevychádza celé a zaokrúhľuje sa jednoznačne; aspoň jeden úsek trvá viac ako hodinu; úsek, na ktorého rýchlosť sa pýtame, netrvá celé hodiny',
  mistakes:
    'rýchlosť: kilometre delené minútami bez prepočtu na hodiny, minúty na kilometer; percentá: podiel k zvyšku trasy, nesprávne zaokrúhlenie, iný úsek; čas: hodina počítaná ako 100 minút, zabudnuté prestávky alebo len jedna',
  tasks: [
    { topic: 'zavislosti', title: 'rýchlosť na jednom úseku' },
    { topic: 'percenta', title: 'podiel najdlhšieho úseku' },
    { topic: 'jednotky', title: 'čas celého výletu s prestávkami' },
  ],
  build(rng) {
    const route = rng.pick(ROUTES);
    const legs = retry(() => {
      const legs = [0, 1, 2].map(() => {
        const v = rng.pick([12, 15, 16, 18, 20, 24]);
        const km = rng.int(8, 30);
        return { v, km, min: (km * 60) / v };
      });
      const total = legs[0].km + legs[1].km + legs[2].km;
      const longest = Math.max(...legs.map((l) => l.km));
      const ok =
        legs.every((l) => Number.isInteger(l.min) && l.min >= 30 && l.min <= 120) &&
        new Set(legs.map((l) => l.km)).size === 3 &&
        new Set(legs.map((l) => l.v)).size >= 2 &&
        // One leg takes more than an hour and some minutes: „1 h 12 min“ is where an hour gets counted as 100.
        legs.some((l) => l.min > 60 && l.min % 60 !== 0) &&
        (longest * 100) % total !== 0 &&
        clearRound((longest / total) * 100);
      return ok ? legs : null;
    });
    const pause = rng.pick([20, 25, 30, 40, 45]);
    // The leg whose speed is asked: one that doesn't take whole hours.
    const asked = rng.pick([0, 1, 2].filter((i) => legs[i].min % 60 !== 0));
    const leg = legs[asked];

    const total = legs[0].km + legs[1].km + legs[2].km;
    const longest = Math.max(...legs.map((l) => l.km));
    const share = (longest / total) * 100;
    const rounded = Math.round(share);
    const riding = legs[0].min + legs[1].min + legs[2].min;
    const whole = riding + 2 * pause;
    const overHour = legs.find((l) => l.min > 60 && l.min % 60 !== 0)!;
    /** Minutes when an hour is taken for 100 minutes (1 h 12 min → 112). */
    const hundred = (min: number) => Math.floor(min / 60) * 100 + (min % 60);

    const kmh = (x: number) => fmtUnit(x, 'km/h');
    const minutes = (x: number) => fmtUnit(x, 'min');
    return {
      body: [
        'Žiaci 9. A boli na cyklistickom výlete. Trasu si rozdelili na tri úseky. V tabuľke je dĺžka každého úseku a čas, ktorý na ňom strávili jazdou.',
      ],
      table: {
        header: ['Úsek', 'Dĺžka', 'Čas jazdy'],
        rows: legs.map((l, i) => [`${i + 1}. úsek: ${route[i]}`, fmtUnit(l.km, 'km'), duration(l.min)]),
      },
      tasks: [
        {
          prompt: `Akou priemernou rýchlosťou išli žiaci na ${asked + 1}. úseku? Výsledok uveď v km/h.`,
          correct: kmh(leg.v),
          distractors: [Math.round((leg.km / leg.min) * 100) / 100, Math.round((leg.min / leg.km) * 10) / 10, Math.round((leg.km * leg.min) / 60), leg.v + 3, leg.v - 2, leg.v + 5]
            .filter((x) => x > 0 && x !== leg.v)
            .map(kmh),
          explanation:
            `Na ${asked + 1}. úseku prešli ${leg.km} km za ${duration(leg.min)}${leg.min >= 60 ? `, teda za ${leg.min} minút` : ''}. ` +
            `Za 1 minútu prešli ${leg.km} : ${leg.min} km, za hodinu (60 minút) 60-krát viac: ${leg.km} : ${leg.min} · 60 = ${fmtNum(leg.v)} km/h.`,
          commonMistake: `Ak vydelíš kilometre minútami (${leg.km} : ${leg.min}), dostaneš kilometre za minútu, nie za hodinu. Čas najprv premeň na hodiny alebo výsledok vynásob šesťdesiatimi.`,
          difficulty: 2,
          unit: 'km/h',
        },
        {
          prompt: 'Koľko percent dĺžky celej trasy tvorí najdlhší úsek? Výsledok zaokrúhli na celé číslo.',
          correct: fmtPercent(rounded),
          distractors: [Math.round((longest / (total - longest)) * 100), rounded === Math.floor(share) ? rounded + 1 : rounded - 1, Math.round((Math.min(...legs.map((l) => l.km)) / total) * 100), longest, 33, rounded + 5]
            .filter((x) => x > 0 && x !== rounded)
            .map(fmtPercent),
          explanation:
            `Celá trasa meria ${legs.map((l) => l.km).join(' + ')} = ${total} km, najdlhší úsek ${longest} km. ` +
            `${longest} : ${total} · 100 ≐ ${fmtNum(Math.round(share * 10) / 10)} %, po zaokrúhlení ${fmtPercent(rounded)}.`,
          commonMistake: `Najdlhší úsek sa porovnáva s celou trasou (${total} km), nie so zvyškom trasy. Základom percent je vždy celok.`,
          difficulty: 3,
          unit: '%',
        },
        {
          prompt: `Po prvom aj po druhom úseku si žiaci urobili prestávku, každá trvala ${pause} minút. Koľko minút uplynulo od odchodu zo školy po návrat do školy?`,
          correct: minutes(whole),
          distractors: [riding, riding + pause, hundred(legs[0].min) + hundred(legs[1].min) + hundred(legs[2].min) + 2 * pause, whole + pause, whole - 10, whole + 20]
            .filter((x) => x > 0 && x !== whole)
            .map(minutes),
          explanation:
            `Časy jazdy v minútach: ${legs.map((l) => l.min).join(' + ')} = ${riding} minút (1 h = 60 min). ` +
            `Dve prestávky: 2 · ${pause} = ${2 * pause} minút. Spolu ${riding} + ${2 * pause} = ${whole} minút.`,
          commonMistake: `Hodina má 60 minút, nie 100: ${duration(overHour.min)} je ${overHour.min} minút, nie ${hundred(overHour.min)}. A prestávky boli dve.`,
          difficulty: 2,
          unit: 'min',
        },
      ],
    };
  },
};
