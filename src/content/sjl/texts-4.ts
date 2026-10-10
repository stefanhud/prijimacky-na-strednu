import type { ReadingText } from '../types';

const ids = (prefix: string) => Array.from({ length: 7 }, (_, i) => `sjl-${prefix}-${i + 1}`);

/**
 * Fourth set (2026-10-10): longer texts in the style of the real test – a vecný text with a chart,
 * a timeline with life dates (facts checked in two sources, see factSources) and a modern prose
 * excerpt. The chart data are illustrative; everything else in the water text is general advice.
 */
export const TEXTS_4: ReadingText[] = [
  {
    // Own vecný text with an illustrative chart (like the first text of the real test).
    id: 'voda',
    title: 'Voda z kohútika',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'Každé ráno otočíme kohútikom a voda tečie. Málokto si však uvedomí, koľko jej počas dňa minie. Graf ukazuje, na čo spotrebuje vodu jeden človek v bežnej domácnosti za jeden deň.',
      'Najviac vody spotrebujeme v kúpeľni. Kúpeľ vo vani pritom minie oveľa viac vody ako krátka sprcha. Veľa vody odtečie aj zbytočne: pri umývaní zubov pod tečúcou vodou môže za dve minúty pretiecť vyše desať litrov a kvapkajúci kohútik dokáže za rok premrhať tisíce litrov.',
      'Šetriť sa dá jednoducho. Počas umývania zubov zatvor kohútik, namiesto kúpeľa sa osprchuj a práčku či umývačku riadu zapínaj, až keď je plná. Dažďovou vodou zo suda môžeš polievať záhradu. Koľko vody minie celá rodina, ukáže vodomer. Ak doma niečo kvapká, povedz to dospelým – vymeniť tesnenie často trvá len pár minút.',
      'Pitná voda nie je samozrejmosť. Kým my ňou splachujeme záchod, mnohí ľudia na svete musia po vodu chodiť každý deň ďaleko od domova.',
    ],
    chart: {
      title: 'Spotreba vody na jedného človeka za deň (v litroch, ilustračné údaje)',
      bars: [
        { label: 'sprchovanie a kúpanie', value: 28 },
        { label: 'splachovanie záchoda', value: 22 },
        { label: 'pranie', value: 10 },
        { label: 'upratovanie a iné', value: 9 },
        { label: 'umývanie riadu', value: 7 },
        { label: 'varenie a pitie', value: 4 },
      ],
    },
    taskIds: ids('voda'),
  },
  {
    // Own vecný text: a timeline with life dates (the real test likes „Kto sa dožil…?“).
    id: 'bicykel',
    title: 'Ako sa bicykel naučil jazdiť',
    genre: 'vecny',
    source: { kind: 'own' },
    factSources: [
      'https://en.wikipedia.org/wiki/History_of_the_bicycle (a články Karl Drais, John Kemp Starley, John Boyd Dunlop, 1903 Tour de France)',
      'https://collection.sciencemuseumgroup.org.uk/objects/co25833/rover-safety-bicycle-1885 a https://www.gracesguide.co.uk/John_Kemp_Starley',
    ],
    body: [
      'Bicykel dnes poznáme ako rýchly a pohodlný dopravný prostriedok. Kým však dostal dnešnú podobu, prešiel dlhú cestu.',
      '1817 – Nemecký vynálezca Karl Drais (1785 – 1851) predstavil v Mannheime bežecký stroj z dreva. Nemal pedále – jazdec sedel na sedadle a odrážal sa nohami od zeme.',
      '60. roky 19. storočia – V Paríži pripevnili pedále priamo na predné koleso. Takýto bicykel sa volal velocipéd a na kamenných cestách sa na ňom jazdec poriadne natriasol.',
      '70. roky 19. storočia – Aby bicykel išiel rýchlejšie, predné koleso sa zväčšovalo, až malo priemer vyše jedného metra. Jazdec sedel vysoko nad zemou a pád z takého bicykla býval nebezpečný.',
      '1885 – Angličan John Kemp Starley (1855 – 1901) zostrojil takzvaný bezpečný bicykel. Mal dve rovnako veľké kolesá a reťaz, ktorá poháňala zadné koleso. Jazdec sedel nízko a v prípade potreby sa mohol nohami zaprieť o zem.',
      '1888 – Škótsky zverolekár John Boyd Dunlop (1840 – 1921) si dal patentovať nafukovaciu pneumatiku. Vyvinul ju pre trojkolku svojho syna, aby sa mu po hrboľatom dvore jazdilo pohodlnejšie.',
      '1903 – Uskutočnil sa prvý ročník pretekov Tour de France.',
      '80. roky 20. storočia – Začali sa vo veľkom vyrábať horské bicykle so silnejšími pneumatikami a viacerými prevodmi.',
      'Dnes – Po cestách jazdí čoraz viac elektrobicyklov, ktorým pri šliapaní pomáha malý motor.',
    ],
    taskIds: ids('bicykel'),
  },
  {
    // Own prose, er-forma, with dialogue – like the novel excerpt of the real test.
    id: 'hvezdaren',
    title: 'Slečna trpezlivá',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Hvezdáreň na kopci nad mestom otvárali pre verejnosť len raz za mesiac. Ninka tam v piatok prišla prvá, pol hodiny pred ôsmou, a celý ten čas prešľapovala pred zamknutými dverami.',
      'Napokon ich otvoril starší pán v hrubom svetri. Volal sa Gašpar a nebo tu pozoroval už štyridsať rokov. „Dnes nič neuvidíme,“ zahundral a ukázal na oblohu. Od západu sa valili mraky ťažké ako mokré periny.',
      '„Ja počkám,“ povedala Ninka.',
      'Pán Gašpar pokrčil plecami a pustil ju dnu. Pod kupolou bolo chladno a voňalo to strojovým olejom. Uprostred stál ďalekohľad – dlhý, biely a trochu ošúchaný ako starý delfín vytiahnutý na breh. Kým čakali, pán Gašpar jej rozprával o hviezdach, ktoré už dávno nežiaria, hoci ich svetlo k nám stále letí. Ninka počúvala a na mraky celkom zabudla.',
      'Okolo desiatej sa obloha zrazu roztrhla. Pán Gašpar bez slova pootočil kupolou, chvíľu krútil kolieskami a potom ustúpil od okuláru.',
      '„Nech sa páči, slečna trpezlivá.“',
      'Ninka priložila oko k ďalekohľadu. V tme sa vznášala malá žltkastá guľa obtočená prstencom. Vyzerala ako klobúk, ktorý niekto zabudol vo vesmíre.',
      '„To je naozaj Saturn?“ vydýchla.',
      '„Naozaj. Svetlo z neho k nám letelo vyše hodinu,“ povedal pán Gašpar a prvýkrát za celý večer sa usmial.',
      'Domov išla Ninka pešo, hoci autobus ešte premával. Chcela mať nad hlavou oblohu čo najdlhšie.',
    ],
    taskIds: ids('hvezdaren'),
  },
];
