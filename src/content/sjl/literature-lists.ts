/**
 * Hand-written lists for the SJL literature, sloh and fakt/názor generators. Every example text
 * here is our own (short lines and snippets written for this app); definitions match the
 * reference sheet (src/content/reference/sjl.ts). Reviewers check them in review/zoznamy-slov.md.
 * In poems, " / " separates verses (as printed in tests).
 */

// ── umelecké prostriedky ────────────────────────────────────────────────────

export type Device =
  | 'epiteton'
  | 'prirovnanie'
  | 'metafora'
  | 'personifikacia'
  | 'hyperbola'
  | 'basnicka-otazka'
  | 'anafora'
  | 'epifora'
  | 'zvukomalba'
  | 'kontrast';

export const DEVICES: Record<Device, { label: string; also?: string[]; why: string }> = {
  epiteton: { label: 'epiteton', also: ['básnický prívlastok'], why: 'Epiteton (básnický prívlastok) umelecky opisuje vec a zvýrazňuje jej vlastnosť.' },
  prirovnanie: { label: 'prirovnanie', why: 'Prirovnanie porovnáva dve veci na základe podobnosti pomocou slov ako, sťa, akoby.' },
  metafora: { label: 'metafora', why: 'Metafora prenáša pomenovanie z jednej veci na inú na základe podobnosti – bez slova ako.' },
  personifikacia: { label: 'personifikácia', also: ['zosobnenie'], why: 'Personifikácia (zosobnenie): neživá vec, zviera alebo jav dostáva ľudské vlastnosti alebo činnosti.' },
  hyperbola: { label: 'hyperbola', also: ['zveličenie'], why: 'Hyperbola (zveličenie) zámerne zveličuje, aby zdôraznila pocit alebo vlastnosť.' },
  'basnicka-otazka': { label: 'básnická otázka', also: ['rečnícka otázka'], why: 'Básnická (rečnícka) otázka je otázka, na ktorú autor nečaká odpoveď.' },
  anafora: { label: 'anafora', why: 'Anafora je opakovanie toho istého slova na začiatku po sebe idúcich veršov alebo viet.' },
  epifora: { label: 'epifora', why: 'Epifora je opakovanie toho istého slova na konci po sebe idúcich veršov alebo viet.' },
  zvukomalba: { label: 'zvukomaľba', why: 'Zvukomaľba napodobňuje zvuky pomocou slov a hlások.' },
  kontrast: { label: 'kontrast', why: 'Kontrast stavia vedľa seba protiklady, aby vynikli.' },
};

/** Devices that can describe the same words (personifikácia is a kind of metafora): never wrong options for each other. */
export const DEVICE_OVERLAP: Partial<Record<Device, Device[]>> = {
  metafora: ['personifikacia'],
  personifikacia: ['metafora'],
};

/**
 * An own example. `part`: the words that carry the device (shown in the explanation).
 * `also`: other devices that are, or could be argued to be, in the example too – never offered as
 * wrong options. Every example with an adjective lists epiteton here, since some teachers call any
 * adjective in a literary text an epiteton.
 */
export interface DeviceExample {
  text: string;
  device: Device;
  part: string;
  also?: Device[];
}

