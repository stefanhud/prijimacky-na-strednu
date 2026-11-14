import { fmtMoney, fmtNum, fmtPercent } from '../../format';
import { TEACHERS_NOM } from '../../forms';
import { retry } from '../template';
import type { MathSet } from './set';

/** Groups in the nominative, written out: the numeral and the noun change with the count. */
export const ADULTS: Record<number, string> = { 2: 'dvaja dospelí', 3: 'traja dospelí', 4: 'štyria dospelí' };
export const CHILDREN: Record<number, string> = { 3: 'tri deti', 4: 'štyri deti', 5: 'päť detí', 6: 'šesť detí' };

/**
 * The price list of public skating at an ice rink: weekend and weekday tickets for adults and
 * children, and a family ticket for the weekend. The tasks ask for the price for a group on a
 * weekday, the saving with the family ticket and the price for a school class with a group
 * discount.
 */
export const klzisko: MathSet = {
  id: 'zadanie-klzisko',
  title: 'Klzisko',
  about: 'cenník vstupeniek na verejné korčuľovanie',
  params:
    'víkend: dospelý 5–8 €, dieťa o 1,50–2 € menej; pracovný deň o 1–1,50 € a o 0,50–1 € menej; rodinná víkendová vstupenka o 2–4 € lacnejšia ako štyri samostatné; trieda 21–28 žiakov s dvoma učiteľmi, zľava 10–20 %',
  constraints: 'cena pre triedu po zľave vychádza v celých centoch; rodinná vstupenka je vždy lacnejšia ako štyri samostatné; skupina v prvej úlohe má najviac 10 osôb, zľava sa jej netýka',
  mistakes:
    'skupina: víkendové ceny namiesto cien v pracovný deň, zamenené ceny pre dospelých a deti; rodinná vstupenka: cena rodinnej vstupenky namiesto úspory, ceny v pracovný deň; trieda: cena bez zľavy, učitelia za detskú cenu, víkendové ceny',
  tasks: [
    { topic: 'zavislosti', title: 'cena pre skupinu v pracovný deň' },
    { topic: 'zavislosti', title: 'úspora s rodinnou vstupenkou' },
    { topic: 'percenta', title: 'cena pre triedu so zľavou' },
  ],
  build(rng) {
    // All prices in cents: A, K at the weekend, a, k on a weekday.
    const { A, K, a, k, family, pupils, discount } = retry(() => {
      const A = rng.int(5, 8) * 100;
      const K = A - rng.pick([150, 200]);
      const a = A - rng.pick([100, 150]);
      const k = K - rng.pick([50, 100]);
      const family = 2 * A + 2 * K - rng.int(2, 4) * 100;
      const pupils = rng.int(21, 28);
      const discount = rng.pick([10, 15, 20]);
      return ((pupils * k + 2 * a) * (100 - discount)) % 100 === 0 ? { A, K, a, k, family, pupils, discount } : null;
    });
    const adults = rng.int(2, 4);
    const children = rng.int(3, 6);
    const group = adults * a + children * k;
    const saving = 2 * A + 2 * K - family;
    const classFull = pupils * k + 2 * a;
    const classPaid = (classFull * (100 - discount)) / 100;

    const eur = (cents: number) => fmtMoney(cents / 100);
    const n = (cents: number) => fmtNum(cents / 100, 2);
    return {
      body: [
        `V tabuľke je cenník verejného korčuľovania na zimnom štadióne. Rodinná víkendová vstupenka pre dvoch dospelých a dve deti stojí ${eur(family)}.`,
        `Skupiny s viac ako 20 osobami majú zľavu ${fmtPercent(discount)} z celkovej ceny vstupeniek.`,
      ],
      table: {
        header: ['Vstupenka', 'Dospelý', 'Dieťa'],
        rows: [
          ['víkend', eur(A), eur(K)],
          ['pracovný deň', eur(a), eur(k)],
        ],
      },
      tasks: [
        {
          prompt: `Na klzisko prídu v pracovný deň ${ADULTS[adults]} a ${CHILDREN[children]}. Koľko eur zaplatia za vstupenky?`,
          correct: eur(group),
          distractors: [adults * A + children * K, adults * k + children * a, (adults + children) * a, a + k, group + k, group - a].filter((x) => x > 0 && x !== group).map(eur),
          explanation: `V pracovný deň stojí vstupenka pre dospelého ${eur(a)} a pre dieťa ${eur(k)}. Dospelí: ${adults} · ${n(a)} = ${eur(adults * a)}, deti: ${children} · ${n(k)} = ${eur(children * k)}. Spolu ${eur(group)}.`,
          commonMistake: `Prídu v pracovný deň, platia teda ceny z druhého riadka tabuľky. S víkendovými cenami by vyšlo ${eur(adults * A + children * K)}.`,
          difficulty: 2,
          unit: '€',
        },
        {
          prompt: 'O koľko eur menej zaplatí rodina (dvaja dospelí a dve deti) za rodinnú víkendovú vstupenku ako za štyri samostatné víkendové vstupenky?',
          correct: eur(saving),
          distractors: [family, 2 * A + 2 * K, 2 * a + 2 * k, 2 * A + 2 * K - (2 * a + 2 * k), saving + 100, saving + 200, saving + 50].filter((x) => x > 0 && x !== saving).map(eur),
          explanation: `Štyri samostatné víkendové vstupenky stoja 2 · ${n(A)} + 2 · ${n(K)} = ${eur(2 * A + 2 * K)}. Rodinná vstupenka stojí ${eur(family)}. Rozdiel: ${n(2 * A + 2 * K)} − ${n(family)} = ${eur(saving)}.`,
          commonMistake: `${eur(family)} je cena rodinnej vstupenky. Otázka sa pýta, o koľko je lacnejšia – porovnaj ju s cenou dvoch víkendových vstupeniek pre dospelých a dvoch detských.`,
          difficulty: 2,
          unit: '€',
        },
        {
          prompt: `Trieda 9. B príde na klzisko v pracovný deň: ${pupils} žiakov a ${TEACHERS_NOM[2]}. Žiaci platia detskú vstupenku, učitelia vstupenku pre dospelých. Koľko eur zaplatia spolu po zľave pre skupiny?`,
          correct: eur(classPaid),
          distractors: [classFull, ((pupils + 2) * k * (100 - discount)) / 100, ((pupils * K + 2 * A) * (100 - discount)) / 100, (classFull * discount) / 100, classPaid + 500, classPaid - 300]
            .map((x) => Math.round(x))
            .filter((x) => x > 0 && x !== classPaid)
            .map(eur),
          explanation:
            `Žiaci: ${pupils} · ${n(k)} = ${eur(pupils * k)}, učitelia: 2 · ${n(a)} = ${eur(2 * a)}, spolu ${eur(classFull)}. ` +
            `Je ich ${pupils + 2}, teda viac ako 20, a majú zľavu ${fmtPercent(discount)} – zaplatia ${fmtNum(100 - discount)} % sumy: ${n(classFull)} · ${fmtNum((100 - discount) / 100)} = ${eur(classPaid)}.`,
          commonMistake: `${eur(classFull)} je cena bez zľavy. Skupina má ${pupils + 2} osôb, preto sa z tejto sumy odpočíta ${fmtPercent(discount)}.`,
          difficulty: 3,
          unit: '€',
        },
      ],
    };
  },
};
