/**
 * Hand-written lists for the SJL tasks that ask for a form in context – the most common open
 * tasks of the real test: spelling several words in one sentence, vykanie, numerals in words,
 * phrases in the right case, druhové privlastňovacie adjectives, names of countries, degrees,
 * adverbs and verb forms. Every form is written out here (and reviewed); the code never builds
 * one. All sentences are our own.
 */

/**
 * A sentence with several gaps: `[y]` an i/í/y/ý letter, `{V}` a letter whose case is the
 * question (capital or small). `why` explains every gap, in order. `topic`: the drill it belongs to.
 */
export interface GapSentence {
  text: string;
  topic: 'vybrane-slova' | 'koncovky' | 'velke-pismena';
  why: string[];
}

export const PRAVOPIS_VETY: GapSentence[] = [
  {
    text: 'Ráno b[y]lo s[y]chravo, a tak sme si na v[ý]let do Ž[i]liny obliekli nepremokavé bundy.',
    topic: 'vybrane-slova',
    why: ['bylo – tvar slovesa byť (vybrané slovo)', 'sychravo – príbuzné s vybraným slovom sychravý', 'výlet – predpona vý-', 'Žiliny – po mäkkej spoluhláske ž píšeme vždy i'],
  },
  {
    text: 'Starý ml[y]nár s[y]pal múku do vriec, kým jeho s[y]n opravoval koleso ml[y]na.',
    topic: 'vybrane-slova',
    why: ['mlynár – príbuzné s vybraným slovom mlyn', 'sypal – vybrané slovo sypať', 'syn – vybrané slovo', 'mlyna – vybrané slovo mlyn'],
  },
  {
    text: 'Kohút sa p[y]šne prechádzal po dvore a s[i]vé mačiatko naňho z[í]zalo spoza vrecia s ob[i]lím.',
    topic: 'vybrane-slova',
    why: ['pyšne – príbuzné s vybraným slovom pýcha', 'sivé – sivý nie je vybrané slovo, píšeme i', 'zízalo – zízať nie je vybrané slovo, píšeme í', 'obilím – obilie nie je vybrané slovo, píšeme i'],
  },
  {
    text: 'Vo {V}[y]sokých Tatrách sme v[i]deli kamzíka a počuli p[í]skanie sv[i]šťa.',
    topic: 'vybrane-slova',
    why: ['Vysoké Tatry – názov pohoria, obe slová s veľkým písmenom', 'Vysokých – príbuzné s vybraným slovom vysoký', 'videli – vidieť nie je vybrané slovo, píšeme i', 'pískanie – pískať nie je vybrané slovo, píšeme í', 'svišťa – svišť nie je vybrané slovo, píšeme i'],
  },
  {
    text: 'Na hodine f[y]ziky sme merali r[ý]chlosť autíčok na š[i]kmej doske a v[ý]sledk[y] sme zapísali do tabuľky.',
    topic: 'vybrane-slova',
    why: ['fyziky – fyzika je slovo cudzieho pôvodu, píše sa s y', 'rýchlosť – príbuzné s vybraným slovom rýchly', 'šikmej – po mäkkej spoluhláske š píšeme vždy i', 'výsledky – predpona vý-', 'výsledky – vzor dub, akuzatív množného čísla má koncovku -y'],
  },
  {
    text: 'Lekár mi na kašeľ predp[í]sal s[i]rup a odporučil mi v[y]ležať sa aspoň tr[i] dni.',
    topic: 'vybrane-slova',
    why: ['predpísal – písať nie je vybrané slovo, píšeme í', 'sirup – slovo cudzieho pôvodu, píše sa s i', 'vyležať – predpona vy-', 'tri – číslovka tri sa píše s i'],
  },
  {
    text: 'Pod lav[i]cou šuchotala m[y]š a z kŕm[i]dla nás pozorovala zvedavá s[ý]korka.',
    topic: 'vybrane-slova',
    why: ['lavicou – lavica nie je vybrané slovo, píšeme i', 'myš – vybrané slovo', 'kŕmidla – kŕmidlo nie je vybrané slovo, píšeme i', 'sýkorka – vybrané slovo'],
  },
  {
    text: 'Brat si pri futbale v[y]tkol členok, a tak sa doma nudil a len zab[í]jal čas pri poč[í]tači.',
    topic: 'vybrane-slova',
    why: ['vytkol – predpona vy-', 'zabíjal – od slova biť (udierať), nie byť; píšeme í', 'počítači – po mäkkej spoluhláske č píšeme vždy í'],
  },
  {
    text: 'Môj strýko b[ý]va na M[y]jave a v jeho záhrade sa m[i]hajú motýle aj vážk[y].',
    topic: 'vybrane-slova',
    why: ['býva – príbuzné s vybraným slovom bývať', 'Myjave – Myjava je vybrané slovo', 'mihajú – mihať sa nie je vybrané slovo, píšeme i', 'vážky – vzor žena, nominatív množného čísla má koncovku -y'],
  },
  {
    text: 'Hlas[i]tý v[ý]buch ohňostroja spôsob[i]l, že sa susedov pes celú noc triasol pod posteľou.',
    topic: 'vybrane-slova',
    why: ['hlasitý – nie je vybrané slovo, píšeme i', 'výbuch – predpona vý-', 'spôsobil – spôsobiť nie je vybrané slovo, píšeme i'],
  },
  {
    text: 'Náš t[í]m zv[í]ťazil v ol[y]mpiáde z b[i]ológie a postúpil do celoslovenského kola.',
    topic: 'vybrane-slova',
    why: ['tím – slovo cudzieho pôvodu, po slovensky sa píše s í', 'zvíťazil – víťaziť nie je vybrané slovo, píšeme í', 'olympiáde – slovo cudzieho pôvodu, píše sa s y', 'biológie – slovo cudzieho pôvodu, píše sa s i'],
  },
  {
    text: 'Na hodine hudobnej v[ý]chovy sme spievali h[y]mnu a učili sa v[y]tlieskať jej r[y]tmus.',
    topic: 'vybrane-slova',
    why: ['výchovy – predpona vý-', 'hymnu – hymna je slovo cudzieho pôvodu, píše sa s y', 'vytlieskať – predpona vy-', 'rytmus – slovo cudzieho pôvodu, píše sa s y'],
  },
  {
    text: 'Starý otec si pri oprave b[i]c[y]kla p[í]skal obľúbenú pesničku.',
    topic: 'vybrane-slova',
    why: ['bicykla – slovo cudzieho pôvodu, po b píšeme i', 'bicykla – po c píšeme y', 'pískal – pískať nie je vybrané slovo, píšeme í'],
  },
  {
    text: 'Chlapc[i] z našej tried[y] pomáhali starším susedom pri hrabaní lístia, ktoré napadalo pod lip[y] a gaštan[y].',
    topic: 'koncovky',
    why: ['chlapci – vzor chlap, nominatív množného čísla má koncovku -i', 'triedy – vzor žena, genitív jednotného čísla má koncovku -y', 'lipy – vzor žena, akuzatív množného čísla má koncovku -y', 'gaštany – vzor dub, akuzatív množného čísla má koncovku -y'],
  },
  {
    text: 'Mlad[í] hokejist[i] sa tešili z víťazstva nad súperom, ktorý mal oveľa skúsenejš[í]ch hráčov a vysok[ý]ch obrancov.',
    topic: 'koncovky',
    why: ['mladí – prídavné meno pri mužskom životnom podstatnom mene má v nominatíve množného čísla -í', 'hokejisti – vzor hrdina, nominatív množného čísla má koncovku -i', 'skúsenejších – 2. stupeň, vzor cudzí, genitív množného čísla -ích', 'vysokých – vzor pekný, genitív množného čísla -ých'],
  },
  {
    text: 'Deti sa hrali s mal[ý]m[i] mačiatkam[i] a s[ý]ty pes driemal pod star[ý]m stolom.',
    topic: 'koncovky',
    why: ['malými – vzor pekný, inštrumentál množného čísla -ými', 'malými – inštrumentál množného čísla sa končí na -mi, vždy s i', 'mačiatkami – inštrumentál množného čísla -ami, vždy s i', 'sýty – vybrané slovo', 'starým – vzor pekný, inštrumentál jednotného čísla -ým'],
  },
  {
    text: 'Dievčatá sa celé popoludnie hral[i] na ihrisku s nov[ý]m[i] loptami a kolobežkam[i].',
    topic: 'koncovky',
    why: ['hrali – minulý čas v množnom čísle má vždy koncovku -li, aj pri ženskom a strednom rode', 'novými – vzor pekný, inštrumentál množného čísla -ými', 'novými – inštrumentál množného čísla sa končí na -mi', 'kolobežkami – inštrumentál množného čísla -ami, vždy s i'],
  },
  {
    text: 'Pes zahrabal na dvore dve kost[i] a potom sa v[y]vaľoval v tráve pod jabloňam[i].',
    topic: 'koncovky',
    why: ['kosti – vzor kosť, akuzatív množného čísla má koncovku -i', 'vyvaľoval – predpona vy-', 'jabloňami – inštrumentál množného čísla -ami, vždy s i'],
  },
  {
    text: 'Žiac[i] deviatej tried[y] pripravili pre mladš[í]ch spolužiakov výstavu o vtáč[í]ch hniezdach.',
    topic: 'koncovky',
    why: ['žiaci – vzor chlap, nominatív množného čísla -i', 'triedy – vzor žena, genitív jednotného čísla -y', 'mladších – 2. stupeň, vzor cudzí, genitív množného čísla -ích', 'vtáčích – vzor páví, lokál množného čísla -ích'],
  },
  {
    text: 'Zahraničn[í] turist[i] obdivovali staré hrad[y] a fotografovali sa pred zrúcaninam[i].',
    topic: 'koncovky',
    why: ['zahraniční – prídavné meno pri mužskom životnom podstatnom mene má v nominatíve množného čísla -í', 'turisti – vzor hrdina, nominatív množného čísla -i', 'hrady – vzor dub, akuzatív množného čísla -y', 'zrúcaninami – inštrumentál množného čísla -ami, vždy s i'],
  },
  {
    text: 'Na {V}eľkú noc sme cestovali z {B}anskej {B}[y]strice do {S}tarého Smokovca.',
    topic: 'velke-pismena',
    why: ['Veľká noc – názov sviatku, veľké písmeno len v prvom slove', 'Banská Bystrica – v názve mesta píšeme veľké písmeno v každom slove', 'Banská Bystrica – v názve mesta píšeme veľké písmeno v každom slove', 'Bystrice – príbuzné s vybraným slovom bystrý', 'Starý Smokovec – v názve obce píšeme veľké písmeno v každom slove'],
  },
  {
    text: 'Leteli sme nad {A}tlantickým {o}ceánom do {S}pojených {š}tátov amerických.',
    topic: 'velke-pismena',
    why: ['Atlantický oceán – veľké písmeno len v prvom slove', 'oceán – všeobecné slovo v názve oceánu píšeme malým', 'Spojené štáty americké – veľké písmeno len v prvom slove', 'štátov – všeobecné slovo v názve štátu píšeme malým'],
  },
  {
    text: 'Pri {D}unaji stojí na vysokej skale zrúcanina {D}evínskeho {h}radu.',
    topic: 'velke-pismena',
    why: ['Dunaj – názov rieky je vlastné meno', 'Devínsky hrad – veľké písmeno len v prvom slove', 'hrad – všeobecné slovo v názve hradu píšeme malým'],
  },
  {
    text: 'Na {V}ianoce som dostal knihu {M}alý {p}rinc a spoločenskú hru {Č}loveče, nehnevaj sa.',
    topic: 'velke-pismena',
    why: ['Vianoce – názov sviatku', 'Malý princ – v názve knihy je veľké písmeno len na začiatku', 'princ – ďalšie slová názvu knihy píšeme malým', 'Človeče, nehnevaj sa – názov hry začína veľkým písmenom'],
  },
  {
    text: 'Z vrcholu {Ď}umbiera v {N}ízkych {T}atrách vidno za pekného počasia aj {V}[y]soké {T}atry.',
    topic: 'velke-pismena',
    why: ['Ďumbier – názov vrchu je vlastné meno', 'Nízke Tatry – v názve pohoria píšeme veľké písmeno v každom slove', 'Nízke Tatry – v názve pohoria píšeme veľké písmeno v každom slove', 'Vysoké Tatry – názov pohoria', 'Vysoké – príbuzné s vybraným slovom vysoký', 'Vysoké Tatry – v názve pohoria píšeme veľké písmeno v každom slove'],
  },
  {
    text: 'Môj ujo pracuje v {n}emeckej firme v {B}ratislave a domov sa vracia každý {p}iatok.',
    topic: 'velke-pismena',
    why: ['nemeckej – prídavné meno od názvu štátu píšeme malým písmenom', 'Bratislava – názov mesta', 'piatok – názvy dní píšeme malým písmenom'],
  },
];

