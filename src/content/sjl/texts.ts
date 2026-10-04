import type { ReadingText } from '../types';

/**
 * Reading texts. Only own texts or public-domain Slovak originals (author died 1955 or earlier).
 * The SJL mock test unlocks once there are at least 3 texts; each test mixes genres
 * (at least one umelecký and one vecný or nesúvislý text).
 */
export const READING_TEXTS: ReadingText[] = [
  {
    id: 'rano-pod-tatrami',
    title: 'Ráno pod Tatrami',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Keď Ema vystúpila z vlaku, mesto ešte spalo. Nad strechami sa dvíhali Tatry a ich vrcholy sa červenali v prvom slnku ako žeravé uhlíky. Ema si pritiahla batoh a pozrela na hodinky. Autobus do Starého Smokovca odchádzal až o štyridsať minút.',
      '„To ešte stihnem kávu,“ povedala si nahlas, hoci ju nikto nepočul.',
      'Kaviareň oproti stanici však bola zatvorená. Na dverách visel lístok: Otvárame o 7.00. Bolo 6.25. Ema si sadla na lavičku a vytiahla mapu. Chodník z Hrebienka viedol popri vodopádoch až k chate. Cesta mala trvať tri hodiny, no starý otec vždy tvrdil, že kto sa v horách ponáhľa, ten nič neuvidí.',
      'Vietor priniesol vôňu ihličia. Ema zavrela oči a prvýkrát po dlhých týždňoch sa usmiala.',
    ],
    taskIds: ['sjl-rano-1', 'sjl-rano-2', 'sjl-rano-3', 'sjl-rano-4', 'sjl-rano-5', 'sjl-rano-6', 'sjl-rano-7'],
  },
  {
    // Vecný (publicistický) text. The school and the people are made up, so there are no real facts to verify.
    id: 'strecha',
    title: 'Na streche rastú paradajky',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'Ešte vlani bola strecha telocvične jednej prešovskej základnej školy len prázdnou sivou plochou, kam chodil iba údržbár. Dnes na nej stojí dvanásť vyvýšených záhonov, sud na dažďovú vodu a malý skleník. Nápad vznikol na hodine biológie. „Učili sme sa, odkiaľ sa berie jedlo, a zistili sme, že väčšina z nás nikdy nevidela rásť mrkvu,“ hovorí deviatačka Natália.',
      'Žiaci najprv museli presvedčiť vedenie školy. Spolu s učiteľkou pripravili projekt, v ktorom vypočítali, koľko bude záhrada stáť a kto sa o ňu bude starať. Peniaze napokon získali z grantu mesta a z jarmoku, na ktorom predávali vlastné koláče. Statik potvrdil, že strecha unesie aj ťažké vrecia so zeminou.',
      'Prvá úroda prekvapila všetkých. Okrem paradajok a reďkoviek vypestovali aj bylinky, ktoré teraz používa školská jedáleň. „Bazalka z našej strechy je najlepšia v meste,“ smeje sa kuchárka pani Hrušková.',
      'Cez leto sa o záhony starajú žiaci podľa rozpisu, každý týždeň iná dvojica. Najväčšou výzvou je podľa nich polievanie počas horúčav. Na budúci rok preto chcú zaviesť kvapkovú závlahu. Riaditeľ školy tvrdí, že projekt naučil deti viac než ktorákoľvek učebnica.',
    ],
    taskIds: ['sjl-strecha-1', 'sjl-strecha-2', 'sjl-strecha-3', 'sjl-strecha-4', 'sjl-strecha-5', 'sjl-strecha-6', 'sjl-strecha-7'],
  },
  {
    // Own poem (lyrika): striedavý rým ABAB, anafora, personifikácia, epiteton, básnická otázka.
    id: 'koniec-leta',
    title: 'Koniec leta',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Ešte včera leto spievalo,\nspievali vtáci, šumel les,\nslnko sa nám do okien smialo –\nkam sa to všetko stratilo dnes?',
      'Už jeseň klope na okná,\nuž hmla sa vlečie nad strechami,\nuž voda v potoku je studená\na lavičky sú v parku samy.',
      'Nesmúť – aj jeseň vie byť krásna,\nkeď javor zlatým plameňom horí,\nkeď každá noc je hviezdna, jasná\na vietor šepká o mori.',
    ],
    taskIds: ['sjl-leto-1', 'sjl-leto-2', 'sjl-leto-3', 'sjl-leto-4', 'sjl-leto-5', 'sjl-leto-6', 'sjl-leto-7'],
  },
  {
    // Nesúvislý text (tabuľka). Made-up but realistic data.
    id: 'kruzky',
    title: 'Krúžky v centre voľného času',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: ['Ponuka krúžkov na zimný polrok. Prihlášky odovzdaj do 30. septembra v kancelárii centra. Poplatok sa platí naraz za celý polrok.'],
    table: {
      header: ['Krúžok', 'Kedy', 'Kde', 'Poplatok'],
      rows: [
        ['Robotika', 'pondelok 14.00 – 15.30', 'učebňa 12', '40 €'],
        ['Keramika', 'pondelok 15.00 – 16.30', 'dielňa', '35 €'],
        ['Volejbal', 'utorok 16.00 – 17.30', 'telocvičňa', '25 €'],
        ['Divadelný krúžok', 'streda 14.30 – 16.00', 'sála', '20 €'],
        ['Šach', 'štvrtok 15.00 – 16.00', 'učebňa 12', '15 €'],
        ['Gitara', 'štvrtok 16.15 – 17.45', 'hudobná miestnosť', '45 €'],
      ],
    },
    notes: ['Na volejbal si prines prezuvky a fľašu s vodou.', 'Šachový krúžok je vhodný aj pre úplných začiatočníkov.'],
    taskIds: ['sjl-kruzky-1', 'sjl-kruzky-2', 'sjl-kruzky-3', 'sjl-kruzky-4', 'sjl-kruzky-5', 'sjl-kruzky-6', 'sjl-kruzky-7'],
  },
  {
    // Own fairy tale in the style of a folk tale.
    id: 'mlynar',
    title: 'O mlynárovi a severnom vetre',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Kde bolo, tam bolo, za siedmimi horami žil jeden chudobný mlynár. Mal starý veterný mlyn, ktorý mlel iba vtedy, keď fúkal vietor. Jednej zimy sa však severný vietor rozhneval a prestal fúkať. Mlyn stál, múka sa minula a v dedine nemali z čoho piecť chlieb.',
      'Mlynár sa teda vybral za vetrom. Išiel tri dni a tri noci, až prišiel k vysokej skale, na ktorej vietor spal.',
      '„Prečo nefúkaš?“ spýtal sa ho mlynár.',
      '„Lebo ma nikto nepočúva,“ zahučal vietor. „Ľudia na mňa iba nadávajú, keď im strhávam klobúky z hláv.“',
      'Mlynár sa zamyslel. „Ak budeš znova fúkať, každý večer ti zahrám na píšťalke,“ sľúbil. Vietor bol zvedavý, a tak súhlasil.',
      'Od toho dňa mlyn znova mlel. A keď sa večer nad dedinou rozoznel tichý tón píšťalky, ľudia vedeli, že mlynár drží slovo a vietor ho počúva.',
    ],
    taskIds: ['sjl-mlynar-1', 'sjl-mlynar-2', 'sjl-mlynar-3', 'sjl-mlynar-4', 'sjl-mlynar-5', 'sjl-mlynar-6', 'sjl-mlynar-7'],
  },
  {
    // Own drama scene: repliky and scénické poznámky.
    id: 'kluc',
    title: 'Stratený kľúč (úryvok z divadelnej hry)',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Osoby: TOMÁŠ, MAMA, BABKA',
      '(Kuchyňa. Ráno, na stole sú raňajky. Tomáš pobehuje po miestnosti a prehľadáva vrecká bundy.)',
      'TOMÁŠ: Mami, nevidela si môj kľúč od bicykla? O pol hodiny mi začína test!',
      'MAMA (nalieva čaj): Kde si ho mal naposledy?',
      'TOMÁŠ: Keby som to vedel, nehľadal by som ho. (Zohne sa pod stôl.)',
      'BABKA (vchádza s košíkom): Čo sa tu deje? Vyzerá to tu ako po zemetrasení.',
      'MAMA: Tomáš zase niečo stratil.',
      'TOMÁŠ (zúfalo): Nie niečo. Kľúč! Bez neho neodomknem bicykel a pešo to do školy nestihnem.',
      'BABKA (pokojne si sadne a vytiahne z košíka malý kľúčik): Takýto?',
      'TOMÁŠ: Babi! Kde si ho našla?',
      'BABKA: V záhrade, v ríbezľovom kríku. Asi ti včera vypadol z vrecka, keď si mi pomáhal oberať ríbezle.',
      'TOMÁŠ (objíme ju): Si najlepšia babka na svete! (Uteká k dverám.)',
      'MAMA (volá za ním): A raňajky?',
      'TOMÁŠ (spoza dverí): Zjem ich cestou!',
    ],
    taskIds: ['sjl-kluc-1', 'sjl-kluc-2', 'sjl-kluc-3', 'sjl-kluc-4', 'sjl-kluc-5', 'sjl-kluc-6', 'sjl-kluc-7'],
  },
  {
    // Own short story in the first person (ich-forma).
    id: 'koncert',
    title: 'Pred koncertom',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Za oponou bolo dusno. Počula som, ako sa sála pomaly zapĺňa – vŕzganie stoličiek, šepot, niekto sa rozkašľal. Ruky som mala studené ako ľad a husle mi zrazu pripadali ťažké ako kufor.',
      '„Dýchaj,“ pošepla mi Kristína, ktorá mala hrať hneď po mne. „Nikto tam nečaká, že budeš dokonalá.“',
      'Ľahko sa to povie, pomyslela som si. Celý mesiac som cvičila tú istú skladbu, až susedia klopali na stenu. A teraz som si nevedela spomenúť ani na prvý tón.',
      'Potom ma pani učiteľka zavolala na pódium. Svetlo ma oslepilo, takže som ľudí v sále skoro nevidela. Možno to bolo dobre. Priložila som sláčik k strunám a zahrala prvý tón. Potom druhý. A zrazu som zistila, že prsty si pamätajú aj to, na čo hlava zabudla.',
      'Keď som sa na konci uklonila, potlesk mi znel ako lejak na plechovej streche. Kristína mi spoza opony ukázala zdvihnutý palec.',
    ],
    taskIds: ['sjl-koncert-1', 'sjl-koncert-2', 'sjl-koncert-3', 'sjl-koncert-4', 'sjl-koncert-5', 'sjl-koncert-6', 'sjl-koncert-7'],
  },
  {
    // Own informational text (náučný štýl). Facts checked against two independent sources, listed below.
    id: 'listy',
    title: 'Prečo listy na jeseň menia farbu',
    genre: 'vecny',
    source: { kind: 'own' },
    factSources: [
      'https://www.sme.sk/tech/c/preco-listy-na-jesen-menia-farbu-a-opadaju',
      'https://vedome.org/preco-listy-menia-na-jesen-farbu/',
    ],
    body: [
      'Zelenú farbu dáva listom farbivo chlorofyl. Zachytáva slnečné svetlo a rastlina vďaka nemu vyrába z vody a oxidu uhličitého zo vzduchu živiny. Tomuto procesu hovoríme fotosyntéza.',
      'V listoch sú však aj ďalšie farbivá – žlté a oranžové karotenoidy. V lete ich nevidíme, pretože chlorofylu je v liste oveľa viac a jeho zelená farba ich prekryje.',
      'Keď sa na jeseň skracujú dni a ochladzuje sa, strom sa pripravuje na zimu. Prestane vyrábať nový chlorofyl a ten, ktorý v liste zostal, sa postupne rozkladá. Zelená farba mizne a žlté a oranžové farbivá sa ukážu. Niektoré stromy, napríklad javory, navyše na jeseň vytvárajú červené farbivá, preto sú ich listy jasne červené.',
      'Napokon strom list od konára oddelí a list opadne. Strom tak cez zimu nestráca vodu cez listy a šetrí sily na jar.',
    ],
    taskIds: ['sjl-listy-1', 'sjl-listy-2', 'sjl-listy-3', 'sjl-listy-4', 'sjl-listy-5', 'sjl-listy-6', 'sjl-listy-7'],
  },
  {
    // Own administrative text (pozvánka). The event is made up.
    id: 'jarmok',
    title: 'Pozvánka na vianočný jarmok',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'Milí rodičia, starí rodičia a priatelia našej školy,',
      'srdečne vás pozývame na vianočný jarmok, ktorý sa uskutoční v piatok 11. decembra od 15.00 do 18.00 v školskej jedálni.',
      'Čaká vás:\n– predaj vianočných ozdôb, sviečok a medovníkov, ktoré vyrobili žiaci,\n– vystúpenie školského speváckeho zboru o 16.00,\n– čajovňa s domácimi koláčmi.',
      'Výťažok z jarmoku použijeme na nákup kníh do školskej knižnice.',
      'Tešíme sa na vás!\nŽiacka rada a učitelia',
    ],
    taskIds: ['sjl-jarmok-1', 'sjl-jarmok-2', 'sjl-jarmok-3', 'sjl-jarmok-4', 'sjl-jarmok-5', 'sjl-jarmok-6', 'sjl-jarmok-7'],
  },
];