export const PROSTRIEDKY: DeviceExample[] = [
  { text: 'Pod oknom kvitne snehobiela jabloň.', device: 'epiteton', part: 'snehobiela' },
  { text: 'Na stole voňal zlatistý chlieb.', device: 'epiteton', part: 'zlatistý' },
  { text: 'Za oknom svietil bledý mesiac.', device: 'epiteton', part: 'bledý' },
  { text: 'Z neba padali perleťové vločky.', device: 'epiteton', part: 'perleťové', also: ['metafora'] },
  { text: 'Jej oči svietili ako dve hviezdy.', device: 'prirovnanie', part: 'ako dve hviezdy' },
  { text: 'Rieka sa kľukatila údolím ako stužka.', device: 'prirovnanie', part: 'ako stužka' },
  { text: 'Brat je silný ako medveď.', device: 'prirovnanie', part: 'ako medveď', also: ['epiteton'] },
  { text: 'Sneh bol mäkký sťa perina.', device: 'prirovnanie', part: 'sťa perina', also: ['epiteton'] },
  { text: 'V triede bolo ticho ako v kostole.', device: 'prirovnanie', part: 'ako v kostole' },
  { text: 'Moja sestra je ranné vtáča – vstáva vždy prvá.', device: 'metafora', part: 'ranné vtáča', also: ['epiteton'] },
  { text: 'Na oblohe žiari zlatá minca mesiaca.', device: 'metafora', part: 'zlatá minca mesiaca', also: ['epiteton'] },
  { text: 'Lúka je zelený koberec plný kvetov.', device: 'metafora', part: 'zelený koberec', also: ['epiteton'] },
  { text: 'Babkine ruky sú zlato – všetko vedia ušiť.', device: 'metafora', part: 'ruky sú zlato', also: ['epiteton'] },
  { text: 'Vietor si spieval v korunách stromov.', device: 'personifikacia', part: 'vietor si spieval' },
  { text: 'Slnko sa usmievalo na deti na ihrisku.', device: 'personifikacia', part: 'slnko sa usmievalo' },
  { text: 'Potok štebotal medzi kameňmi.', device: 'personifikacia', part: 'potok štebotal' },
  { text: 'Starý dom smutne hľadel na prázdnu ulicu.', device: 'personifikacia', part: 'dom smutne hľadel', also: ['epiteton'] },
  { text: 'Čakal som na teba sto rokov!', device: 'hyperbola', part: 'sto rokov' },
  { text: 'Povedal som ti to už tisíckrát.', device: 'hyperbola', part: 'tisíckrát' },
  { text: 'Som taký hladný, že by som zjedol aj vola.', device: 'hyperbola', part: 'zjedol aj vola', also: ['epiteton'] },
  { text: 'Smiali sme sa tak, až sa triasli steny.', device: 'hyperbola', part: 'až sa triasli steny' },
  { text: 'Mám more domácich úloh.', device: 'hyperbola', part: 'more domácich úloh', also: ['metafora', 'epiteton'] },
  { text: 'Kto by nemal rád jar, keď všetko kvitne?', device: 'basnicka-otazka', part: 'Kto by nemal rád jar…?' },
  { text: 'Kde sú tie letá, keď sme behali bosí?', device: 'basnicka-otazka', part: 'Kde sú tie letá…?', also: ['epiteton'] },
  { text: 'Kto by sa netešil z prvého snehu?', device: 'basnicka-otazka', part: 'Kto by sa netešil z prvého snehu?' },
  { text: 'Ticho v lese, / ticho v poli, / ticho všade naokolo.', device: 'anafora', part: 'ticho' },
  { text: 'Snívaj o mori, / snívaj o horách, / snívaj o všetkom, čo chceš.', device: 'anafora', part: 'snívaj' },
  { text: 'Spievaj, keď je ti smutno, / spievaj, keď je ti dobre.', device: 'anafora', part: 'spievaj' },
  { text: 'Ráno som čakal na teba, / večer som čakal na teba.', device: 'epifora', part: 'na teba' },
  { text: 'Leto už odišlo preč, / vtáky odleteli preč.', device: 'epifora', part: 'preč' },
  { text: 'V lese je ticho, / na lúke je ticho.', device: 'epifora', part: 'ticho' },
  { text: 'Šuš-šuš, šuchoce lístie pod nohami.', device: 'zvukomalba', part: 'šuš-šuš, šuchoce' },
  { text: 'Bum, bum, búcha bubon na námestí.', device: 'zvukomalba', part: 'bum, bum, búcha' },
  { text: 'Cvrlik-cvrlik, ozýva sa z kríka.', device: 'zvukomalba', part: 'cvrlik-cvrlik' },
  { text: 'Ráno plakal, večer sa smial.', device: 'kontrast', part: 'plakal – smial' },
  { text: 'Deň bol horúci, noc studená.', device: 'kontrast', part: 'horúci – studená', also: ['epiteton'] },
  { text: 'Brat je hlučný, sestra tichá.', device: 'kontrast', part: 'hlučný – tichá', also: ['epiteton'] },
];

// ── metrika: rým ────────────────────────────────────────────────────────────

export type RhymeScheme = 'AABB' | 'ABAB' | 'ABBA' | 'ABCB';

export const RHYMES: Record<RhymeScheme, { label: string; why: string }> = {
  AABB: { label: 'združený', why: 'Pri združenom rýme (AABB) sa rýmujú dva susedné verše: prvý s druhým, tretí so štvrtým.' },
  ABAB: { label: 'striedavý', why: 'Pri striedavom rýme (ABAB) sa rýmuje prvý verš s tretím a druhý so štvrtým.' },
  ABBA: { label: 'obkročný', why: 'Pri obkročnom rýme (ABBA) sa rýmuje prvý verš so štvrtým a druhý s tretím.' },
  ABCB: { label: 'prerývaný', why: 'Pri prerývanom rýme (ABCB) sa rýmuje len druhý a štvrtý verš.' },
};

