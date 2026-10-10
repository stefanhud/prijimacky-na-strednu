/**
 * Short snippets for literature tasks in the style of the real test, where genres are recognised
 * from a text, not defined: genre snippets, fables whose moral is a proverb, and narration in the
 * ich- or er-form. All snippets are our own; folk songs, legends of saints and myths are
 * traditional (no author), retold in our own words; aphorisms are by authors who died long ago,
 * in our own translation.
 */

export type GenreKey =
  | 'rozpravka' | 'povest' | 'legenda' | 'baj' | 'bajka'
  | 'anekdota' | 'aforizmus' | 'prislovie' | 'porekadlo' | 'pranostika'
  | 'detektivka' | 'scifi' | 'popularna' | 'zivotopis' | 'cestopis' | 'dennik'
  | 'balada' | 'piesen' | 'oda' | 'elegia';

/**
 * `group`: genres that get confused – wrong options come from the same group first.
 * `feature`: how to recognise the genre (the answer to „Podľa čoho poznáš…?“).
 */
export const GENRES: Record<GenreKey, { name: string; also?: string[]; group: string; feature: string }> = {
  rozpravka: { name: 'rozprávka', group: 'pribeh', feature: 'Vystupujú v nej čarovné bytosti a predmety a dobro víťazí nad zlom.' },
  povest: { name: 'povesť', group: 'pribeh', feature: 'Viaže sa na skutočné miesto, osobu alebo udalosť a vysvetľuje napríklad vznik názvu.' },
  legenda: { name: 'legenda', group: 'pribeh', feature: 'Rozpráva o živote a zázrakoch svätca.' },
  baj: { name: 'báj', also: ['mýtus', 'báje'], group: 'pribeh', feature: 'Rozpráva o bohoch a vysvetľuje vznik sveta alebo prírodných javov.' },
  bajka: { name: 'bájka', group: 'pribeh', feature: 'Zvieratá v nej konajú ako ľudia a príbeh smeruje k ponaučeniu.' },
  anekdota: { name: 'anekdota', also: ['vtip'], group: 'kratke', feature: 'Je to krátky vtipný príbeh s prekvapivou pointou na konci.' },
  aforizmus: { name: 'aforizmus', group: 'kratke', feature: 'Je to krátka vtipná a múdra myšlienka známeho autora.' },
  prislovie: { name: 'príslovie', group: 'kratke', feature: 'Je to ľudová múdrosť v jednej vete, ktorá poúča.' },
  porekadlo: { name: 'porekadlo', group: 'kratke', feature: 'Je to ustálené ľudové prirovnanie, ktoré nepoúča, len niečo konštatuje.' },
  pranostika: { name: 'pranostika', group: 'kratke', feature: 'Je to ľudová predpoveď počasia viazaná na dátum alebo meno svätca.' },
  detektivka: { name: 'detektívka', also: ['detektívny príbeh', 'detektívny román'], group: 'kniha', feature: 'Niekto v nej pátra po páchateľovi a postupne odhaľuje záhadu.' },
  scifi: { name: 'vedecko-fantastická literatúra', also: ['sci-fi', 'vedecko-fantastický príbeh', 'vedecká fantastika'], group: 'kniha', feature: 'Dej sa odohráva v budúcnosti alebo vo vesmíre a vystupuje v ňom vymyslená technika.' },
  popularna: { name: 'vedecko-populárna literatúra', also: ['vedecko-populárny text'], group: 'kniha', feature: 'Zrozumiteľne vysvetľuje vedecké poznatky ľuďom, ktorí nie sú odborníci.' },
  zivotopis: { name: 'životopis', also: ['biografia'], group: 'kniha', feature: 'Rozpráva o živote skutočnej osobnosti s dátumami a faktami.' },
  cestopis: { name: 'cestopis', group: 'kniha', feature: 'Autor opisuje svoje zážitky a dojmy z cesty po neznámych miestach.' },
  dennik: { name: 'denník', group: 'kniha', feature: 'Sú to osobné záznamy pisateľa, zoradené podľa dní a označené dátumom.' },
  balada: { name: 'balada', group: 'basen', feature: 'Je to báseň s pochmúrnym dejom, ktorý sa končí tragicky.' },
  piesen: { name: 'ľudová pieseň', also: ['pieseň'], group: 'basen', feature: 'Je to krátka báseň na spievanie s opakovaním, ktorej autora nepoznáme.' },
  oda: { name: 'óda', group: 'basen', feature: 'Je to oslavná báseň – chváli a oslavuje.' },
  elegia: { name: 'elégia', group: 'basen', feature: 'Je to smútočná báseň, žalospev.' },
};