/** Vykanie: one correct sentence and typical wrong versions of it. */
export interface Vykanie {
  correct: string;
  wrong: string[];
}

export const VYKANIE_RULE =
  'Pri vykaní je sloveso v množnom čísle – aj jeho l-ový tvar: boli ste, mohli by ste, prišli by ste. Prídavné meno sa zhoduje s osobou, ktorej vykáme: je v jednotnom čísle a v jej rode – spokojná, istý, taká láskavá.';

export const VYKANIE: Vykanie[] = [
  {
    correct: 'Pani riaditeľka, boli by ste taká láskavá a podpísali mi žiadosť?',
    wrong: ['Pani riaditeľka, bola by ste taká láskavá a podpísala mi žiadosť?', 'Pani riaditeľka, boli by ste také láskavé a podpísali mi žiadosť?', 'Pani riaditeľka, boli by ste taká láskavá a podpísala mi žiadosť?'],
  },
  {
    correct: 'Pán tréner, mohli by ste nám vysvetliť nové pravidlá?',
    wrong: ['Pán tréner, mohol by ste nám vysvetliť nové pravidlá?'],
  },
  {
    correct: 'Pani Nováková, boli ste spokojná so svojím výsledkom?',
    wrong: ['Pani Nováková, bola ste spokojná so svojím výsledkom?', 'Pani Nováková, boli ste spokojní so svojím výsledkom?'],
  },
  {
    correct: 'Pán doktor, ste si istý, že je ruka zlomená?',
    wrong: ['Pán doktor, ste si istí, že je ruka zlomená?'],
  },
  {
    correct: 'Pán starosta, prišli by ste aj na náš školský koncert?',
    wrong: ['Pán starosta, prišiel by ste aj na náš školský koncert?'],
  },
  {
    correct: 'Pani učiteľka, už ste opravili naše písomky?',
    wrong: ['Pani učiteľka, už ste opravila naše písomky?'],
  },
  {
    correct: 'Pán Horváth, cítili ste sa po maratóne unavený?',
    wrong: ['Pán Horváth, cítil ste sa po maratóne unavený?', 'Pán Horváth, cítili ste sa po maratóne unavení?'],
  },
  {
    correct: 'Pani spisovateľka, boli by ste ochotná a venovali nám svoju knihu?',
    wrong: ['Pani spisovateľka, boli by ste ochotná a venovala nám svoju knihu?', 'Pani spisovateľka, bola by ste ochotná a venovala nám svoju knihu?'],
  },
  {
    correct: 'Pán profesor, nechceli by ste sa s nami odfotiť?',
    wrong: ['Pán profesor, nechcel by ste sa s nami odfotiť?'],
  },
  {
    correct: 'Pani doktorka, ste už pripravená na ďalšieho pacienta?',
    wrong: ['Pani doktorka, ste už pripravení na ďalšieho pacienta?'],
  },
  {
    correct: 'Pán vedúci, mali by ste po obede chvíľu čas?',
    wrong: ['Pán vedúci, mal by ste po obede chvíľu čas?'],
  },
  {
    correct: 'Pani Kováčová, boli ste už niekedy v Japonsku?',
    wrong: ['Pani Kováčová, bola ste už niekedy v Japonsku?'],
  },
];