/** Own four-line stanzas; `scheme` is checked in tests against the last letters of the verses. */
export const STROFY: { verses: string[]; scheme: RhymeScheme }[] = [
  { verses: ['Na lúke kvitne mak,', 'nad ním letí vták,', 'potok tečie z hôr,', 'šumí tichý bor.'], scheme: 'AABB' },
  { verses: ['Prišla zima, padá sneh,', 'z kopca znie veselý smiech,', 'snehuliak má z mrkvy nos,', 'na hlave mu sedí kos.'], scheme: 'AABB' },
  { verses: ['Nad dedinou padá noc,', 'zhasína sa celý svet,', 'mesiac má dnes veľkú moc,', 'striebrom farbí každý kvet.'], scheme: 'ABAB' },
  { verses: ['Do kraja prišla jeseň,', 'sfarbila celý les', 'a vtáčik smutnú pieseň', 'spieva si ešte dnes.'], scheme: 'ABAB' },
  { verses: ['V záhrade stojí starý dom,', 'v ňom bývajú dve mačky,', 'chytajú v tráve chrobáčky', 'a spávajú pod stromom.'], scheme: 'ABBA' },
  { verses: ['Pri potoku stojí mlyn,', 'koleso sa v ňom točí,', 'mlynárovi žiaria oči,', 'keď mu pomáha jeho syn.'], scheme: 'ABBA' },
  { verses: ['Po nebi plávajú oblaky', 'biele ako vata,', 'slnko ich na večer', 'farbí do zlata.'], scheme: 'ABCB' },
  { verses: ['Pod oknom kvitne jabloň', 'biela ako mlieko,', 'včielky k nej letia z lúky,', 'aj keď je to ďaleko.'], scheme: 'ABCB' },
];

// ── literárne druhy a žánre ─────────────────────────────────────────────────

export type LiteraryKind = 'lyrika' | 'epika' | 'drama';

/** `into`: "patrí do …"; `to`: "patrí k …". */
export const LITERARY_KINDS: Record<LiteraryKind, { label: string; into: string; to: string; features: string[] }> = {
  lyrika: {
    label: 'lyrika',
    into: 'do lyriky',
    to: 'k lyrike',
    features: ['vyjadruje pocity, nálady a myšlienky a nemá dej', 'hovorí v nej lyrický subjekt'],
  },
  epika: {
    label: 'epika',
    into: 'do epiky',
    to: 'k epike',
    features: ['rozpráva príbeh, ktorý má dej a postavy', 'príbeh podáva rozprávač'],
  },
  drama: {
    label: 'dráma',
    into: 'do drámy',
    to: 'k dráme',
    features: ['je určená na predvádzanie na javisku', 'tvoria ju repliky postáv a scénické poznámky'],
  },
};

/** Own short snippets. `vecny` = not literature at all; used only as a wrong option. */
export const UKAZKY_DRUHOV: { text: string; kind: LiteraryKind | 'vecny' }[] = [
  { text: 'Keď večer sadá na polia / a hmla sa dvíha z dolín, / v mojom srdci tíško znie / pieseň, čo nik nepozná.', kind: 'lyrika' },
  { text: 'Ach, more, more modré, / prečo si tak ďaleko? / Za tebou sa túžba nesie / ako vták ponad rieku.', kind: 'lyrika' },
  { text: 'Mám rada ranné ticho, / keď svet ešte spí / a len vietor potichu / na okno mi zvoní.', kind: 'lyrika' },
  { text: 'Keď sa Jakub vrátil zo školy, na stole našiel lístok. Mama písala, že musela odísť k babke. Chlapec si vzal kľúče a rozbehol sa za ňou.', kind: 'epika' },
  { text: 'Kde bolo, tam bolo, žil raz jeden kováč, ktorý mal troch synov. Najmladší z nich sa jedného dňa vydal do sveta hľadať šťastie.', kind: 'epika' },
  { text: 'Líška stretla v lese zajaca. „Kam sa tak ponáhľaš?“ spýtala sa ho. Zajac sa zastavil a povedal jej, že uteká pred poľovníkom.', kind: 'epika' },
  { text: 'MAMA (vojde do izby): Ešte stále nespíš? / LUCIA: Nemôžem zaspať, mami. Zajtra mám test. / MAMA (sadne si k nej na posteľ): Tak mi povedz, čo sa máš naučiť.', kind: 'drama' },
  { text: 'DEDKO: Kto mi zase vzal okuliare? / PETER (schováva sa za dvere): Ja nie! / DEDKO (smeje sa): Tak ich asi zjedla mačka.', kind: 'drama' },
  { text: 'Knižnica je otvorená od pondelka do piatka od 9.00 do 17.00. Knihy si môžete požičať na štyri týždne.', kind: 'vecny' },
  { text: 'Zmes nalejeme do vymastenej formy a pečieme 30 minút pri teplote 180 °C.', kind: 'vecny' },
];