/** Snippets: the text never names its genre. In verse, " / " separates the lines. */
export const UKAZKY_ZANROV: { text: string; genre: GenreKey }[] = [
  { genre: 'rozpravka', text: 'Kde bolo, tam bolo, za siedmimi horami žil kráľ, ktorý mal tri dcéry. Najmladšia rozumela reči vtákov a jedného dňa jej vrabec prezradil, kde je ukrytý čarovný prsteň.' },
  { genre: 'rozpravka', text: 'Janko dostal od starenky mešec, z ktorého sa nikdy neminuli dukáty. Zlý drak mu ho chcel ukradnúť, no Janko ho prekabátil a napokon si vzal za ženu princeznú. A ak nepomreli, žijú dodnes.' },
  { genre: 'povest', text: 'Na kopci nad Lipovom stoja tri veľké kamene. Starí ľudia hovoria, že to boli traja bratia, ktorí sa pohádali o dedičstvo a za trest skameneli. Odvtedy sa kopec volá Bratov vrch.' },
  { genre: 'povest', text: 'Keď nepriatelia obliehali hrad nad riekou, hradná pani dala v noci vyhnať na hradby všetky kozy s lampášmi na rohoch. Nepriatelia si mysleli, že na hrade je obrovské vojsko, a utiekli. Preto má dedina pod hradom v erbe kozu.' },
  { genre: 'legenda', text: 'Svätý Martin stretol za mrazivého večera pri mestskej bráne žobráka, ktorý sa triasol od zimy. Mečom rozťal svoj plášť a polovicu mu daroval. V noci sa mu vo sne zjavil Kristus zahalený do tej polovice plášťa.' },
  { genre: 'legenda', text: 'Svätá Alžbeta nosila chudobným chlieb v zástere, hoci jej to zakázali. Raz ju pristihli a prikázali jej zásteru otvoriť. Namiesto chleba z nej vypadli voňavé ruže.' },
  { genre: 'baj', text: 'Prometeus videl, ako ľudia mrznú v tmavých jaskyniach. Ukradol bohom z Olympu oheň a priniesol ho ľuďom. Najvyšší boh Zeus ho za to dal prikovať ku skale, kam k nemu každý deň prilietal orol.' },
  { genre: 'baj', text: 'Bohyňa Démétér smútila za dcérou, ktorú jej uniesol vládca podsvetia. Kým bola dcéra v podsvetí, na zemi nič nerástlo a vládla zima. Keď sa vrátila k matke, všetko sa zazelenalo. Tak sa podľa starých Grékov striedajú ročné obdobia.' },
  { genre: 'bajka', text: 'Myš zobudila spiaceho leva. Lev ju chcel zjesť, no myš ho prosila, aby ju pustil – raz mu vraj pomôže. Lev sa zasmial a pustil ju. O týždeň sa chytil do siete a myš mu ju prehrýzla. Aj malý môže pomôcť veľkému.' },
  { genre: 'bajka', text: 'Vrana sedela na konári so syrom v zobáku. Líška jej lichotila, aký má krásny hlas, a prosila ju, nech zaspieva. Vrana otvorila zobák a syr jej vypadol rovno líške do papule. Kto verí lichotníkom, škodí sám sebe.' },
  { genre: 'anekdota', text: 'Janko príde zo školy: „Mami, dnes som bol jediný, kto vedel odpovedať na otázku pani učiteľky!“ – „To je výborné! A aká to bola otázka?“ – „Kto rozbil okno.“' },
  { genre: 'anekdota', text: 'Učiteľ zemepisu sa pýta: „Ferko, kde leží Kilimandžáro?“ Ferko pokrčí plecami: „Neviem, pán učiteľ, ja som ho nikde nepoložil.“' },
  { genre: 'aforizmus', text: '„Skúsenosť je meno, ktoré dávame svojim chybám.“ – Oscar Wilde' },
  { genre: 'aforizmus', text: '„Najlepší spôsob, ako sa rozveseliť, je rozveseliť niekoho iného.“ – Mark Twain' },
  { genre: 'prislovie', text: 'Kto druhému jamu kope, sám do nej padne.' },
  { genre: 'prislovie', text: 'Bez práce nie sú koláče.' },
  { genre: 'porekadlo', text: 'Je chudobný ako kostolná myš.' },
  { genre: 'porekadlo', text: 'Je zdravý ako buk.' },
  { genre: 'pranostika', text: 'Martin prichádza na bielom koni.' },
  { genre: 'pranostika', text: 'Keď na Medarda prší, štyridsať dní bude pršať.' },
  { genre: 'detektivka', text: 'Komisár si ešte raz prezrel zamknutú izbu. Okno bolo zatvorené, kľúč trčal vo dverách zvnútra, a predsa vzácny obraz zmizol. Potom si všimol na parapete drobný škrabanec a usmial sa – zlodej musel byť niekto z domu.' },
  { genre: 'detektivka', text: 'Inšpektor Horák položil na stôl tri fotografie. „Jeden z vás klame,“ povedal pokojne. „Podľa kamery ste všetci traja odišli z obchodu pred deviatou. Lenže pokladnicu niekto vykradol o deviatej desať.“' },
  { genre: 'scifi', text: 'Roku 2350 pristála na Marse tretia výprava. Robot Kvido otvoril poklop a do kabíny vnikol červený prach. Na obrazovke sa zrazu objavila správa v neznámom jazyku – niekto ich tu už očakával.' },
  { genre: 'scifi', text: 'Lena si nasadila neurálnu prilbu a o sekundu stála na palube medzihviezdnej lode. Cestovať rýchlosťou svetla bolo v roku 3000 také bežné ako kedysi jazdiť autobusom.' },
  { genre: 'popularna', text: 'Prečo je obloha modrá? Slnečné svetlo sa skladá z rôznych farieb. Modré svetlo sa v ovzduší rozptyľuje oveľa viac ako červené, preto ho vidíme zo všetkých strán oblohy.' },
  { genre: 'popularna', text: 'Mravce dokážu uniesť náklad, ktorý je mnohonásobne ťažší ako ich telo. Vedci zistili, že im v tom pomáha najmä veľmi pevný kĺb medzi hlavou a hruďou.' },
  { genre: 'zivotopis', text: 'Ľudovít Štúr sa narodil 28. októbra 1815 v Uhrovci. Študoval v Bratislave a v nemeckom Halle. V roku 1843 sa s priateľmi dohodol, že spisovným jazykom Slovákov bude stredná slovenčina. Zomrel v roku 1856 v Modre.' },
  { genre: 'zivotopis', text: 'Milan Rastislav Štefánik sa narodil v roku 1880 v Košariskách. Bol astronóm, generál a diplomat. Pozoroval Slnko z vrcholu Mont Blancu a precestoval celý svet. Zahynul pri havárii lietadla v roku 1919.' },
  { genre: 'cestopis', text: 'Ráno sme vyplávali z prístavu a o tri hodiny sa pred nami objavil ostrov. Domy na ňom svietili bielou farbou a v uličkách voňal rozmarín. Rybári nám ukázali, ako sušia chobotnice na šnúrach ako bielizeň.' },
  { genre: 'cestopis', text: 'Do Nórska sme pricestovali v júni, keď slnko takmer nezapadá. O polnoci sme stáli nad fjordom a obloha bola svetlá ako u nás podvečer. Na druhý deň sme sa plavili popri vodopádoch, ktoré padali priamo do mora.' },
  { genre: 'dennik', text: 'Pondelok 3. marca. Dnes sme písali test z matiky. Asi som ho pokazila, lebo som nestihla poslednú úlohu. Večer mi mama povedala, že sa nič nedeje. Uvidíme zajtra.' },
  { genre: 'dennik', text: '15. júla. Prvý deň v tábore. Spím na hornej posteli a dole leží Tomáš, ktorý chrápe ako traktor. Zajtra ideme na celodenný výlet, tak radšej končím.' },
  { genre: 'balada', text: 'Išla Anča po vodu / k hlbokému jazeru, / volal ju hlas spod vody, / nevrátila sa k večeru. / Matka plače pri bráne, / čaká dcéru do rána, / jazero je tiché, / Anča zakliata.' },
  { genre: 'balada', text: 'Rybár sa v búrke plavil / na more za úlovkom, / žena naňho čakala / s lampášom pod oblokom. / Ráno more utíchlo, / loďka prázdna pri skale, / a žena tam s lampášom / čaká dodnes neustále.' },
  { genre: 'piesen', text: 'Tancuj, tancuj, vykrúcaj, vykrúcaj, / len mi piecku nezvaľ, nezvaľ, / dobrá piecka na zimu, na zimu, / nemá každý perinu, perinu.' },
  { genre: 'piesen', text: 'Kopala studienku, pozerala do nej, / či je tak hlboká ako láska moja.' },
  { genre: 'oda', text: 'Ó, Tatry vysoké, vy štíty strmé, / vy pýcha kraja nášho, slávne a večné! / Vám skladám verše, vám vzdávam chválu, / kým srdce bude biť mi v hrudi vďačné.' },
  { genre: 'oda', text: 'Buď pozdravená, rieka moja milá, / čo dolinou sa vinieš ako stuha! / Ty si ma zmalička vždy uspávala, / ty si mi bola radosť, matka druhá.' },
  { genre: 'elegia', text: 'Už nepočuť tvoj smiech v tichej izbe, / tvoja stolička prázdna pri okne stojí, / len fotka na stene mi ešte zostala / a smútok, čo sa v srdci nikdy nezahojí.' },
  { genre: 'elegia', text: 'Kam odišli tie dni, keď sme sa smiali, / keď leto voňalo a bolo bez konca? / Teraz len vietor lístie zo stromov žene / a mne je smutno bez tepla a slnca.' },
];