/**
 * A form to write into a sentence. `sentence` has one gap `___`; `base` is shown in parentheses
 * (the word or number to put in the right form). `wrong`: typical wrong forms for the MC version.
 */
export interface FormTask {
  topic: 'podstatne-mena' | 'pridavne-mena' | 'slovesa' | 'slovne-druhy' | 'velke-pismena';
  /** What to do, e.g. "Napíš číslovku slovom v správnom tvare". */
  instruction: string;
  sentence: string;
  base: string;
  answer: string;
  accepted?: string[];
  wrong: string[];
  why: string;
}

const CISLOVKA = 'Napíš číslovku slovom v správnom tvare';
const SPOJENIE = 'Doplň slovné spojenie v správnom tvare';
const DRUHOVE = 'Doplň druhové privlastňovacie prídavné meno od slova v zátvorke';
const OD_NAZVU = 'Doplň prídavné meno utvorené od názvu v zátvorke';
const KRAJINA = 'Doplň názov krajiny v správnom tvare aj s predložkou';
const STUPEN = 'Doplň prídavné meno v zátvorke v správnom stupni a tvare';
const PRISLOVKA = 'Utvor z prídavného mena v zátvorke príslovku a doplň ju';

export const TVARY: FormTask[] = [
  // ── číslovky ──
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Na súťaž prišli žiaci z ___ škôl.', base: '8', answer: 'ôsmich', wrong: ['osem', 'ôsmych', 'osemich'], why: 'Z koľkých škôl? – z ôsmich. Číslovka osem má v genitíve tvar ôsmich.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Do finále postúpilo ___ družstiev.', base: '21', answer: 'dvadsaťjeden', wrong: ['dvadsať jeden', 'dvadsaťjedna', 'dvacaťjeden'], why: 'Zložené základné číslovky píšeme spolu ako jedno slovo: dvadsaťjeden.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Na výlet pôjdem so ___ spolužiakmi.', base: '4', answer: 'štyrmi', wrong: ['štyrami', 'štyroma', 'štyri'], why: 'S kým? – so štyrmi spolužiakmi. V inštrumentáli má číslovka štyri spisovný tvar štyrmi.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Do triedy prišli ___ noví žiaci.', base: '2', answer: 'dvaja', wrong: ['dva', 'dve', 'dvoja'], why: 'Pri mužských životných podstatných menách (žiaci) používame tvar dvaja.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'V sade rástli ___ staré jablone.', base: '2', answer: 'dve', wrong: ['dva', 'dvaja', 'dvoje'], why: 'Pri podstatných menách ženského rodu (jablone) používame tvar dve.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Bývame na ___ poschodí.', base: '5.', answer: 'piatom', wrong: ['piatem', 'päťom', 'piatim'], why: 'Na koľkom poschodí? – na piatom. Radová číslovka piaty má v lokáli tvar piatom.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Vlak meškal ___ minút.', base: '15', answer: 'pätnásť', wrong: ['päťnásť', 'patnásť', 'pätnást'], why: 'Píšeme pätnásť – uprostred je t, nie ť (pät-násť), na konci ť.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Turnaja sa zúčastnilo ___ tímov.', base: '40', answer: 'štyridsať', wrong: ['štyrydsať', 'štyridsat', 'štyrisať'], why: 'Píšeme štyridsať – ako štyri, s i po r.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Do kina sme išli s ___ kamarátmi.', base: '3', answer: 'tromi', accepted: ['troma'], wrong: ['tri', 'trojmi', 'trema'], why: 'S kým? – s tromi (aj s troma) kamarátmi. Oba tvary inštrumentálu sú spisovné.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Z ___ odpovedí bola správna len jedna.', base: '4', answer: 'štyroch', wrong: ['štyri', 'štyrich', 'štyrech'], why: 'Z koľkých odpovedí? – zo štyroch. Číslovka štyri má v genitíve tvar štyroch.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Dedko oslávil ___ narodeniny.', base: '70.', answer: 'sedemdesiate', wrong: ['sedemdesiaty', 'sedemdesiat', 'sedemdesiatej'], why: 'Koľké narodeniny? – sedemdesiate. Radová číslovka sa zhoduje s podstatným menom narodeniny (množné číslo).' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Úlohu som skúšal vyriešiť ___.', base: '3-krát', answer: 'trikrát', wrong: ['tri krát', 'tri-krát', 'trykrát'], why: 'Násobné číslovky píšeme spolu ako jedno slovo: trikrát.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Kniha má ___ strán.', base: '150', answer: 'stopäťdesiat', wrong: ['sto päťdesiat', 'stopädesiat', 'stopäťdesiať'], why: 'Zložené základné číslovky píšeme spolu: stopäťdesiat. Na konci desiatok je t: päťdesiat.' },
  { topic: 'pridavne-mena', instruction: CISLOVKA, sentence: 'Pri ___ stoloch sedeli hostia.', base: '2', answer: 'dvoch', wrong: ['dva', 'dvoma', 'dvom'], why: 'Pri koľkých stoloch? – pri dvoch. V lokáli má číslovka dva tvar dvoch.' },

  // ── slovné spojenia v páde ──
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Pani učiteľka sa porozprávala s ___.', base: 'naši noví spolužiaci', answer: 'našimi novými spolužiakmi', wrong: ['našími novými spolužiakmi', 'našimi novýmy spolužiakmi', 'našimi novými spolužiakami'], why: 'S kým? – s našimi novými spolužiakmi (inštrumentál množného čísla). Našimi má krátke i.' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Ďakujeme ___ za pomoc.', base: 'naši susedia', answer: 'našim susedom', wrong: ['naším susedom', 'našim susedov', 'našom susedom'], why: 'Komu? – našim susedom (datív množného čísla, krátke i). Naším s dlhým í je inštrumentál jednotného čísla: s naším susedom.' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Pred ___ sa deti hrali s loptou.', base: 'náš dom', answer: 'naším domom', wrong: ['našim domom', 'našom domom', 'nášim domom'], why: 'Pred čím? – pred naším domom (inštrumentál jednotného čísla, dlhé í).' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Na stretnutí sa zúčastnili aj ___.', base: 'slovenský športovec – v množnom čísle', answer: 'slovenskí športovci', wrong: ['slovenský športovci', 'slovenské športovci', 'slovenskí športovcy'], why: 'Kto? – slovenskí športovci. Prídavné meno pri mužskom životnom podstatnom mene má v nominatíve množného čísla -í, podstatné meno (vzor chlap) -i.' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Babka nám rozprávala o ___.', base: 'staré časy', answer: 'starých časoch', wrong: ['starích časoch', 'starých časiach', 'staré časy'], why: 'O čom? – o starých časoch (lokál množného čísla).' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Bez ___ by sme v horách zablúdili.', base: 'dobrá mapa', answer: 'dobrej mapy', wrong: ['dobrej mapi', 'dobrá mapy', 'dobrú mapu'], why: 'Bez čoho? – bez dobrej mapy (genitív jednotného čísla, vzor žena: -y).' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Pred ___ stál dlhý rad ľudí.', base: 'nové kino', answer: 'novým kinom', wrong: ['novím kinom', 'nového kina', 'novom kinom'], why: 'Pred čím? – pred novým kinom (inštrumentál jednotného čísla).' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Hráči sa tešili zo ___.', base: 'zaslúžené víťazstvo', answer: 'zaslúženého víťazstva', wrong: ['zaslúženeho víťazstva', 'zaslúžené víťazstvo', 'zaslúženého víťazstvom'], why: 'Z čoho? – zo zaslúženého víťazstva (genitív jednotného čísla).' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Starosta poďakoval ___.', base: 'všetci dobrovoľníci', answer: 'všetkým dobrovoľníkom', wrong: ['všetkím dobrovoľníkom', 'všetkých dobrovoľníkov', 'všetkým dobrovoľníkov'], why: 'Komu? – všetkým dobrovoľníkom (datív množného čísla).' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Z ___ sme vybrali tú najkrajšiu.', base: 'mnohé fotografie', answer: 'mnohých fotografií', wrong: ['mnohých fotografii', 'mnohích fotografií', 'mnohé fotografie'], why: 'Z čoho? – z mnohých fotografií (genitív množného čísla, fotografia – fotografií).' },
  { topic: 'podstatne-mena', instruction: SPOJENIE, sentence: 'Zdravotné sestry sa starajú o ___.', base: 'chorí ľudia', answer: 'chorých ľudí', wrong: ['chorích ľudí', 'chorých ľudy', 'chorí ľudia'], why: 'O koho? – o chorých ľudí (akuzatív množného čísla).' },

  // ── druhové privlastňovacie prídavné mená (vzor páví) ──
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'Z koruny stromu sa ozýval ___ spev.', base: 'vták', answer: 'vtáčí', wrong: ['vtáči', 'vtáčy', 'vtáčny'], why: 'Vtáčí – vzor páví. Má dlhé -í aj po dlhej slabike (výnimka z rytmického krátenia).' },
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'V snehu sme našli ___ stopy.', base: 'vlk', answer: 'vlčie', wrong: ['vlčé', 'vlčí', 'vlkové'], why: 'Aké stopy? – vlčie (vzor páví, množné číslo: pávie → vlčie).' },
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'Na vysokej skale bolo ___ hniezdo.', base: 'orol', answer: 'orlie', wrong: ['orlé', 'orlí', 'orlové'], why: 'Aké hniezdo? – orlie (vzor páví, stredný rod: pávie → orlie).' },
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'Mláďatá spali v ___ nore.', base: 'líška', answer: 'líščej', wrong: ['líščí', 'líščia', 'líšcej'], why: 'V akej nore? – v líščej (vzor páví, lokál ženského rodu: pávej → líščej).' },
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'Na dvore sa ozval hlasný ___ štekot.', base: 'pes', answer: 'psí', wrong: ['psý', 'psy', 'psovský'], why: 'Aký štekot? – psí (vzor páví, mužský rod).' },
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'Na trhu sme kúpili ___ med.', base: 'včela', answer: 'včelí', wrong: ['včelý', 'včelný', 'včeli'], why: 'Aký med? – včelí (vzor páví, mužský rod).' },
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'Na stene poľovníckej chaty viseli ___ parohy.', base: 'jeleň', answer: 'jelenie', wrong: ['jelení', 'jelenné', 'jeleňové'], why: 'Aké parohy? – jelenie (vzor páví, množné číslo: pávie → jelenie).' },
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'Z ___ hniezda vypadlo malé mláďa.', base: 'vták', answer: 'vtáčieho', wrong: ['vtáčího', 'vtáčeho', 'vtáčného'], why: 'Z akého hniezda? – z vtáčieho (vzor páví, genitív: pávieho → vtáčieho).' },
  { topic: 'pridavne-mena', instruction: DRUHOVE, sentence: 'Ráno nás zobudilo ___ kikiríkanie.', base: 'kohút', answer: 'kohútie', wrong: ['kohútí', 'kohúté', 'kohútové'], why: 'Aké kikiríkanie? – kohútie (vzor páví, stredný rod).' },

  // ── prídavné mená od názvov miest a krajín (malé písmeno) ──
  { topic: 'velke-pismena', instruction: OD_NAZVU, sentence: 'Na raňajky sme mali ___ šunku.', base: 'Praha', answer: 'pražskú', wrong: ['Pražskú', 'prahskú', 'prašskú'], why: 'Prídavné mená od názvov miest píšeme malým písmenom: pražská šunka. Od Praha je pražský.' },
  { topic: 'velke-pismena', instruction: OD_NAZVU, sentence: 'V obchode predávali ___ syry.', base: 'Holandsko', answer: 'holandské', wrong: ['Holandské', 'holandskie', 'holandský'], why: 'Prídavné mená od názvov krajín píšeme malým písmenom: holandské syry.' },
  { topic: 'velke-pismena', instruction: OD_NAZVU, sentence: 'Zúčastnili sme sa na ___ hudobnom festivale.', base: 'Trenčín', answer: 'trenčianskom', wrong: ['Trenčianskom', 'trenčínskom', 'trenčinskom'], why: 'Od Trenčín je trenčiansky – malým písmenom: na trenčianskom festivale.' },
  { topic: 'velke-pismena', instruction: OD_NAZVU, sentence: 'Na dovolenke sme ochutnali pravú ___ pizzu.', base: 'Taliansko', answer: 'taliansku', wrong: ['Taliansku', 'talianskú', 'italskú'], why: 'Prídavné mená od názvov krajín píšeme malým písmenom: talianska pizza. V akuzatíve: taliansku.' },
  { topic: 'velke-pismena', instruction: OD_NAZVU, sentence: 'Vo ___ metre bolo veľa ľudí.', base: 'Viedeň', answer: 'viedenskom', wrong: ['Viedenskom', 'viedeňskom', 'viedenském'], why: 'Od Viedeň je viedenský – malým písmenom a bez mäkčeňa: vo viedenskom metre.' },
  { topic: 'velke-pismena', instruction: OD_NAZVU, sentence: 'Pri ___ pobreží plávali delfíny.', base: 'Chorvátsko', answer: 'chorvátskom', wrong: ['Chorvátskom', 'chorvatskom', 'chorvátskem'], why: 'Prídavné mená od názvov krajín píšeme malým písmenom: pri chorvátskom pobreží.' },
  { topic: 'velke-pismena', instruction: OD_NAZVU, sentence: 'V Maďarsku sme platili ___ forintmi.', base: 'Maďarsko', answer: 'maďarskými', wrong: ['Maďarskými', 'maďarskýmy', 'maďarskími'], why: 'Malým písmenom a v inštrumentáli množného čísla: maďarskými forintmi.' },

  // ── názov krajiny s predložkou ──
  { topic: 'velke-pismena', instruction: KRAJINA, sentence: 'Tieto pomaranče dovážajú ___.', base: 'Španielsko', answer: 'zo Španielska', wrong: ['z Španielska', 'zo španielska', 'so Španielska'], why: 'Odkiaľ? – zo Španielska. Pred slovom so začiatočným š píšeme zo. Názov štátu píšeme veľkým písmenom.' },
  { topic: 'velke-pismena', instruction: KRAJINA, sentence: 'Teta sa vrátila ___.', base: 'Nemecko', answer: 'z Nemecka', wrong: ['zo Nemecka', 's Nemecka', 'z nemecka'], why: 'Odkiaľ? – z Nemecka (predložka z s genitívom). Názov štátu píšeme veľkým písmenom.' },
  { topic: 'velke-pismena', instruction: KRAJINA, sentence: 'Cez leto pocestujeme ___.', base: 'Grécko', answer: 'do Grécka', wrong: ['do grécka', 'do Grécku', 'na Grécko'], why: 'Kam? – do Grécka. Názov štátu píšeme veľkým písmenom.' },
  { topic: 'velke-pismena', instruction: KRAJINA, sentence: 'Na súťaž pricestovali žiaci aj ___.', base: 'Japonsko', answer: 'z Japonska', wrong: ['zo Japonska', 's Japonska', 'z japonska'], why: 'Odkiaľ? – z Japonska (predložka z s genitívom, nie s).' },
  { topic: 'velke-pismena', instruction: KRAJINA, sentence: 'Leto sme strávili ___.', base: 'Taliansko', answer: 'v Taliansku', wrong: ['vo Taliansku', 'v taliansku', 'v Talianske'], why: 'Kde? – v Taliansku (lokál). Názov štátu píšeme veľkým písmenom.' },
  { topic: 'velke-pismena', instruction: KRAJINA, sentence: 'Najlepší hokejisti turnaja boli ___.', base: 'Slovensko', answer: 'zo Slovenska', wrong: ['z Slovenska', 'so Slovenska', 'zo slovenska'], why: 'Odkiaľ? – zo Slovenska. Pred slovom so začiatočnou skupinou spoluhlások sl- píšeme zo.' },

  // ── stupňovanie v tvare ──
  { topic: 'pridavne-mena', instruction: STUPEN, sentence: 'Dnešný test bol ešte ___ ako ten minulý.', base: 'ťažký', answer: 'ťažší', wrong: ['ťažkejší', 'najťažší', 'ťaží'], why: 'Porovnávame dve veci, preto 2. stupeň: ťažký – ťažší.' },
  { topic: 'pridavne-mena', instruction: STUPEN, sentence: 'Môj brat je ___ zo všetkých chlapcov v triede.', base: 'vysoký', answer: 'najvyšší', wrong: ['najvysokejší', 'vyšší', 'najvišší'], why: 'Zo všetkých – 3. stupeň: vysoký – vyšší – najvyšší.' },
  { topic: 'pridavne-mena', instruction: STUPEN, sentence: 'Po oprave je bicykel oveľa ___ ako predtým.', base: 'rýchly', answer: 'rýchlejší', wrong: ['rýchlejši', 'najrýchlejší', 'rýchlší'], why: 'Porovnávame, preto 2. stupeň: rýchly – rýchlejší.' },
  { topic: 'pridavne-mena', instruction: STUPEN, sentence: 'Táto cesta je ___ ako tá cez les.', base: 'krátky', answer: 'kratšia', wrong: ['krátkejšia', 'kratší', 'krátšia'], why: '2. stupeň v ženskom rode (cesta): krátky – kratší, kratšia.' },
  { topic: 'pridavne-mena', instruction: STUPEN, sentence: 'Naša chata je ___ ako vaša.', base: 'malý', answer: 'menšia', wrong: ['malejšia', 'menší', 'malšia'], why: 'Malý sa stupňuje nepravidelne: malý – menší. V ženskom rode: menšia.' },
  { topic: 'pridavne-mena', instruction: STUPEN, sentence: 'Toto bol ___ koláč, aký som kedy jedol.', base: 'zlý', answer: 'najhorší', wrong: ['najzlejší', 'horší', 'najhorši'], why: 'Zlý sa stupňuje nepravidelne: zlý – horší – najhorší.' },
  { topic: 'pridavne-mena', instruction: STUPEN, sentence: 'Sestra je o dva roky ___ ako ja.', base: 'starý', answer: 'staršia', wrong: ['starejšia', 'starší', 'starša'], why: '2. stupeň v ženskom rode (sestra): starý – starší, staršia.' },
  { topic: 'pridavne-mena', instruction: STUPEN, sentence: 'Zimy sú u nás čoraz ___.', base: 'teplý', answer: 'teplejšie', wrong: ['teplejší', 'teplejšé', 'najteplejšie'], why: '2. stupeň v množnom čísle (zimy): teplý – teplejší, teplejšie.' },

  // ── príslovky z prídavných mien ──
  { topic: 'slovne-druhy', instruction: PRISLOVKA, sentence: 'Pani predavačka sa na nás ___ usmiala.', base: 'priateľský', answer: 'priateľsky', wrong: ['priateľský', 'priateľskí', 'priateľsko'], why: 'Príslovky od prídavných mien na -ský sa končia na -sky – s krátkym y: priateľsky.' },
  { topic: 'slovne-druhy', instruction: PRISLOVKA, sentence: 'Rozprávala ___ takmer bez prízvuku.', base: 'anglický', answer: 'anglicky', wrong: ['anglický', 'Anglicky', 'anglicko'], why: 'Príslovky od prídavných mien na -cký sa končia na -cky, s krátkym y a malým písmenom: anglicky.' },
  { topic: 'slovne-druhy', instruction: PRISLOVKA, sentence: 'Brankár sa bránil ___ až do konca zápasu.', base: 'statočný', answer: 'statočne', wrong: ['statočný', 'statočno', 'statočnie'], why: 'Od prídavného mena statočný je príslovka statočne (ako sa bránil?).' },
  { topic: 'slovne-druhy', instruction: PRISLOVKA, sentence: 'Úlohu som vyriešil celkom ___.', base: 'ľahký', answer: 'ľahko', wrong: ['ľahký', 'ľahky', 'ľahke'], why: 'Od prídavného mena ľahký je príslovka ľahko (ako som ju vyriešil?).' },
  { topic: 'slovne-druhy', instruction: PRISLOVKA, sentence: 'Sused sa k nám vždy správal veľmi ___.', base: 'ľudský', answer: 'ľudsky', wrong: ['ľudský', 'ľudskí', 'ľudsko'], why: 'Príslovky od prídavných mien na -ský sa končia na -sky, s krátkym y: ľudsky.' },
  { topic: 'slovne-druhy', instruction: PRISLOVKA, sentence: 'Voda v jazere bola ___ teplá.', base: 'príjemný', answer: 'príjemne', wrong: ['príjemný', 'príjemno', 'príjemnie'], why: 'Od prídavného mena príjemný je príslovka príjemne (aká teplá? – príjemne).' },

  // ── slovesá v tvare ──
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v podmieňovacom spôsobe', sentence: 'Keby mali čas, ___ k nám aj starí rodičia.', base: 'prísť', answer: 'prišli by', accepted: ['by prišli'], wrong: ['prišli bi', 'prídu', 'by prišly'], why: 'Podmieňovací spôsob tvoríme l-ovým tvarom a slovkom by: prišli by. Minulý tvar v množnom čísle má vždy -li.' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v rozkazovacom spôsobe', sentence: 'Deti, ___ si ruky pred jedlom!', base: 'umyť', answer: 'umyte', wrong: ['umyjte', 'umite', 'umyli'], why: 'Rozkazovací spôsob slovesa umyť: umy, umyme, umyte. Umyť je príbuzné s vybraným slovom myť.' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v budúcom čase', sentence: 'Zajtra ___ s otcom na ryby.', base: 'ísť – 1. osoba jednotného čísla', answer: 'pôjdem', wrong: ['budem ísť', 'idem', 'pojdem'], why: 'Budúci čas slovesa ísť je pôjdem – tvar „budem ísť“ nie je spisovný.' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v rozkazovacom spôsobe', sentence: 'Peter, ___ mi, prosím, ten zošit.', base: 'podať – 2. osoba jednotného čísla', answer: 'podaj', wrong: ['podej', 'podajte', 'podáš'], why: 'Rozkazovací spôsob slovesa podať v 2. osobe jednotného čísla: podaj.' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v minulom čase', sentence: 'Sestry sa včera dlho ___.', base: 'smiať sa', answer: 'smiali', wrong: ['smialy', 'smejú', 'smiálí'], why: 'Minulý čas v množnom čísle má vždy koncovku -li, aj v ženskom rode: sestry sa smiali.' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v prítomnom čase', sentence: 'Každé ráno ___ do školy autobusom.', base: 'chodiť – 1. osoba množného čísla', answer: 'chodíme', wrong: ['chodime', 'chodímy', 'choďíme'], why: 'Chodiť – my chodíme. Koncovka 1. osoby množného čísla je -me.' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v prítomnom čase', sentence: 'Deti sa na prázdniny veľmi ___.', base: 'tešiť sa – 3. osoba množného čísla', answer: 'tešia', wrong: ['teší', 'tešijú', 'tešiu'], why: 'Tešiť sa – oni sa tešia (3. osoba množného čísla).' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v podmieňovacom spôsobe', sentence: 'Keby som mal krídla, ___ až k oblakom.', base: 'letieť – 1. osoba jednotného čísla', answer: 'letel by som', accepted: ['by som letel'], wrong: ['letel bi som', 'letím', 'letel som'], why: 'Podmieňovací spôsob: l-ový tvar + by + som – letel by som.' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v rozkazovacom spôsobe', sentence: 'Deti, ___ si, prosím, na svoje miesta.', base: 'sadnúť – 2. osoba množného čísla', answer: 'sadnite', wrong: ['sadnete', 'sadnúte', 'sadni'], why: 'Rozkazovací spôsob slovesa sadnúť: sadni, sadnime, sadnite.' },
  { topic: 'slovesa', instruction: 'Doplň sloveso v zátvorke v minulom čase', sentence: 'Žiačky ___ na súťaži krásnu báseň.', base: 'recitovať', answer: 'recitovali', wrong: ['recitovaly', 'recitujú', 'recitovalí'], why: 'Minulý čas v množnom čísle má vždy koncovku -li, aj v ženskom rode: žiačky recitovali.' },
];