/**
 * Genres. `description` completes "Ako sa nazýva …?". `kind`: null for balada, which some
 * textbooks call epická and others lyricko-epická – it is never asked with a literárny druh.
 */
export const ZANRE: { name: string; kind: LiteraryKind | null; description: string }[] = [
  { name: 'rozprávka', kind: 'epika', description: 'epický žáner s čarovnými bytosťami a predmetmi, v ktorom dobro víťazí nad zlom' },
  { name: 'povesť', kind: 'epika', description: 'epický žáner, ktorý sa viaže na skutočné miesto, osobu alebo udalosť a často vysvetľuje vznik názvu' },
  { name: 'bájka', kind: 'epika', description: 'krátky epický žáner, v ktorom zvieratá konajú a hovoria ako ľudia a ktorý sa končí ponaučením' },
  { name: 'poviedka', kind: 'epika', description: 'kratší epický útvar s jednoduchým dejom a malým počtom postáv' },
  { name: 'román', kind: 'epika', description: 'rozsiahly epický útvar s viacerými dejovými líniami a mnohými postavami' },
  { name: 'detektívka', kind: 'epika', description: 'epický útvar, v ktorom sa postupne odhaľuje záhada, najčastejšie zločin' },
  { name: 'balada', kind: null, description: 'báseň s pochmúrnym, napínavým dejom, ktorý sa končí tragicky' },
  { name: 'óda', kind: 'lyrika', description: 'oslavná lyrická báseň' },
  { name: 'elégia', kind: 'lyrika', description: 'smútočná lyrická báseň, žalospev' },
  { name: 'ľudová pieseň', kind: 'lyrika', description: 'krátka lyrická báseň určená na spievanie, ktorej autora nepoznáme' },
  { name: 'komédia', kind: 'drama', description: 'veselá divadelná hra, ktorá zosmiešňuje ľudské chyby a končí sa dobre' },
  { name: 'tragédia', kind: 'drama', description: 'divadelná hra, v ktorej hlavný hrdina prehrá alebo zahynie' },
];

// ── sloh: slohové postupy a jazykové štýly ──────────────────────────────────

export type Method = 'informacny' | 'rozpravaci' | 'opisny' | 'vykladovy' | 'uvahovy';

/** `to`: "útvar patrí k … slohovému postupu"; `forms`: slohové útvary of the method. */
export const METHODS: Record<Method, { label: string; to: string; forms: string[]; why: string }> = {
  informacny: { label: 'informačný', to: 'informačnému', forms: ['správa', 'oznámenie', 'pozvánka', 'inzerát'], why: 'Informačný slohový postup stručne a presne podáva informácie: čo, kde, kedy, kto.' },
  rozpravaci: { label: 'rozprávací', to: 'rozprávaciemu', forms: ['rozprávanie'], why: 'Rozprávací slohový postup rozpráva príbeh v časovom slede – má dej a postavy.' },
  opisny: { label: 'opisný', to: 'opisnému', forms: ['opis', 'charakteristika', 'návod'], why: 'Opisný slohový postup opisuje vlastnosti osoby, veci, miesta alebo postupu.' },
  vykladovy: { label: 'výkladový', to: 'výkladovému', forms: ['výklad'], why: 'Výkladový slohový postup vysvetľuje príčiny, súvislosti a dôvody javov.' },
  uvahovy: { label: 'úvahový', to: 'úvahovému', forms: ['úvaha'], why: 'Úvahový slohový postup premýšľa o probléme, kladie otázky a zdôvodňuje názor autora.' },
};

