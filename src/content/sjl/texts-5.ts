import type { ReadingText } from '../types';

const ids = (prefix: string) => Array.from({ length: 7 }, (_, i) => `sjl-${prefix}-${i + 1}`);

/**
 * Fifth set (from 2026-11-15): own texts as long as the texts of the real test (250–300 words –
 * our older own texts have about 150). Modern prose and articles with a chart; each has the task
 * set of the real test's blocks: three or four tasks about the text and three or four language
 * tasks with words from the text. The survey numbers are made up; the facts about sleep are
 * checked in two sources (factSources).
 */
export const TEXTS_5: ReadingText[] = [
  {
    // Own modern prose in the ich-form, with direct speech, two similes and an idiom.
    id: 'mikrofon',
    title: 'Zapnutý mikrofón',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Školský rozhlas vysielame s Vikou každý piatok cez veľkú prestávku. Prihlásil som sa doň vlani, keď hľadali niekoho, kto sa vyzná v technike. Naše štúdio je bývalý sklad máp: stôl, dva mikrofóny a zosilňovač, ktorý pamätá ešte našich rodičov. Vika číta oznamy, ja hlásim výsledky zápasov, púšťam hudbu a strážim červené svetielko. Kým svieti, počuje nás celá škola.',
      'V ten piatok sme končili pozvánkou na recitačnú súťaž. Vika dočítala, ja som stlmil hudbu a stlačil vypínač. Aspoň som si to myslel.',
      '„Hotovo,“ vydýchol som a vystrel sa na stoličke. „Vieš, čo je na tej súťaži najhoršie? Že sa na ňu chystám už tri roky a zakaždým si to v poslednej chvíli rozmyslím.“',
      '„Ty? Veď do mikrofónu hovoríš bez problémov,“ zasmiala sa Vika.',
      '„To je iné. Tu ma nikto nevidí. Ale postaviť sa pred plnú triedu a recitovať? Pri tej predstave mám nohy ako z rôsolu.“',
      'Vika chcela niečo odpovedať, no zrazu zbledla, zakryla si ústa dlaňou a ukázala prstom na zosilňovač. Červené svetielko svietilo ako výstražné svetlo na železničnom priecestí.',
      'Srdce mi spadlo do nohavíc. Skočil som k vypínaču, no bolo neskoro. Na chodbe už bolo počuť smiech, odkiaľsi dokonca potlesk, a o chvíľu niekto zaklopal na dvere. Čakal som posmešky. Vo dverách však stála pani učiteľka Bartošová, ktorá súťaž organizuje.',
      '„Šimon,“ povedala vážne, hoci jej mykalo kútikmi úst, „po takom verejnom vyhlásení už nemáš na výber. Zapisujem ťa.“',
      'V pondelok viselo na nástenke pri zborovni osemnásť mien. To moje bolo posledné a niekto k nemu fixkou dokreslil malý mikrofón. Vika dodnes tvrdí, že ona to nebola. Odvtedy pred koncom vysielania kontrolujem svetielko dvakrát. Báseň som si však vybral ešte v ten večer.',
    ],
    taskIds: ids('mikrofon'),
  },
  {
    // Own school-magazine article with a chart of a made-up survey (like the first text of the real test).
    id: 'spanok',
    title: 'Ráno ako bez batérie',
    genre: 'vecny',
    source: { kind: 'own' },
    factSources: [
      'https://www.sleepfoundation.org/teens-and-sleep',
      'https://kidshealth.org/en/teens/how-much-sleep.html (odporúčaná dĺžka spánku aj https://www.cdc.gov/sleep/about/index.html)',
    ],
    body: [
      'Prvá hodina sa ešte ani nezačala a polovica triedy už zíva. Sme leniví, alebo jednoducho nevyspatí? Redakcia školského časopisu sa na to opýtala 150 ôsmakov a deviatakov. Dotazník vyplnili anonymne počas triednickej hodiny. Koľko hodín spia v noci pred vyučovaním, ukazuje graf.',
      'Odborníci odporúčajú, aby dospievajúci spali osem až desať hodín denne. Toľko si však doprajú len niektorí z nás. Najčastejšia odpoveď v našom prieskume bola „asi sedem hodín“ a dvanásť žiakov spí dokonca päť hodín alebo menej.',
      'Nie je to len našou vinou. V puberte sa vnútorné hodiny človeka posúvajú: hormón melatonín, ktorý telu oznamuje, že je čas spať, sa začína tvoriť neskôr večer. Zaspať o desiatej je preto pre mnohých tínedžerov naozaj ťažké. Ráno by naopak spali dlhšie, lenže budík o tom nevie. Škola sa však začína o ôsmej bez ohľadu na to, kedy sme zaspali.',
      'Situáciu zhoršujú obrazovky. Ich svetlo môže tvorbu melatonínu brzdiť, takže kto si v posteli pozerá videá, zaspáva ešte ťažšie. Mnohí z nás pritom priznali, že s mobilom v ruke aj zaspávajú. „Kto sa učí do polnoci a spí päť hodín, pracuje sám proti sebe. Nevyspatý mozog sa horšie sústredí a horšie si pamätá,“ hovorí učiteľka biológie Iveta Kráľová.',
      'Čo s tým? Odložiť mobil aspoň hodinu pred spaním, chodiť spať a vstávať každý deň približne v rovnakom čase a večer nepiť kolu ani energetické nápoje. Platí to aj cez víkend – vyspávanie do obeda režim len rozhádže. Podľa nás by pomohlo aj to, keby sa vyučovanie začínalo o deviatej. Čo na to povie vedenie školy, zistíme v budúcom čísle.',
      'Nela Ondrejková, 9. B',
    ],
    chart: {
      title: 'Koľko hodín spíš v noci pred vyučovaním? (počet žiakov)',
      bars: [
        { label: '5 hodín a menej', value: 12 },
        { label: 'asi 6 hodín', value: 45 },
        { label: 'asi 7 hodín', value: 54 },
        { label: 'asi 8 hodín', value: 30 },
        { label: '9 hodín a viac', value: 9 },
      ],
    },
    taskIds: ids('spanok'),
  },
  {
    // Own modern prose in the er-form: a moral choice at a chess tournament (touch-move rule).
    id: 'partia',
    title: 'Posledná partia',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'V telocvični, kde sa hral okresný šachový turnaj, bolo počuť iba tikanie hodín. Matej sedel pri prvej šachovnici a hľadel na pozíciu, ktorá sa mu vôbec nepáčila. Oproti nemu sedela Dorka, o dva roky mladšia siedmačka s copom prehodeným cez plece. Nikto nečakal, že sa prebojuje až do finále. Teraz mala o pešiaka viac a hrala pokojne ako starý majster.',
      'Matej vedel, že na celkové víťazstvo mu stačí remíza. Lenže remíza bola v nedohľadne. Jeho kráľ sa krčil v rohu ako zmoknutý vrabec.',
      'Vtom Dorka natiahla ruku a chytila vežu. Nadvihla ju, zaváhala a položila späť. Potom potiahla jazdcom.',
      'Matejovi sa rozbúchalo srdce. Dotknutou figúrkou sa musí ťahať – to pravidlo pozná každý začiatočník. A ťah vežou by Dorku stál celú partiu. Stačilo zdvihnúť ruku a zavolať rozhodcu. Ten však práve stál pri vedľajšom stole a nič nevidel. Nevidel to nikto okrem nich dvoch.',
      'Dorka zbledla. Pochopila, čo urobila, a pozrela sa na Mateja. Nepovedala nič, len zvierala okraj stola, až jej obeleli hánky.',
      'Matej si spomenul na svoj prvý turnaj. Vtedy urobil tú istú chybu a súper ho bez milosti nahlásil. Preplakal celú cestu domov.',
      'Sklopil oči k šachovnici a potiahol pešiakom, akoby sa nič nestalo.',
      'O dvadsať ťahov neskôr položil svojho kráľa na šachovnicu a podal Dorke ruku. Prehral. Pohár získala ona a telocvičňou sa rozľahol potlesk.',
      '„Prečo si nezavolal rozhodcu?“ spýtala sa potichu, keď ukladali figúrky do škatule.',
      'Matej pokrčil plecami. „Chcel som vedieť, či ťa dokážem poraziť naozaj.“',
      '„A dokážeš?“',
      '„O rok,“ usmial sa. „Uvidíš.“',
    ],
    taskIds: ids('partia'),
  },
  {
    // Own popular-science article; every fact is in at least two of the sources below.
    id: 'jaskyna',
    title: 'Jaskyňa, v ktorej sa korčuľovalo',
    genre: 'vecny',
    source: { kind: 'own' },
    factSources: [
      'https://www.ssj.sk/sk/jaskyna/6-dobsinska-ladova-jaskyna (Správa slovenských jaskýň)',
      'https://sk.wikipedia.org/wiki/Dobšinská_ľadová_jaskyňa a https://en.wikipedia.org/wiki/Dobšiná_Ice_Cave',
    ],
    body: [
      'Keď v lete vystúpite lesným chodníkom k Dobšinskej ľadovej jaskyni, býva vám horúco. Za chrbtom vám zostane vôňa ihličia, pred vami je tma a chlad. Stačí zísť niekoľko schodov pod zem a teplomer klesne k nule. Otvorí sa pred vami sieň, ktorej dno, steny aj stĺpy sú z ľadu.',
      'Jaskyňa leží v Slovenskom raji a jej vchod sa nachádza takmer tisíc metrov nad morom. Miestni ľudia o „Studenej diere“ vedeli oddávna, do jej hlbín však dlho nikto nezostúpil. Ako prvý sa na to v roku 1870 odvážil banský inžinier Eugen Ruffínyi s priateľmi. Už o rok neskôr mesto Dobšiná jaskyňu sprístupnilo návštevníkom a v roku 1887 v nej zaviedli elektrické svetlo. Patrila tak k prvým elektricky osvetleným jaskyniam v Európe.',
      'Prečo sa ľad neroztopí ani v auguste? Na to sa pýta takmer každý návštevník. Jaskyňa má tvar vreca, ktoré od vchodu klesá do hĺbky. V zime do nej steká studený vzduch, pretože je ťažší ako teplý, a ochladí skaly pod bod mrazu. V lete sa ľahší teplý vzduch dnu nedostane, a tak v jaskyni zostáva zima ako v chladničke. Voda, ktorá presakuje zo stropu, preto zamŕza. Dnes je v jaskyni vyše stotisíc kubických metrov ľadu, ktorý je na najhrubšom mieste hrubý viac ako 25 metrov.',
      'Ľad lákal aj na zábavu. V roku 1890 sa vo Veľkej sieni konal koncert a o tri roky neskôr si tu návštevníci prvýkrát zakorčuľovali uprostred leta. Dnes sa v jaskyni nekorčuľuje – ľad je vzácny a treba ho chrániť.',
      'Od roku 2000 je jaskyňa zapísaná v zozname svetového dedičstva UNESCO. Ak sa do nej vyberiete, pribaľte si sveter, aj keby vonku bolo tridsať stupňov. Prehliadka je krátka, no v tričku a sandáloch vám bude pripadať nekonečná.',
    ],
    taskIds: ids('jaskyna'),
  },
  {
    // Own school-magazine reportage (made-up event); what the forester says about spruce is checked in two sources.
    id: 'les',
    title: 'Sobota na holom svahu',
    genre: 'vecny',
    source: { kind: 'own' },
    factSources: ['https://sk.wikipedia.org/wiki/Smrek_obyčajný', 'https://cs.wikipedia.org/wiki/Smrk_ztepilý'],
    body: [
      'V sobotu ráno o siedmej stálo pred školou šesťdesiatdva ôsmakov a deviatakov v gumákoch a starých bundách. Autobus nás vyviezol po lesnej ceste, ďalej sme išli pešo. Namiesto voľného dňa nás čakal svah nad Hôrkou, ktorý vlani v novembri spustošila víchrica. Tam, kde kedysi stál smrekový les, zostali len pne a polámané konáre.',
      '„Smrek tu už sadiť nebudeme,“ vysvetlil nám lesník Ján Bodnár, keď rozdával motyky. „Korení plytko a silný vietor ho ľahko vyvráti. Dnes zasadíte buky, jedle a javory. Zmiešaný les vydrží viac.“',
      'Pracovali sme vo dvojiciach. Jeden vykopal jamku, druhý do nej vložil sadenicu, narovnal korienky a pritlačil zem čižmou. Znie to jednoducho, ale po hodine ma boleli ruky aj chrbát. Svah bol strmý, hlina sa lepila na podrážky a spod ihličia vyskakovali kamene. Samo z 9. A tvrdil, že sa zohol najmenej tristokrát.',
      'Okolo desiatej prišla hmla a s ňou drobný dážď. Nikto však neodišiel. Pani učiteľka Mrázová roznášala horúci čaj a lesník nám ukazoval, ako spoznať mladý buk podľa púčikov. Čaj som pila v rukaviciach plných blata a chutil mi ako nikdy. Do obeda sme zasadili 1 240 stromčekov – o dvesto viac, než lesníci plánovali.',
      'Najviac mi utkvelo v pamäti, čo povedal pán Bodnár na záver: „Kým z týchto sadeníc vyrastú vysoké stromy, prejde aj osemdesiat rokov. Vy sa pod nimi možno prejdete s vnúčatami.“ Cestou domov sme boli špinaví a unavení, no v autobuse sa nikto nesťažoval. Myslím si, že na ten svah sa raz každý z nás príde pozrieť.',
      'Timea Gálová, 9. B',
    ],
    taskIds: ids('les'),
  },
  {
    // Own school-magazine article with a table of a made-up week of weighing leftovers.
    id: 'zvysky',
    title: 'Koľko obeda skončí v koši',
    genre: 'vecny',
    source: { kind: 'own' },
    body: [
      'Každý deň vraciame na okienko v jedálni taniere, na ktorých čosi zostalo. Koľko toho je, sme netušili – až kým sa žiacka rada nerozhodla zvyšky celý týždeň vážiť. Od pondelka do piatka stála pri okienku váha a dvaja dobrovoľníci zapisovali, čo ukázala. Výsledky sú v tabuľke.',
      'Čísla nás zaskočili. Za päť dní sa nazbieralo 72 kilogramov jedla, ktoré nikto nezjedol. Najviac zvyškov bolo v stredu, keď sa podávala ryba, najmenej v piatok, keď boli buchty. Pri sladkom obede sa tanier vracia prázdny oveľa častejšie.',
      'Prečo toľko vyhadzujeme? Opýtali sme sa stovky stravníkov. Najčastejšie odpovedali, že porcia je pre nich priveľká alebo že jedlo nepoznajú a boja sa ho ochutnať. Niektorým jedlo jednoducho nechutí, najmä ak je v ňom ryba alebo strukoviny. Viacerí priznali, že sa pri obede ponáhľajú, lebo prestávka je krátka.',
      'Vedúca jedálne Anna Šimková si naše čísla pozorne prezrela. „Varíme podľa noriem, ale nikto nemusí zjesť viac, než vládze,“ povedala. Od decembra si preto každý bude môcť vypýtať menšiu porciu a pri okienku pribudne tanierik na ochutnanie. Kto si nie je istý, najprv ochutná.',
      'Podľa nás je to dobrý začiatok. Vyhodené jedlo neznamená len vyhodené peniaze našich rodičov, ale aj zbytočnú prácu kuchárok. Vo februári budeme vážiť znova a uvidíme, či sa kôš pri okienku aspoň trochu odľahčil. Kto chce pri druhom vážení pomôcť, môže sa prihlásiť v žiackej rade.',
      'Žiacka rada ZŠ Lipová',
    ],
    table: {
      header: ['Deň', 'Hlavné jedlo', 'Vydané obedy', 'Zvyšky (kg)'],
      rows: [
        ['pondelok', 'kuracie rizoto', '310', '14'],
        ['utorok', 'špagety s paradajkovou omáčkou', '325', '11'],
        ['streda', 'ryba so zemiakmi', '300', '21'],
        ['štvrtok', 'guláš s knedľou', '320', '17'],
        ['piatok', 'buchty s lekvárom', '290', '9'],
      ],
    },
    taskIds: ids('zvysky'),
  },
];