/**
 * Fables whose moral is one of the proverbs in FRAZEOLOGIZMY (by its text without brackets).
 * `alsoFits`: proverbs that would fit too – never offered as wrong options.
 */
export const BAJKY: { text: string; proverb: string; alsoFits?: string[] }[] = [
  {
    text: 'Líška vykopala pri ceste jamu a prikryla ju lístím, aby do nej spadol zajac. Celý deň čakala v kroví, no zajac neprišiel. Večer sa hladná líška ponáhľala domov, zabudla na svoju pascu – a sama do nej spadla.',
    proverb: 'Kto druhému jamu kope, sám do nej padne.',
  },
  {
    text: 'Cvrček celé leto vyhrával na lúke, kým mravce nosili do mraveniska zrnká. Keď prišla zima, cvrček prosil mravce o jedlo. Tie mu odkázali, nech si zahrá, keď celé leto len hral.',
    proverb: 'Bez práce nie sú koláče.',
    alsoFits: ['Komu sa nelení, tomu sa zelení.', 'Aká práca, taká pláca.', 'Čo môžeš urobiť dnes, neodkladaj na zajtra.', 'Kto neskoro chodí, sám sebe škodí.'],
  },
  {
    text: 'Pes niesol cez lávku kus mäsa. Vo vode uvidel svoj odraz a myslel si, že je to iný pes s väčším kusom. Chňapol po ňom – a vlastné mäso mu spadlo do potoka.',
    proverb: 'Lepší vrabec v hrsti ako holub na streche.',
  },
  {
    text: 'Dva medvede našli v lese plást medu a začali sa oň biť. Bili sa tak dlho, až od únavy zaspali. Medzitým pribehla líška, vzala plást a zmizla v kroví.',
    proverb: 'Kde sa dvaja bijú, tretí víťazí.',
    alsoFits: ['Kto sa smeje naposledy, ten sa smeje najlepšie.'],
  },
  {
    text: 'Zajac sa vysmieval korytnačke, aká je pomalá, a vyzval ju na preteky. Hneď na začiatku jej utiekol tak ďaleko, že si ľahol pod strom a zaspal. Korytnačka sa pomaly, ale bez zastavenia blížila k cieľu. Keď sa zajac zobudil, korytnačka už stála v cieli.',
    proverb: 'Kto sa smeje naposledy, ten sa smeje najlepšie.',
    alsoFits: ['Trpezlivosť ruže prináša.', 'Kto neskoro chodí, sám sebe škodí.'],
  },
  {
    text: 'Smädná vrana našla džbán, v ktorom bolo len trochu vody na dne. Zobákom na ňu nedočiahla. Začala do džbánu hádzať kamienky, jeden po druhom. Trvalo to dlho, ale voda napokon vystúpila až k okraju a vrana sa napila.',
    proverb: 'Trpezlivosť ruže prináša.',
    alsoFits: ['Bez práce nie sú koláče.', 'Komu sa nelení, tomu sa zelení.'],
  },
  {
    text: 'Vrabec v tuhej zime prosil holuba, ktorý mal plnú sýpku, o jedno zrnko. Holub sa mu vysmial: „Načo toľko narieka? Zrnko predsa nájde kdekoľvek.“ Sám mal plné hrdlo a nevedel si ani predstaviť, aký je vrabec hladný.',
    proverb: 'Sýty hladnému neverí.',
  },
];