export const UKAZKY_POSTUPOV: { text: string; method: Method }[] = [
  { text: 'Oznamujeme rodičom, že rodičovské združenie sa uskutoční v utorok 14. novembra o 16.30 v triede 9.A.', method: 'informacny' },
  { text: 'V sobotu sa v mestskej športovej hale konal turnaj vo florbale. Zúčastnilo sa na ňom osem škôl, zvíťazili žiaci zo ZŠ Komenského.', method: 'informacny' },
  { text: 'Keď sme došli na chatu, začalo pršať. Otec rýchlo zakúril v peci a mama uvarila čaj. Večer sme potom hrali karty až do polnoci.', method: 'rozpravaci' },
  { text: 'Raz v lete sme sa s bratom stratili v lese. Dlho sme blúdili, až kým sme nezačuli zvon z dediny.', method: 'rozpravaci' },
  { text: 'Môj pes Bodko je malý hnedý jazvečík. Má dlhé uši, krátke nohy a veselé čierne oči. Keď sa teší, krúti celým telom.', method: 'opisny' },
  { text: 'Naša trieda je svetlá a priestranná. Pri okne stojí katedra, na stenách visia mapy a nástenka s prácami žiakov.', method: 'opisny' },
  { text: 'Dúha vzniká, keď slnečné svetlo prechádza kvapkami vody. Kvapky svetlo lámu a rozkladajú ho na farby, preto ich vidíme na oblohe vedľa seba.', method: 'vykladovy' },
  { text: 'Rastliny potrebujú svetlo, pretože pomocou neho vyrábajú živiny. Bez svetla by nemohli rásť.', method: 'vykladovy' },
  { text: 'Je dôležité mať veľa kamarátov? Myslím si, že nie. Lepšie je mať jedného skutočného priateľa, na ktorého sa môžem spoľahnúť.', method: 'uvahovy' },
  { text: 'Prečo vlastne čítame knihy? Podľa mňa preto, lebo nám ukážu svety, do ktorých by sme sa inak nikdy nedostali.', method: 'uvahovy' },
];

export type Style = 'hovorovy' | 'naucny' | 'publicisticky' | 'administrativny' | 'umelecky' | 'recnicky';

/** `of`: "útvar patrí do … štýlu"; `also`: other accepted answers; `forms`: slohové útvary of the style. */
export const STYLES: Record<Style, { label: string; of: string; also?: string[]; forms: string[]; why: string }> = {
  hovorovy: { label: 'hovorový', of: 'hovorového', forms: [], why: 'Hovorový štýl je jazyk bežných rozhovorov – je neformálny, často v dialógu a s hovorovými slovami.' },
  naucny: { label: 'náučný', of: 'náučného', also: ['odborný'], forms: ['výklad', 'referát'], why: 'Náučný (odborný) štýl presne vysvetľuje pojmy a javy, používa odborné slová – učebnice, encyklopédie.' },
  publicisticky: { label: 'publicistický', of: 'publicistického', forms: ['reportáž', 'interview', 'novinová správa'], why: 'Publicistický štýl informuje o aktuálnych udalostiach v novinách, časopisoch, rozhlase a televízii.' },
  administrativny: { label: 'administratívny', of: 'administratívneho', also: ['úradný'], forms: ['žiadosť', 'životopis', 'úradný list', 'objednávka'], why: 'Administratívny (úradný) štýl má pevnú formu a vecný jazyk – žiadosti, tlačivá, úradné listy.' },
  umelecky: { label: 'umelecký', of: 'umeleckého', forms: ['báseň', 'rozprávka', 'román'], why: 'Umelecký štýl je jazyk literatúry – používa umelecké prostriedky a vytvára obrazy.' },
  recnicky: { label: 'rečnícky', of: 'rečníckeho', forms: ['príhovor', 'prejav'], why: 'Rečnícky štýl je určený na prednes pred publikom – oslovuje poslucháčov.' },
};

