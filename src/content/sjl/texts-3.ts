import type { ReadingText } from '../types';

const ids = (prefix: string) => Array.from({ length: 7 }, (_, i) => `sjl-${prefix}-${i + 1}`);

/**
 * Third set of 10 own reading texts (2026-10-06): 4 nesúvislé, 3 vecné, 3 umelecké, so more mock
 * tests can be built before a text repeats (every test needs a vecný or nesúvislý text).
 * All places, people, events, prices and numbers are made up; the bird-box guide gives only
 * common practical advice.
 */
export const TEXTS_3: ReadingText[] = [
  {
    // Own nesúvislý text: train timetable with notes.
    id: 'vlak',
    title: 'Cestovný poriadok: Lipovo – Bystrica',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: [
      'Osobné vlaky (Os) zastavujú na všetkých staniciach, rýchliky (R) len v Lipove, Hôrke a Bystrici. Cestovný poriadok platí od 13. decembra 2026.',
    ],
    // Train names with a non-breaking space, so they stay on one line in a narrow table.
    table: {
      header: ['Vlak', 'Odchod z Lipova', 'Príchod do Bystrice', 'Premáva'],
      rows: [
        ['Os 4401', '5.42', '6.38', 'v pracovné dni'],
        ['R 611', '6.15', '6.52', 'denne'],
        ['Os 4403', '7.10', '8.06', 'denne'],
        ['Os 4405', '9.40', '10.36', 'v pracovné dni'],
        ['R 613', '12.15', '12.52', 'denne'],
        ['Os 4407', '15.20', '16.16', 'v sobotu a v nedeľu'],
      ],
    },
    notes: [
      'V Hôrke majú všetky vlaky prestup na autobus do Zlatej doliny.',
      'Cestovný lístok si kúp pred cestou v pokladnici alebo v aplikácii. Vo vlaku stojí lístok o 1 € viac.',
    ],
    taskIds: ids('vlak'),
  },
  {
    // Own nesúvislý text: bar chart of school library loans.
    id: 'kniznica',
    title: 'Výpožičky v školskej knižnici',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: ['Školská knižnica ZŠ Lipová sleduje, koľko kníh si žiaci požičali v jednotlivých mesiacoch prvého polroka.'],
    chart: {
      title: 'Počet požičaných kníh',
      bars: [
        { label: 'september', value: 64 },
        { label: 'október', value: 92 },
        { label: 'november', value: 118 },
        { label: 'december', value: 47 },
        { label: 'január', value: 85 },
      ],
    },
    notes: [
      'V decembri bola knižnica od 18. decembra zatvorená pre vianočné prázdniny.',
      'V novembri sa v škole konal Týždeň čítania s besedou so spisovateľkou.',
    ],
    taskIds: ids('kniznica'),
  },
  {
    // Own nesúvislý text: school lunch menu.
    id: 'jedalen',
    title: 'Jedálny lístok – školská jedáleň',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: [
      'Týždeň od 9. novembra. Obedy sa vydávajú od 11.30 do 14.00. Obed môžeš odhlásiť najneskôr do 14.00 predchádzajúceho dňa na webovej stránke jedálne.',
    ],
    table: {
      header: ['Deň', 'Polievka', 'Hlavné jedlo'],
      rows: [
        ['pondelok', 'hrachová', 'kurací rezeň, zemiaková kaša'],
        ['utorok', 'paradajková', 'špagety s bolonskou omáčkou'],
        ['streda', 'zeleninová', 'šošovica na kyslo, vajce, chlieb'],
        ['štvrtok', 'slepačí vývar', 'bravčové mäso, ryža'],
        ['piatok', 'fazuľová', 'buchty s lekvárom'],
      ],
    },
    notes: ['Cena obeda pre žiakov 2. stupňa: 2,30 €.', 'K obedu sa každý deň podáva čaj alebo voda.', 'Zmena jedálneho lístka vyhradená.'],
    taskIds: ids('jedalen'),
  },
  {
    // Own nesúvislý text: leaflet for a paper collection.
    id: 'zber',
    title: 'Leták: Veľký zber papiera',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: [
      'Žiacka rada ZŠ Lipová vyhlasuje',
      'VEĽKÝ ZBER PAPIERA',
      'Kedy: od pondelka 16. novembra do piatka 20. novembra, vždy od 7.15 do 7.50\nKde: kontajner pri zadnom vchode do školy',
      'Čo zbierame: noviny, časopisy, kartón, staré zošity\nČo nezbierame: papierové vreckovky, mastný papier od pizze, nápojové kartóny',
      'Papier prines zviazaný špagátom alebo v papierovej krabici. Každý balík pri kontajneri odvážime a zapíšeme ho triede.',
      'Trieda, ktorá nazbiera najviac kilogramov papiera, vyhrá výlet do zábavného parku. Peniaze za papier pôjdu na nové lavičky na školský dvor.',
    ],
    taskIds: ids('zber'),
  },
  {
    // Own vecný text: article in the school magazine (publicistický štýl, ends with an opinion).
    id: 'robotici',
    title: 'Naši robotici sú druhí v kraji',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'V sobotu 7. novembra sa v Bystrici konalo krajské kolo súťaže Robobludisko. Zo 14 tímov sa naše družstvo – Tomáš Hraško, Nina Šefčíková a Adam Lukáč z 9. B – umiestnilo na druhom mieste.',
      'Úlohou tímov bolo postaviť a naprogramovať robota, ktorý za tri minúty prejde bludiskom a cestou zozbiera čo najviac farebných kociek. Robot z našej školy zozbieral jedenásť kociek, víťazný tím z Hôrky o jednu viac.',
      '„Najťažšie bolo naučiť robota, aby sa nezasekol v rohu bludiska,“ povedal Tomáš. „Dva týždne sme to skúšali každý deň po vyučovaní.“ Tím viedla pani učiteľka informatiky Eva Mrázová.',
      'Myslím si, že naši robotici predviedli skvelý výkon a zaslúžia si veľkú pochvalu. Vďaka druhému miestu postupujú do celoslovenského finále, ktoré bude v marci v Žiline. Budeme im držať palce!',
      'Lea Kováčová, 8. A',
    ],
    taskIds: ids('robotici'),
  },
  {
    // Own vecný text: a pupil's review of a made-up book (facts and opinions).
    id: 'recenzia',
    title: 'Recenzia: Leto, keď zmizol pes',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'Kniha Leto, keď zmizol pes od autorky Hany Lesnej rozpráva o dvanásťročnom Matúšovi, ktorý trávi prázdniny u starých rodičov v malej dedine. Na tretí deň mu zmizne pes Bobík a Matúš ho s novými kamarátmi hľadá po celom okolí.',
      'Kniha má 168 strán a je rozdelená do dvanástich kapitol. Na konci každej kapitoly je kresba ilustrátora Juraja Kuba.',
      'Podľa mňa je najsilnejšou stránkou knihy humor. Pri Matúšových nápadoch, ako chytiť zlodeja psov, som sa nahlas smiala. Trochu ma sklamal koniec, ktorý som uhádla už v polovici knihy.',
      'Napriek tomu knihu odporúčam každému, kto má rád dobrodružné príbehy s veselými postavami. Prečítate ju za dva večery.',
      'Sofia, 9. A',
    ],
    taskIds: ids('recenzia'),
  },
  {
    // Own vecný text: a how-to (návod) with numbered steps.
    id: 'budka',
    title: 'Ako vyrobiť vtáčiu búdku',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'Búdku pre sýkorky zvládneš vyrobiť za jedno popoludnie. Potrebuješ neohobľovanú dosku hrubú 2 cm, klince, kladivo, pílku, vŕtačku a pásik gumy. Pri pílení a vŕtaní ti musí pomáhať dospelý.',
      '1. Z dosky vyrež šesť dielov: prednú a zadnú stenu, dve bočné steny, dno a strechu.\n2. Do prednej steny vyvŕtaj otvor s priemerom 3 cm. Väčší otvor nerob – dnu by sa dostali väčšie vtáky alebo kuny.\n3. Steny a dno spoj klincami. Na dne vyvŕtaj dva malé otvory, aby mohla odtiecť voda.\n4. Strechu pripevni pásikom gumy ako pántom, aby sa dala na jeseň otvoriť a búdka vyčistiť.\n5. Búdku zaves na strom do výšky 2 až 4 metrov otvorom na východ alebo juhovýchod.',
      'Búdku nenatieraj farbou ani lakom – vtákom by mohol vadiť ich zápach. Vyvesiť ju je najlepšie na jeseň alebo v zime, aby si ju vtáky do jari stihli všimnúť.',
    ],
    taskIds: ids('budka'),
  },
  {
    // Own poem: three stanzas, rhyme ABCB, personification and similes.
    id: 'jesenny-vecer',
    title: 'Jesenný večer',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Jeseň prišla potichu,\nzaklopala na okno,\nvietor fúka po strechách\na v izbe je útulno.',
      'Lístie ako zlaté mince\npadá ticho do trávy,\nstarý gaštan pri studničke\nspieva pieseň únavy.',
      'Na lúke je hmla biela,\nmäkká ako perina,\nslnko skrýva tvár za mrakom,\nnoc sa skoro začína.',
    ],
    taskIds: ids('jesenny-vecer'),
  },
  {
    // Own prose, ja-rozprávanie: the night before the test.
    id: 'pred-testom',
    title: 'Deň pred testom',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Večer pred testom som nemohla zaspať. Ležala som v posteli a v hlave mi skákali vzorce ako žabky v potoku. Čo ak zabudnem, ako sa počíta obsah kruhu? Čo ak sa mi v polovici testu minie pero?',
      'Okolo jedenástej som potichu vyšla do kuchyne. Pri stole sedel otec a lúštil krížovku. „Aj ty nespíš?“ usmial sa. Povedala som mu, že sa bojím. Otec odložil ceruzku a dlho mlčal.',
      '„Vieš, čo mi kedysi povedal dedko?“ ozval sa napokon. „Že strach je ako tieň. Keď sa k nemu otočíš, vždy je menší, ako si myslíš.“ Potom mi uvaril kakao a do zošita s poznámkami, ktorý som mala na stole, napísal: Zvládneš to.',
      'Ráno som si zošit vložila do tašky, hoci som vedela, že ho v teste nebudem môcť otvoriť. Stačilo mi vedieť, že tam je.',
    ],
    taskIds: ids('pred-testom'),
  },
  {
    // Own fable with a moral at the end.
    id: 'veverica',
    title: 'Veverička a vrana',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Na jeseň zbierala veverička orechy od rána do večera. Vrana, ktorá celé dni presedela na konári, sa jej vysmievala: „Prečo sa tak namáhaš? Les je plný jedla, vždy si niečo nájdeš.“',
      'Prišla zima a les zapadol hlbokým snehom. Veverička si v teple dutiny pochutnávala na orechoch. Hladná vrana zaklopala zobákom na jej strom a prosila o kúsok potravy.',
      'Veverička sa nad ňou zľutovala a podelila sa s ňou. „Nabudúce však mysli aj na zimu,“ povedala jej.',
      'Kto si v dobrých časoch neodloží, v zlých sa načaká.',
    ],
    taskIds: ids('veverica'),
  },
];