/**
 * Narration: ich-forma (the narrator is a character, 1st person) or er-forma (3rd person). `clue`:
 * a part of the narration that shows the form; `others`: parts that do not – often a sentence in
 * the 1st person inside direct speech, the typical mistake. All parts occur in the text.
 */
export const ROZPRAVAC_UKAZKY: { text: string; form: 'ich' | 'er'; clue: string; others: string[] }[] = [
  {
    text: 'Zuzka pribehla k bráne a celá zadýchaná zavolala: „Mami, vyhrala som!“ Mama ju objala a od radosti sa rozplakala.',
    form: 'er',
    clue: 'Zuzka pribehla k bráne',
    others: ['vyhrala som', 'celá zadýchaná', 'od radosti'],
  },
  {
    text: 'Starý rybár sedel na móle a zašíval sieť. „Ja som tu chytal ryby už ako chlapec,“ povedal turistom. Potom sa zahľadel na more a stíchol.',
    form: 'er',
    clue: 'Starý rybár sedel na móle',
    others: ['Ja som tu chytal ryby', 'už ako chlapec', 'na more'],
  },
  {
    text: 'Tomáš otvoril dvere a zbadal na stole obálku. „To je pre mňa?“ spýtal sa nahlas. V izbe však nebol nikto.',
    form: 'er',
    clue: 'Tomáš otvoril dvere',
    others: ['To je pre mňa?', 'na stole', 'nahlas'],
  },
  {
    text: 'Babka položila na stôl misu s pirohmi. „Jedzte, kým sú teplé,“ usmiala sa. Deti sa hneď pustili do jedla.',
    form: 'er',
    clue: 'Babka položila na stôl misu',
    others: ['Jedzte, kým sú teplé', 's pirohmi', 'hneď'],
  },
  {
    text: 'Do školy som dobehol na poslednú chvíľu. Pani učiteľka sa na mňa prísne pozrela, ale nepovedala nič. Sadol som si do lavice a vydýchol si.',
    form: 'ich',
    clue: 'Do školy som dobehol',
    others: ['prísne pozrela', 'nepovedala nič', 'do lavice'],
  },
  {
    text: 'Keď sme prišli k jazeru, slnko už zapadalo. Rozložila som stan a brat zatiaľ nazbieral drevo na oheň.',
    form: 'ich',
    clue: 'Rozložila som stan',
    others: ['slnko už zapadalo', 'nazbieral drevo', 'na oheň'],
  },
  {
    text: 'Nikdy nezabudnem na deň, keď nám dedko daroval šteniatko. Bolo malé, chlpaté a hneď mi zaspalo v náručí.',
    form: 'ich',
    clue: 'Nikdy nezabudnem',
    others: ['dedko daroval šteniatko', 'Bolo malé, chlpaté', 'v náručí'],
  },
  {
    text: 'Celú noc som nemohol zaspať. Vonku hučal vietor a staré hodiny v kuchyni hlasno tikali.',
    form: 'ich',
    clue: 'som nemohol zaspať',
    others: ['hučal vietor', 'staré hodiny', 'hlasno tikali'],
  },
];

