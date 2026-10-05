import type { ReadingText } from '../types';

const ids = (prefix: string) => Array.from({ length: 7 }, (_, i) => `sjl-${prefix}-${i + 1}`);

/**
 * Second set of 15 own reading texts (2026-10-05): 7 umelecké, 4 vecné, 4 nesúvislé, so the SJL
 * mock test has 30 texts to draw from. All places, people and events are made up, except the
 * facts in the náučný text about the rainbow (checked in two sources, see factSources).
 */
export const TEXTS_2: ReadingText[] = [
  {
    // Own prose, ja-rozprávanie: a quarrel ends while fixing a bike.
    id: 'retaz',
    title: 'Spadnutá reťaz',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Bolo päť minút pred ôsmou, keď mi na polceste do školy spadla z bicykla reťaz. Zastal som pri kraji chodníka a pozeral na ňu ako na hada, ktorý sa mi vysmieva. Ruky som mal o chvíľu čierne od oleja a reťaz stále visela.',
      '„Potrebuješ pomôcť?“ ozval sa za mnou hlas. Stál tam Dávid z vedľajšej triedy, s ktorým som sa od jari nerozprával. Pohádali sme sa vtedy kvôli hlúpemu futbalovému zápasu a odvtedy sme sa na chodbe obchádzali.',
      '„Zvládnem to sám,“ zamrmlal som. Dávid si však bez slova čupol k bicyklu. Pootočil pedálom, nadvihol reťaz palcom a tá zrazu ľahko skĺzla na ozubené koliesko. Trvalo mu to sotva desať sekúnd.',
      '„Ako si to urobil?“ vyhŕkol som.',
      '„Môj dedo opravuje bicykle. Vraví, že všetko ide ľahšie, keď s tým nebojuješ,“ usmial sa a utrel si prsty o tričko.',
      'Do školy sme prišli spolu a, samozrejme, neskoro. Pani učiteľka nám obom zapísala poznámku. Napodiv mi to vôbec neprekážalo.',
    ],
    taskIds: ids('retaz'),
  },
  {
    // Own prose, on-rozprávanie with a return to the past (retrospektíva).
    id: 'fotografia',
    title: 'Fotografia zo zásuvky',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Babka poslala Ninu do spálne po nožnice. V zásuvke pod nimi ležala stará čiernobiela fotografia so zúbkovaným okrajom. Stálo na nej asi dvanásťročné dievča v pruhovaných šatách, s copmi až po pás, a v rukách držalo husle.',
      '„Babi, kto je to?“ spýtala sa Nina, keď sa vrátila do kuchyne.',
      'Babka si utrela ruky do zástery a dlho sa na fotografiu dívala. „To som ja. V to leto som mala hrať na svojom prvom koncerte v Bratislave.“',
      '„Ty si hrala na husliach? Prečo si mi to nikdy nepovedala?“',
      '„Lebo som na tom koncerte nikdy nehrala,“ povedala babka potichu. „Týždeň predtým som si zlomila ruku. A potom… potom prišli iné starosti. Husle zostali ležať na skrini.“',
      'Nina mlčala. Babku si vedela predstaviť pri sporáku, v záhrade aj s okuliarmi na nose nad krížovkou. Ale s husľami? Pozrela sa na jej ruky, vráskavé a pokojné, a zrazu jej prišlo ľúto, že o nej vie tak málo.',
      '„A ešte ich máš?“ spýtala sa.',
      'Babka sa prvýkrát za celé popoludnie usmiala. „Sú na povale. Ak mi pomôžeš zniesť rebrík, ukážem ti ich.“',
    ],
    taskIds: ids('fotografia'),
  },
  {
    // Own prose: atmosphere of a blackout, frazeologizmus, metafora.
    id: 'tma',
    title: 'Keď zhaslo mesto',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'V utorok večer o pol deviatej zhaslo celé sídlisko naraz. Televízor stíchol uprostred vety, chladnička prestala bzučať a za oknom sa namiesto stoviek svetielok rozprestrela čierna tma.',
      'Tomáš stál v kuchyni a nehýbal sa. Ticho bolo také husté, že počul tikať hodiny v obývačke, ktoré si inak nikdy nevšimol. Niekde na chodbe zabuchli dvere a po schodoch zadupotali kroky.',
      '„Mami?“ zavolal. Odpoveď neprišla – mama bola ešte v práci a mladšia sestra Ela spala.',
      'Pohmatom našiel v zásuvke baterku, ktorú otec pred rokom kúpil „pre každý prípad“. Kužeľ svetla prebehol po stene a zastavil sa na dverách detskej izby. Pootvoril ich. Ela spala ako zarezaná, s plyšovým zajacom pod pazuchou.',
      'Tomáš si sadol k oknu. Na oblohe, ktorú inak zakrývalo svetlo lámp, sa zrazu objavilo nespočetné množstvo hviezd. Vyzerali, akoby ich niekto práve rozsypal. Prvýkrát v živote videl Mliečnu cestu.',
      'Keď sa o hodinu svetlá znova rozsvietili, bolo mu skoro ľúto.',
    ],
    taskIds: ids('tma'),
  },
  {
    // Own legend (povesť) explaining the name of a spring in a made-up village.
    id: 'studnicka',
    title: 'Povesť o Zlatej studničke',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Pod kopcom nad dedinou Hôrka vyviera prameň, ktorému ľudia odnepamäti hovoria Zlatá studnička. Starí ľudia rozprávajú, ako k tomu menu prišiel.',
      'Kedysi dávno, keď na hrade nad dolinou sídlil zlý pán Žigmund, žila v Hôrke chudobná pradlena Marta. Každé ráno chodila k prameňu prať plátno pre hradnú kuchyňu. Raz pri vode sedel starček v roztrhanom kabáte a prosil o dúšok vody. Marta mu podala svoj krčah a dala mu aj posledný kúsok chleba, ktorý mala na celý deň.',
      'Starček sa napil a povedal: „Za dobré srdce ti voda oplatí.“ Potom zmizol, akoby sa rozplynul v hmle.',
      'Keď Marta na druhý deň namočila plátno do prameňa, na dne sa zablyšťali zlaté zrnká. Pozbierala ich toľko, koľko potrebovala, aby jej deti netrpeli hladom. Keď sa o zlate dopočul pán Žigmund, prikázal sluhom vykopať celý prameň. No čím hlbšie kopali, tým viac kalnej vody vytekalo, až zaplavila hradnú pivnicu. Zlato sa už nikdy neukázalo.',
      'Prameň sa však ľuďom dodnes ligoce v rannom slnku. Preto ho volajú Zlatá studnička.',
    ],
    taskIds: ids('studnicka'),
  },
  {
    // Own drama scene: repliky and scénické poznámky.
    id: 'generalka',
    title: 'Generálka',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      '(Školská telocvičňa. Na provizórnom javisku stoja tri stoličky. LUCIA prechádza sem a tam s papierom v ruke, MAREK sedí na zemi a ladí gitaru.)',
      'LUCIA: Zajtra o desiatej. Zajtra o desiatej! A ja si nepamätám ani prvú vetu.',
      'MAREK (bez toho, aby zdvihol hlavu): Pamätáš. Včera si ju povedala trikrát.',
      'LUCIA: Včera tu nesedelo tristo ľudí.',
      '(Vojde SAMO s krabicou kostýmov, potkne sa o kábel. Kostýmy sa rozsypú po zemi.)',
      'SAMO: Dobre, že sa to nestalo zajtra. (Zbiera klobúky.) Lucka, ty si zase bledá ako stena.',
      'LUCIA: Lebo viem, ako to dopadne. Postavím sa, pozriem do hľadiska a… nič. Prázdno. (Ukáže si na čelo.)',
      'MAREK (odloží gitaru): Vieš, čo robím ja, keď sa bojím? Nájdem si v publiku jednu tvár. Napríklad mamu. A hrám len pre ňu.',
      'SAMO: A ja si predstavím, že všetci v hľadisku sedia v pyžamách.',
      '(Lucia sa prvýkrát zasmeje.)',
      'LUCIA: V pyžamách? Aj pani riaditeľka?',
      'SAMO: Hlavne pani riaditeľka. S medvedíkmi.',
      '(Všetci traja sa smejú. Lucia zloží papier do vrecka, postaví sa doprostred javiska a zhlboka sa nadýchne.)',
      'LUCIA: Dobre. Ešte raz od začiatku. Bez papiera.',
    ],
    taskIds: ids('generalka'),
  },
  {
    // Own poem: striedavý rým ABAB, personifikácia, metafora, prirovnanie.
    id: 'mesto-v-noci',
    title: 'Mesto v noci',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Mesto si v noci zhaslo okná,\nrieka sa schúlila pod most,\nlen lampa stojí osamotná\na svieti sama pre radosť.',
      'Na strechách sedia sivé mačky,\nmesiac im leje mlieko z hviezd,\na vietor hrá sa na schovávačky\nv korunách starých líp a briez.',
      'Kto by len v takej noci spal,\nkeď svet je tichý ako sen?\nJa pri okne by som tu stál,\nkým nezačne sa nový deň.',
    ],
    taskIds: ids('mesto-v-noci'),
  },
  {
    // Own poem: prerývaný rým ABCB, anafora.
    id: 'kamarat',
    title: 'Kamarát',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Kamarát nie je ten, čo iba sľúbi,\nkamarát príde, keď je ti zle,\nkamarát vie aj mlčať pri tebe\na podelí sa s tebou o chlieb na stole.',
      'Kde ho len nájsť, keď ho práve hľadáš?\nNehľadaj ďaleko za horami –\nmožno ti práve teraz zvoní\na čaká s úsmevom za dverami.',
      'A keď ho máš, tak si ho chráň –\nnie zlatom, nie veľkými slovami,\nlen tým, že aj ty prídeš k nemu,\nkeď mu bude ťažko, s otvorenými rukami.',
    ],
    taskIds: ids('kamarat'),
  },
  {
    // Own náučný text (výkladový slohový postup). Facts checked in the two sources below.
    id: 'duha',
    title: 'Ako vzniká dúha',
    genre: 'vecny',
    source: { kind: 'own' },
    factSources: ['https://sk.wikipedia.org/wiki/Dúha', 'https://chandra.cfa.harvard.edu/edu/stop/rainbow_guide.pdf'],
    body: [
      'Dúhu najčastejšie uvidíme po letnej búrke, keď sa mraky začnú trhať a vykukne slnko. Vznikne však len vtedy, keď sú splnené dve podmienky: vo vzduchu sú kvapky vody a slnko svieti pozorovateľovi do chrbta.',
      'Slnečné svetlo sa nám zdá biele, no v skutočnosti je zmesou všetkých farieb. Keď lúč vnikne do kvapky vody, láme sa. Na zadnej stene kvapky sa odrazí a pri výstupe z nej sa láme znova. Každá farba sa pritom láme trochu inak, a tak sa biele svetlo rozloží na farebné pásy – podobne ako v sklenom hranole.',
      'Vo vonkajšom oblúku dúhy je vždy červená farba, vo vnútornom fialová. Medzi nimi sú postupne oranžová, žltá, zelená a modrá. Niekedy si nad hlavnou dúhou všimneme aj druhú, slabšiu dúhu. Vzniká, keď sa svetlo v kvapke odrazí dvakrát, preto má farby v opačnom poradí.',
      'Na poludnie v lete, keď je slnko vysoko, dúhu zo zeme spravidla neuvidíme. Najlepšie ju pozorujeme ráno alebo podvečer, keď je slnko nízko nad obzorom. Dúhu si môžeš vyrobiť aj sám: postav sa chrbtom k slnku a rozstrekuj vodu z hadice.',
    ],
    taskIds: ids('duha'),
  },
  {
    // Own school-newspaper report (správa) with one opinion at the end.
    id: 'beh',
    title: 'Bežali sme pre útulok',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'V piatok 25. septembra sa na školskom ihrisku ZŠ Lipová uskutočnil tretí ročník charitatívneho behu. Zúčastnilo sa na ňom 214 žiakov, 18 učiteľov a niekoľko desiatok rodičov.',
      'Pravidlá boli jednoduché: každý bežec si pred štartom našiel sponzora – rodiča, suseda alebo starých rodičov –, ktorý mu za každé prebehnuté kolo daroval vopred dohodnutú sumu. Najviac kôl, až 38, zabehol Patrik Novák z 8. B. Najmladšou bežkyňou bola prváčka Sofia, ktorá s maminou pomocou zvládla desať kôl.',
      'Spolu sa vyzbieralo 2 760 eur. Celá suma poputuje do útulku pre opustené zvieratá v Lipove. Vedúca útulku Mária Kováčová sa prišla na beh pozrieť a priviedla aj dvoch psíkov, ktorí sa stali hviezdami popoludnia.',
      '„Za peniaze kúpime krmivo na celú zimu a opravíme strechu nad kotercami,“ povedala nám. Podľa nás to bol najlepší ročník zo všetkých a už teraz sa tešíme na ten budúci.',
      'Text: Ema Horváthová, 9. A',
    ],
    taskIds: ids('beh'),
  },
  {
    // Own interview (rozhovor) for a school magazine; speakers in capitals like in drama.
    id: 'vcelar',
    title: 'Včely ma naučili trpezlivosti',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'Jakub Šimko chodí do 9. B a vo voľnom čase sa stará o štyri včelie úle. Opýtali sme sa ho, ako sa z neho stal včelár.',
      'REDAKCIA: Ako si sa k včelám dostal?',
      'JAKUB: Vďaka dedovi. Keď som mal desať rokov, vzal ma prvýkrát k úľom. Bál som sa, že ma včely poštípu, ale dedo mi požičal ochrannú kuklu a ukázal mi, ako sa pri včelách treba správať.',
      'REDAKCIA: A ako sa treba správať?',
      'JAKUB: Hlavne pokojne. Včely nemajú rady prudké pohyby ani silné vône. Keď pri úli mávaš rukami, berú to ako útok. Preto hovorím, že ma naučili trpezlivosti.',
      'REDAKCIA: Čo je na včelárení najťažšie?',
      'JAKUB: Zima. Včely sú celý čas v úli a ja im nemôžem pomôcť. Na jar potom s napätím otváram úle a dúfam, že všetky rodiny prežili.',
      'REDAKCIA: Máš aj vlastný med?',
      'JAKUB: Áno, vlani som vytočil asi dvadsať kilogramov. Väčšinu sme rozdali v rodine a kamarátom. Najlepšie mi chutí ten z lipy.',
      'REDAKCIA: Čo by si odkázal spolužiakom?',
      'JAKUB: Aby sa včiel nebáli. Bez nich by sme nemali ani jablká, ani čerešne.',
    ],
    taskIds: ids('vcelar'),
  },
  {
    // Own administrative text (žiadosť).
    id: 'ziadost',
    title: 'Žiadosť o zriadenie krúžku',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'Tamara Kollárová, 9. A\nZákladná škola Lipová\nLipovo',
      'Mgr. Peter Hudec\nriaditeľ Základnej školy Lipová\nLipovo',
      'Lipovo 2. októbra 2026',
      'Vec\nŽiadosť o zriadenie šachového krúžku',
      'Vážený pán riaditeľ,',
      'v mene žiakov 8. a 9. ročníka Vás žiadam o zriadenie šachového krúžku. Na šachu sa nás pravidelne cez veľkú prestávku stretáva viac ako pätnásť. Máme vlastné šachovnice, chýba nám však miestnosť a vedúci, ktorý by nás pripravil na okresnú súťaž.',
      'Pani učiteľka Mgr. Jana Malá, ktorá hrá šach od detstva, súhlasila, že by krúžok viedla každý utorok od 14.00 do 15.30 v učebni č. 12. Zoznam záujemcov s podpismi prikladám.',
      'Ďakujem za kladné vybavenie mojej žiadosti.',
      'S pozdravom\nTamara Kollárová',
      'Príloha: zoznam záujemcov (16 podpisov)',
    ],
    taskIds: ids('ziadost'),
  },
  {
    // Own nesúvislý text: price list with opening hours.
    id: 'kupalisko',
    title: 'Letné kúpalisko Lipovo – cenník',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: ['Otvorené od 15. júna do 31. augusta, denne od 9.00 do 19.00. Ak je teplota vzduchu nižšia ako 20 °C, kúpalisko je zatvorené.'],
    table: {
      header: ['Vstupné', 'celý deň', 'od 15.00'],
      rows: [
        ['dospelý', '6,00 €', '4,00 €'],
        ['dieťa od 6 do 15 rokov', '3,50 €', '2,50 €'],
        ['dieťa do 6 rokov', 'zadarmo', 'zadarmo'],
        ['rodinné (2 dospelí + 2 deti)', '16,00 €', '11,00 €'],
        ['požičanie ležadla', '2,00 €', '2,00 €'],
      ],
    },
    notes: [
      'Deti do 10 rokov môžu na kúpalisko len v sprievode dospelej osoby.',
      'Študenti s platným preukazom študenta majú zľavu 1 € z celodenného vstupného.',
    ],
    taskIds: ids('kupalisko'),
  },
  {
    // Own nesúvislý text: survey bar chart.
    id: 'anketa-citanie',
    title: 'Anketa: Čítame?',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: ['V septembri odpovedalo na otázku „Ako často čítaš knihy vo voľnom čase?“ 90 žiakov 9. ročníka. Každý vybral jednu odpoveď.'],
    chart: {
      title: 'Ako často čítaš knihy vo voľnom čase? (počet žiakov)',
      bars: [
        { label: 'každý deň', value: 14 },
        { label: '1- až 2-krát týždenne', value: 22 },
        { label: 'raz za mesiac', value: 18 },
        { label: 'menej často', value: 26 },
        { label: 'vôbec', value: 10 },
      ],
    },
    notes: ['Do čítania sa nezapočítavajú učebnice ani povinné čítanie.'],
    taskIds: ids('anketa-citanie'),
  },
  {
    // Own nesúvislý text: poster for the school play from the drama text.
    id: 'plagat',
    title: 'Plagát: Divadlo v telocvični',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: [
      'Divadelný krúžok ZŠ Lipová uvádza',
      'Generálka\nkomédia o tréme, priateľstve a jednom stratenom papieri',
      'Kedy: piatok 20. novembra 2026 o 17.00\nKde: školská telocvičňa\nVstupné: dobrovoľné – výťažok pôjde na nové kostýmy',
      'Hrajú: Lucia Bieliková, Marek Danko, Samuel Krajčí a ďalší žiaci 7. – 9. ročníka\nRéžia: Mgr. Zuzana Vargová',
      'Predstavenie trvá 50 minút. Po predstavení vás čaká malé občerstvenie, ktoré pripravili rodičia.',
      'Miesta si môžete rezervovať do 18. novembra u pani Vargovej v kabinete slovenčiny.',
    ],
    taskIds: ids('plagat'),
  },
  {
    // Own nesúvislý text: daily schedule of a summer camp.
    id: 'tabor',
    title: 'Denný program – letný tábor Pod Hájom',
    genre: 'nesuvisly',
    source: { kind: 'own' },
    body: ['Program platí od pondelka do piatka. V sobotu je celodenný výlet, v nedeľu odchod domov.'],
    table: {
      header: ['Čas', 'Program'],
      rows: [
        ['7.30', 'budíček a rozcvička'],
        ['8.00', 'raňajky'],
        ['8.45', 'dopoludňajšia hra'],
        ['12.00', 'obed'],
        ['12.45', 'poludňajší oddych'],
        ['14.00', 'popoludňajšia súťaž alebo kúpanie'],
        ['16.30', 'olovrant'],
        ['17.00', 'krúžky (lukostreľba, keramika, varenie)'],
        ['18.30', 'večera'],
        ['19.30', 'večerný program'],
        ['21.30', 'večierka'],
      ],
    },
    notes: ['Kúpať sa môžete len pod dohľadom plavčíka.', 'Mobilné telefóny si deti môžu vziať od 12.45 do 14.00.'],
    taskIds: ids('tabor'),
  },
];