export const UKAZKY_STYLOV: { text: string; style: Style }[] = [
  { text: '„Hej, Maťo, ideš poobede von?“ „Neviem, asi nie, mám kopu úloh.“', style: 'hovorovy' },
  { text: '„Mami, kde mám tenisky?“ „Pozri sa pod posteľ, tam sú vždy.“', style: 'hovorovy' },
  { text: 'Podstatné mená sú ohybný slovný druh. Pomenúvajú osoby, zvieratá, veci, vlastnosti a deje.', style: 'naucny' },
  { text: 'Srdce je sval, ktorý pumpuje krv do celého tela. U dospelého človeka udrie v pokoji približne 60- až 80-krát za minútu.', style: 'naucny' },
  { text: 'Žiaci zo Žiliny vyhrali celoslovenskú súťaž v robotike. Ich robot dokázal za dve minúty roztriediť sto farebných kociek.', style: 'publicisticky' },
  { text: 'V sobotu otvorili v meste nové detské ihrisko. Na slávnostnom otvorení prestrihol pásku starosta a deti si hneď vyskúšali lezeckú stenu.', style: 'publicisticky' },
  { text: 'Žiadam o uvoľnenie môjho syna, žiaka 9.A triedy, z vyučovania dňa 12. marca z rodinných dôvodov.', style: 'administrativny' },
  { text: 'Záväzne si objednávam 2 kusy pracovného zošita z matematiky pre 9. ročník. Platbu uhradím na dobierku.', style: 'administrativny' },
  { text: 'Nad dolinou sa rozlievala ranná hmla a smreky v nej stáli ako tichí strážcovia.', style: 'umelecky' },
  { text: 'Vietor si pohvizdoval v komíne a staré hodiny v kuchyni pomaly odbíjali polnoc.', style: 'umelecky' },
  { text: 'Milí spolužiaci, vážení učitelia! Dnes sa lúčime so školou, ktorá nám bola deväť rokov druhým domovom.', style: 'recnicky' },
  { text: 'Vážení rodičia, dovoľte mi, aby som vás privítala na našej vianočnej besiedke.', style: 'recnicky' },
];

// ── fakt a názor ────────────────────────────────────────────────────────────

/** `note`: why a tricky statement is what it is (e.g. a fact with "najvyšší"). */
export const FAKTY_NAZORY: { text: string; kind: 'fakt' | 'nazor'; note?: string }[] = [
  { text: 'Bratislava je hlavné mesto Slovenska.', kind: 'fakt' },
  { text: 'Gerlachovský štít je najvyšší vrch Slovenska.', kind: 'fakt', note: 'Aj keď je v ňom slovo najvyšší, výšku vrchov možno zmerať a overiť.' },
  { text: 'Rok má dvanásť mesiacov.', kind: 'fakt' },
  { text: 'Voda zamŕza pri teplote 0 °C.', kind: 'fakt' },
  { text: 'Dunaj preteká Bratislavou.', kind: 'fakt' },
  { text: 'Slovensko je členom Európskej únie od roku 2004.', kind: 'fakt' },
  { text: 'Futbalový zápas trvá dvakrát 45 minút.', kind: 'fakt' },
  { text: 'Včely zbierajú nektár z kvetov.', kind: 'fakt' },
  { text: 'Vlak do Košíc odchádza o 7.15 z druhej koľaje.', kind: 'fakt', note: 'Dá sa to overiť v cestovnom poriadku.' },
  { text: 'V našej triede je 24 žiakov.', kind: 'fakt', note: 'Dá sa to overiť – stačí žiakov spočítať.' },
  { text: 'Knižnica je v sobotu zatvorená.', kind: 'fakt' },
  { text: 'Najdlhšia rieka Slovenska je Váh.', kind: 'fakt', note: 'Aj keď je v ňom slovo najdlhšia, dĺžku riek možno zmerať a overiť.' },
  { text: 'Matematika je najzaujímavejší predmet.', kind: 'nazor' },
  { text: 'Leto je najkrajšie ročné obdobie.', kind: 'nazor' },
  { text: 'Ten film bol strašne nudný.', kind: 'nazor' },
  { text: 'Myslím si, že by sme mali mať viac hodín telesnej výchovy.', kind: 'nazor' },
  { text: 'Podľa mňa sú mačky lepšie domáce zvieratá ako psy.', kind: 'nazor' },
  { text: 'Pizza je najlepšie jedlo na svete.', kind: 'nazor' },
  { text: 'Hokej je zábavnejší ako futbal.', kind: 'nazor' },
  { text: 'Táto kniha sa oplatí prečítať.', kind: 'nazor' },
  { text: 'Domáce úlohy sú úplne zbytočné.', kind: 'nazor' },
  { text: 'Nové ihrisko pri škole je krásne.', kind: 'nazor' },
  { text: 'Bratislava je najkrajšie mesto na Slovensku.', kind: 'nazor', note: 'Či je mesto najkrajšie, sa nedá zmerať ani overiť – každý to môže vidieť inak.' },
  { text: 'Cestovať vlakom je lepšie ako cestovať autom.', kind: 'nazor' },
];