/**
 * Words in context: a synonym or antonym of a given word, or a word with a given meaning, to be
 * found in the sentence. `replace`: for synonyms, the given word in the form that fits the sentence
 * (the MC „Ktorým slovom možno nahradiť…“), with `wrong` – words that change the meaning.
 */
export interface WordInSentence {
  sentence: string;
  kind: 'synonymum' | 'antonymum' | 'vyznam';
  /** The given word (synonymum, antonymum) or the meaning (vyznam). */
  of: string;
  /** The word as it is in the sentence. */
  answer: string;
  accepted?: string[];
  replace?: string;
  wrong?: string[];
}

export const SLOVA_VO_VETE: WordInSentence[] = [
  { kind: 'synonymum', sentence: 'Na výstave predstavili kolekciu historických hodín.', of: 'zbierka', answer: 'kolekciu', accepted: ['kolekcia'], replace: 'zbierku', wrong: ['opravu', 'výrobu', 'predajňu'] },
  { kind: 'synonymum', sentence: 'Prednáška bola dlhá, ale pre všetkých inšpiratívna.', of: 'podnetná', answer: 'inšpiratívna', accepted: ['inšpiratívny'], replace: 'podnetná', wrong: ['únavná', 'povinná', 'krátka'] },
  { kind: 'synonymum', sentence: 'Vedci uskutočnili v laboratóriu nový experiment.', of: 'pokus', answer: 'experiment', replace: 'pokus', wrong: ['objav', 'výsledok', 'prístroj'] },
  { kind: 'synonymum', sentence: 'Organizátori pripravili na podujatie bohatý program.', of: 'akcia', answer: 'podujatie', replace: 'akciu', wrong: ['budovu', 'pozvánku', 'chatu'] },
  { kind: 'synonymum', sentence: 'Na štadióne vládla počas zápasu skvelá atmosféra.', of: 'nálada', answer: 'atmosféra', replace: 'nálada', wrong: ['teplota', 'tma', 'hudba'] },
  { kind: 'synonymum', sentence: 'Turisti obdivovali zasnežené končiare hôr.', of: 'vrcholy', answer: 'končiare', accepted: ['končiar'], replace: 'vrcholy', wrong: ['svahy', 'doliny', 'lesy'] },
  { kind: 'synonymum', sentence: 'Rekonštrukcia školy sa začne hneď po skončení školského roka.', of: 'obnova', answer: 'Rekonštrukcia', replace: 'Obnova', wrong: ['Kontrola', 'Prehliadka', 'Výstavba'] },
  { kind: 'synonymum', sentence: 'Žiaci prezentovali výsledky svojho projektu pred celou triedou.', of: 'predstavili', answer: 'prezentovali', accepted: ['prezentovať'], replace: 'predstavili', wrong: ['opravili', 'prepísali', 'zabudli'] },
  { kind: 'synonymum', sentence: 'Pre nášho mladého brankára to bola unikátna príležitosť ukázať sa.', of: 'jedinečná', answer: 'unikátna', accepted: ['unikátny'], replace: 'jedinečná', wrong: ['bežná', 'zbytočná', 'posledná'] },
  { kind: 'synonymum', sentence: 'Policajti dôkladne preskúmali miesto nehody.', of: 'podrobne', answer: 'dôkladne', replace: 'podrobne', wrong: ['rýchlo', 'náhodne', 'povrchne'] },
  { kind: 'synonymum', sentence: 'Babka mala pre vnúčatá vždy veľa trpezlivosti a porozumenia.', of: 'pochopenie', answer: 'porozumenia', accepted: ['porozumenie'], replace: 'pochopenia', wrong: ['peňazí', 'povinností', 'jedla'] },
  { kind: 'antonymum', sentence: 'Pesimista vidí v každej príležitosti problém.', of: 'optimista', answer: 'Pesimista' },
  { kind: 'antonymum', sentence: 'Zviera bolo plaché a pri každom šuchote utieklo.', of: 'krotký', answer: 'plaché', accepted: ['plachý'] },
  { kind: 'antonymum', sentence: 'Odpoveď spolužiaka bola stručná, ale presná.', of: 'podrobná', answer: 'stručná', accepted: ['stručný'] },
  { kind: 'antonymum', sentence: 'Voda v potoku bola po búrke kalná.', of: 'priezračná', answer: 'kalná', accepted: ['kalný'] },
  { kind: 'antonymum', sentence: 'Na jeseň sa dni postupne a nenápadne skracujú.', of: 'predlžujú', answer: 'skracujú', accepted: ['skracovať'] },
  { kind: 'antonymum', sentence: 'Môj starší brat je v škole veľmi usilovný.', of: 'lenivý', answer: 'usilovný' },
  { kind: 'antonymum', sentence: 'Porota súťaže bola prísna, ale spravodlivá.', of: 'zhovievavá', answer: 'prísna', accepted: ['prísny'] },
  { kind: 'vyznam', sentence: 'Na nádvorí hradu vystúpili šermiari a večer sa začal veľkolepý ohňostroj.', of: 'svetelné efekty z výbušnín na nočnej oblohe', answer: 'ohňostroj' },
  { kind: 'vyznam', sentence: 'Do triedy prišiel nový spolužiak, ktorý je veľký optimista.', of: 'človek, ktorý vidí všetko z lepšej stránky', answer: 'optimista' },
  { kind: 'vyznam', sentence: 'Na veľtrhu sa predstavili výrobcovia elektromobilov z celej Európy.', of: 'auto poháňané elektrickým motorom', answer: 'elektromobilov', accepted: ['elektromobil', 'elektromobily'] },
  { kind: 'vyznam', sentence: 'Naša trieda zvíťazila v školskom kvíze a vyhrala výlet do planetária.', of: 'súťaž, v ktorej sa odpovedá na otázky', answer: 'kvíze', accepted: ['kvíz'] },
  { kind: 'vyznam', sentence: 'Na hodine biológie sme pozorovali bunky cibule pod mikroskopom.', of: 'prístroj, v ktorom vidíme veľmi malé predmety zväčšené', answer: 'mikroskopom', accepted: ['mikroskop'] },
];
