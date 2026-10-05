import type { ReadingText } from '../types';

const ids = (prefix: string) => Array.from({ length: 7 }, (_, i) => `sjl-${prefix}-${i + 1}`);

/**
 * Public-domain excerpts (authors died 1955 or earlier), taken from old printed editions scanned in
 * the Digitálna knižnica SNK (dikda.snk.sk) and proofread against the page images – never from
 * modern editions, whose editors' changes may have their own rights. We adjust only spelling that
 * has changed since (boly → boli, sobrala → zobrala, jich → ich) and, in prose, commas before
 * „a“ and „ako“; old words stay and are explained in the notes. Each `edition` says what changed.
 */
export const PUBLIC_DOMAIN_TEXTS: ReadingText[] = [
  {
    id: 'sol-nad-zlato',
    title: 'Soľ nad zlato (úryvok)',
    genre: 'umelecky',
    source: {
      kind: 'public-domain',
      author: 'Pavol Dobšinský',
      yearOfDeath: 1885,
      work: 'Soľ nad zlato (Prostonárodné slovenské povesti)',
      edition:
        'Prostonárodné slovenské povesti. Usporiadal Pavol Dobšinský. Tretie vydanie, zošit 3. Turčiansky Sv. Martin: Kníhtlačiarsky účastinársky spolok, 1910, s. 22 – 24 (Digitálna knižnica SNK, uuid:8070d718-269d-42dd-b43e-cffea461494d). Upravené: boly → boli, slably → slabli, rozkríkly → rozkríkli, sobrala → zobrala, s očú → z očú, čiarky pred „a“ a „ako“, pomlčky.',
    },
    body: [
      'Jeden kráľ mal tri dievky, ktoré si varoval ako oči v hlave. Keď mu už údy slabli a hlava sniežkom pripadala, často mu prichádzalo na um, ktorá by z jeho troch dievok po jeho smrti kráľovnou byť mala. Ťažko mu bolo voliť medzi nimi, lebo všetky boli driečne a všetky rovnako rád mal. Konečne mu prišlo na rozum, aby tú ustanovil za kráľovnú, ktorá by ho najradšej mala. Zavolal svoje dievky pred seba a takto im vravel: „Dievky moje, starý som, vidíte, a neznám, či dlho ešte budem s vami. Chcem tedy ustanoviť, ktorá z vás po mojej smrti bude kráľovnou. Skôr by som však rád vedieť, dievky moje, ako ma ktorá ľúbite. – Nuž, dcéra najstaršia, povedz ty najprv, ako ľúbiš svojho otca?“',
      '„Eh, otče môj, milší ste mi nad zlato!“ odpovedala najstaršia dcéra a otcovi pekne pobozkala ruku.',
      '„No, dobre; a ty, stredná, akože ty ľúbiš svojho otca?“',
      '„Jaj, otče môj drahý, ja vás ľúbim ako môj vienok zelený!“ riekla tá stredná a ovíjala sa otcovi okolo hrdla.',
      '„No, dobre; – a ty, dcérka najmladšia, akože ty mňa ľúbiš?“',
      '„Ja, tatuško, ľúbim si vás ako soľ!“ povedala Maruška a pozrela milo na otca.',
      '„Eh, ty naničhodnica, či ty otca len za toľko máš ako soľ?“ rozkríkli sa na ňu staršie sestry.',
      '„Veru ľúbim si ho tak ako tú soľ!“ prisvedčila Maruška ešte raz a ešte ľúbeznejšie pozrela na otca.',
      'Ale ani u otca nezdolala nič. Otec rozhneval sa náramne, že či dieťa len za toľko má mať vlastného otca ako tú márnu soľ, ktorú každý medzi prsty berie a rozsýpa. „Iď, iď mi z očú!“ okríkol sa na ňu, „keď si ma za viac nevážiš, len ako soľ! Až nastanú také časy, že bude soľ viacej platiť ako zlato, potom sa ohlás – budeš kráľovnou.“',
      'Maruška od ľútosti ani slova preriecť nemohla, keď otec jej lásku takto zaznával. Zvyklá bola otcovo slovo navlas poslúchnuť a vedela, že by sa neobstála pred sestrami viac v dome: nuž zobrala svoje hábky a pobrala sa preč. Dala sa cez hory a doly, až prišla ďaleko do tmavého lesa.',
    ],
    notes: [
      'varovať – chrániť, strážiť; údy – ruky a nohy; driečne – pekné, urastené',
      'neznám – neviem; tedy – teda',
      'vienok – venček z kvetov, ktorý nosili slobodné dievčatá',
      'nezdolala nič – nič nedosiahla; iď – choď; zaznávať – nevážiť si, podceňovať',
      'neobstála by sa – nevydržala by; hábky – šaty a veci',
    ],
    taskIds: ids('sol-nad-zlato'),
  },
  {
    id: 'dvaja-bratia',
    title: 'Dvaja bratia (úryvok)',
    genre: 'umelecky',
    source: {
      kind: 'public-domain',
      author: 'Ľudmila Podjavorinská',
      yearOfDeath: 1951,
      work: 'Dvaja bratia',
      edition:
        'Dvaja bratia. Nešťastie – pôvodcom šťastia. Dve rozprávky. Turčiansky Sv. Martin: J. Gašparík, 1909, s. 3 – 5 (Digitálna knižnica SNK, uuid:2cde5ccf-05f0-405b-b85a-46033801bd4e). Upravené: zostaly → zostali, zvalily → zvalili, míňaly → míňali, súsedného → susedného, čiarka pred „a“, pomlčky; vynechaná časť je označená […].',
    },
    body: [
      'Do závodského mlyna zavítala smrť dva razy jedno za druhým. Sotva uplynul mesiac, čo starý mlynár Krúžok odobral sa na večnosť, už zase rozstonala sa vdova Krúžková a po krátkej chorobe i ona odobrala sa za ním. V dobrom chýre stojací mlyn a pekné poľnosti zostali dvom synom, ktorí boli v tom veku, kde vyživí sa človek i sám, keď len je zdravý a má chuť k práci. Starší, Miško, mal už osemadvadsať rokov, Jurko, len čo bol vyzliekol vojenský kabát. Všetky starosti hospodárske zvalili sa teraz na mladých mlynárov.',
      '[…]',
      'Jurko častejšie zašiel si medzi mládež, rád si zatancoval, zažartoval, ale predsa tak veľmi nepáčilo sa mu žiadne dievča v dedine, že by pomýšľal na ženbu.',
      'Miško zase nechodil nikde, ani nestaval sa do radu mládencov, súc o veľa rozvažitejší. Jeho najmilšou zábavou bolo čítanie poučných kníh a časopisov.',
      'Ešte i za života rodičov, v deň nedeľný, vyšiel si do sádku s knihou v ruke a zasadol si na breh potoka, ktorý tadiaľto preletujúc padal na mlynské koleso. Miško vždy vravieval, že je tam najtichšie a že tam môže pokojne zahrúžiť sa do čítania; ale často stalo sa, že kniha spočívala neroztvorená v tráve, a on, o nízky plôtok opretý, upreno zieral do susedného sádku, prináležajúceho vdove po kováčovi Svoreňovi a jej dcére Betke. Betka – obyčajne v nedeľu – zašla si do sádku s vyšívaním alebo tiež s knihou v ruke, a kto by im mal za zlé, že náhodou oba na čítanie zabudli?',
      'Dakedy prišla i matka Betkina a za milého rozhovoru míňali sa sviatočné hodiny, ani sami nevedeli, ako.',
      'Betka bola driečna, vysoká, štíhla, mala jemnú, trochu bľadučkú tvár a jasné modré oči, v ktorých Miškovi žiarilo toľko úprimnej vrelosti a nežného citu, že bolo mu až akosi divno z toho…',
    ],
    notes: [
      'poľnosti – polia; vyzliekol vojenský kabát – vrátil sa z vojenskej služby',
      'súc rozvažitejší – keďže bol rozvážnejší, rozumnejší',
      'sádok – malý sad, záhrada s ovocnými stromami; zahrúžiť sa – zahĺbiť sa',
      'upreno zieral – uprene hľadel; prináležajúci – patriaci; driečna – pekná, urastená',
    ],
    taskIds: ids('dvaja-bratia'),
  },
  {
    id: 'smrt-janosikova',
    title: 'Smrť Jánošíkova (úryvok z úvodu)',
    genre: 'umelecky',
    source: {
      kind: 'public-domain',
      author: 'Ján Botto',
      yearOfDeath: 1881,
      work: 'Smrť Jánošíkova',
      edition:
        'Smrť Jánošíkova, Margita a Besná. Vybrané slovenské spisy I. Zvolen: Kníhtlačiareň Eduarda Bertana, 1908, s. 7 – 8 (Digitálna knižnica SNK, uuid:054718d9-7a64-4211-b8fe-bad26430aa1c). Upravené: jich → ich, pomlčky; doplnené úvodzovky na začiatku úryvku. Interpunkcia veršov je pôvodná. Úvodnú vetu v zátvorke sme pripísali my.',
    },
    body: [
      '(Úryvok z úvodu básne. Básnik oslovuje svoje city ako svoje deti. Tie mu odpovedajú, že pôjdu do slovenských hôr za zbojníkmi, a opisujú ich.)',
      '„Neboj sa, mamko! dobrí to ľudia,\nbárs sa ich ten svet aj bojí;\nkeď aj v zápale časom poblúdia,\nkrajšie to, než hniť v pokoji.',
      'Nesúď ich! Čistá duša ich mladá –\nbárs aj zbroj krvou zfŕkaná.\nMladosť každého objíme rada,\nkremä hada a tyrana.',
      'Nehaň ich! To nie rytieri draví\nkrajov, kde slnko zachodí;\nto nie východu vzteklé ohavy:\nto voľné deti prírody.',
      'Hrdí, jak ten ich Kriváň vysoký;\nveselí, jak jarnie pole;\nsmelí, jak tie ich hôrne potoky –\na jak vetor svojej vôle.“',
    ],
    notes: [
      'bárs – hoci; v zápale – v nadšení; zbroj – zbraň; zfŕkaná – postriekaná',
      'kremä – okrem; nehaň – nehovor o nich zle; vzteklé ohavy – zúrivé obludy',
      'jak – ako; jarnie – jarné; hôrne – horské; vetor – vietor',
      'Kriváň – vrch vo Vysokých Tatrách, symbol Slovenska',
    ],
    taskIds: ids('smrt-janosikova'),
  },
];