/**
 * Verb forms with their infinitive. `wrong`: a tempting wrong infinitive – usually the other
 * aspect (oslavuje → oslavovať, nie osláviť). Never shown as correct.
 */
export const NEURCITKY: { form: string; infinitive: string; wrong: string }[] = [
  { form: 'oslavuje', infinitive: 'oslavovať', wrong: 'osláviť' },
  { form: 'predstavuje', infinitive: 'predstavovať', wrong: 'predstaviť' },
  { form: 'kupuje', infinitive: 'kupovať', wrong: 'kúpiť' },
  { form: 'prináša', infinitive: 'prinášať', wrong: 'priniesť' },
  { form: 'otvára', infinitive: 'otvárať', wrong: 'otvoriť' },
  { form: 'berie', infinitive: 'brať', wrong: 'zobrať' },
  { form: 'píše', infinitive: 'písať', wrong: 'napísať' },
  { form: 'rozpráva', infinitive: 'rozprávať', wrong: 'rozpovedať' },
  { form: 'vysvetľuje', infinitive: 'vysvetľovať', wrong: 'vysvetliť' },
  { form: 'pomáha', infinitive: 'pomáhať', wrong: 'pomôcť' },
  { form: 'vyhral', infinitive: 'vyhrať', wrong: 'vyhrávať' },
  { form: 'prečítala', infinitive: 'prečítať', wrong: 'čítať' },
  { form: 'zjedli', infinitive: 'zjesť', wrong: 'jesť' },
  { form: 'stretli sa', infinitive: 'stretnúť sa', wrong: 'stretávať sa' },
  { form: 'stáva sa', infinitive: 'stávať sa', wrong: 'stať sa' },
  { form: 'zavrie', infinitive: 'zavrieť', wrong: 'zatvárať' },
];
