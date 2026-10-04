/**
 * Hand-written word lists and sentences for the SJL generators.
 *
 * Rule from docs/obsah-slovencina.md: the generator never invents language – it only composes
 * exercises from these lists. Every sentence, word form and explanation here is written by hand
 * and checked once by the reviewers (export: review/zoznamy-slov.md).
 */

/**
 * i/y sentences: the letter in [brackets] is the one the student fills in (i, í, y or ý).
 * `why` explains the spelling.
 */
export interface IySentence {
  text: string;
  why: string;
}

export const VYBRANE_SLOVA: IySentence[] = [
  // po b
  { text: 'Na lúke sa pásol veľký b[ý]k.', why: 'Býk je vybrané slovo po b.' },
  { text: 'Chcel by som b[y]ť lekárom.', why: 'Byť (existovať, jestvovať) je vybrané slovo po b.' },
  { text: 'Nesmieš b[i]ť mladšieho brata.', why: 'Biť (udierať) nie je vybrané slovo, píšeme i. Vybrané slovo je byť (existovať).' },
  { text: 'Náš nový b[y]t je na treťom poschodí.', why: 'Byt je príbuzné slovo s vybraným slovom byť (bývať).' },
  { text: 'Starý otec zbiera liečivé b[y]liny.', why: 'Bylina je vybrané slovo po b.' },
  { text: 'Peter je b[y]strý chlapec.', why: 'Bystrý je vybrané slovo po b.' },
  { text: 'V obývačke máme nový náb[y]tok.', why: 'Nábytok je vybrané slovo po b.' },
  { text: 'Na b[i]cykli jazdím do školy.', why: 'Bicykel je slovo cudzieho pôvodu a nie je vybrané slovo, píšeme i.' },
  // po m
  { text: 'Ráno som si umyl ruky m[y]dlom.', why: 'Mydlo je vybrané slovo po m.' },
  { text: 'Pod stolom sa mihla malá m[y]š.', why: 'Myš je vybrané slovo po m.' },
  { text: 'Často sa m[ý]lim v násobilke.', why: 'Mýliť sa je vybrané slovo po m.' },
  { text: 'M[y]sleli sme, že prídeš skôr.', why: 'Myslieť je vybrané slovo po m.' },
  { text: 'Mama dala na stôl m[i]su s polievkou.', why: 'Misa nie je vybrané slovo, píšeme i.' },
  { text: 'Komár patrí medzi otravný hm[y]z.', why: 'Hmyz je vybrané slovo po m.' },
  // po p
  { text: 'Rád sa p[ý]tam, keď niečomu nerozumiem.', why: 'Pýtať sa je vybrané slovo po p.' },
  { text: 'Kohút bol na svoje perie veľmi p[y]šný.', why: 'Pyšný je príbuzné slovo s vybraným slovom pýcha.' },
  { text: 'Kôň si poranil kop[y]to.', why: 'Kopyto je vybrané slovo po p.' },
  { text: 'Stará p[i]vnica bola plná zemiakov.', why: 'Pivnica nie je vybrané slovo, píšeme i.' },
  // po r
  { text: 'V potoku plávala malá r[y]ba.', why: 'Ryba je vybrané slovo po r.' },
  { text: 'Vlak išiel veľmi r[ý]chlo.', why: 'Rýchly (rýchlo) je vybrané slovo po r.' },
  { text: 'Naša kor[y]tnačka sa volá Ťapka.', why: 'Korytnačka je vybrané slovo po r.' },
  { text: 'R[y]tier bojoval s drakom.', why: 'Rytier je vybrané slovo po r.' },
  { text: 'Prečítaj prvý r[i]adok básne.', why: 'Riadok nie je vybrané slovo, píšeme i.' },
  { text: 'Krt r[y]je chodby pod zemou.', why: 'Ryť je vybrané slovo po r, preto aj ryje.' },
  // po s
  { text: 'Starý otec má dvoch s[y]nov.', why: 'Syn je vybrané slovo po s.' },
  { text: 'Na raňajky som jedol chlieb so s[y]rom.', why: 'Syr je vybrané slovo po s.' },
  { text: 'Po obede som bol celkom s[ý]ty.', why: 'Sýty je vybrané slovo po s.' },
  { text: 'Na kŕmidle sedela s[ý]korka.', why: 'Sýkorka je vybrané slovo po s.' },
  { text: 'Mal veľa s[i]ly a zdvihol ťažkú tašku.', why: 'Sila nie je vybrané slovo, píšeme i.' },
  { text: 'Had hrozivo s[y]kal.', why: 'Sykať je vybrané slovo po s.' },
  // po v
  { text: 'Na horách rastú v[y]soké smreky.', why: 'Vysoký je vybrané slovo po v.' },
  { text: 'V[ý]r húkal v lese celú noc.', why: 'Výr (sova) je vybrané slovo po v.' },
  { text: 'V rieke sa točil nebezpečný v[í]r.', why: 'Vír (krúživý pohyb vody) nie je vybrané slovo, píšeme í. Vybrané slovo výr je sova.' },
  { text: 'V[y]dra lovila ryby v rieke.', why: 'Vydra je vybrané slovo po v.' },
  { text: 'Mám zv[y]k čítať pred spaním.', why: 'Zvyk je vybrané slovo po v.' },
  { text: 'Cez okno fúkal studený v[i]etor.', why: 'Vietor nie je vybrané slovo, píšeme i.' },
  // po z
  { text: 'Pes mi oblizol ruku jaz[y]kom.', why: 'Jazyk je vybrané slovo po z.' },
  { text: 'Ako sa naz[ý]va tvoj pes?', why: 'Nazývať sa je vybrané slovo po z.' },
  { text: 'Z[i]ma bola tento rok mierna.', why: 'Zima nie je vybrané slovo, píšeme i.' },
  // po l
  { text: 'V zime chodíme na l[y]že.', why: 'Lyže je vybrané slovo po l.' },
  { text: 'Polievku jem l[y]žicou.', why: 'Lyžica sa píše s y, patrí k vybraným slovám po l.' },
  { text: 'V lete sme sa kúpali v pl[y]tkej vode.', why: 'Plytký je vybrané slovo po l.' },
  { text: 'Starý ml[y]n stojí pri potoku.', why: 'Mlyn je vybrané slovo po l.' },
  { text: 'Moja sestra má pl[y]šového medvedíka.', why: 'Plyšový je príbuzné slovo s vybraným slovom plyš.' },
  { text: 'L[i]sty na stromoch zožltli.', why: 'List nie je vybrané slovo, píšeme i.' },
  { text: 'Starý otec je úplne l[y]sý.', why: 'Lysý je vybrané slovo po l.' },
  { text: 'Za oknom sa bl[ý]skalo.', why: 'Blýskať sa je vybrané slovo po l.' },
];

export const KONCOVKY: IySentence[] = [
  { text: 'Chlapc[i] hrali na ihrisku futbal.', why: 'Chlapci – vzor chlap (životné podstatné meno mužského rodu). V nominatíve množného čísla má koncovku -i.' },
  { text: 'Učitel[i]a nás pochválili.', why: 'Učitelia – vzor chlap. V nominatíve množného čísla má koncovku -ia.' },
  { text: 'Hrdinov[i]a zachránili mesto.', why: 'Hrdinovia – vzor hrdina. V nominatíve množného čísla má koncovku -ovia.' },
  { text: 'Na kopci rástli vysoké dub[y].', why: 'Duby – vzor dub (neživotné podstatné meno mužského rodu). V nominatíve množného čísla má koncovku -y.' },
  { text: 'Stol[y] v našej triede sú nové.', why: 'Stoly – vzor dub. V nominatíve množného čísla má koncovku -y.' },
  { text: 'O novom počítač[i] som veľa čítal.', why: 'Počítač – vzor stroj. V lokáli jednotného čísla má koncovku -i.' },
  { text: 'Na polici stoja nové knih[y].', why: 'Knihy – vzor žena. V nominatíve množného čísla má koncovku -y.' },
  { text: 'Vrátil som sa zo škol[y] neskoro.', why: 'Škola – vzor žena. V genitíve jednotného čísla má koncovku -y.' },
  { text: 'Po ulic[i] jazdili autá.', why: 'Ulica – vzor ulica. V lokáli jednotného čísla má koncovku -i.' },
  { text: 'Pes zahrabal všetky kost[i] do zeme.', why: 'Kosti – vzor kosť. V akuzatíve množného čísla má koncovku -i.' },
  { text: 'Na vysvedčen[í] mal samé jednotky.', why: 'Vysvedčenie – vzor vysvedčenie. V lokáli jednotného čísla má koncovku -í.' },
  { text: 'Do kina sme išli s kamarátm[i].', why: 'V inštrumentáli množného čísla majú podstatné mená koncovku -mi alebo -ami, vždy s i.' },
  { text: 'Medzi stromam[i] sa mihla srnka.', why: 'Stromami – inštrumentál množného čísla má koncovku -ami, vždy s i.' },
  { text: 'Daroval som bratov[i] knihu.', why: 'Bratovi – vzor chlap. V datíve jednotného čísla má koncovku -ovi.' },
  { text: 'Dobr[í] priatelia si vždy pomáhajú.', why: 'Prídavné meno podľa vzoru pekný má pri životnom podstatnom mene mužského rodu v nominatíve množného čísla koncovku -í: dobrí priatelia.' },
  { text: 'Kúpili sme päť nov[ý]ch zošitov.', why: 'Prídavné meno podľa vzoru pekný má v genitíve množného čísla koncovku -ých: nových.' },
  { text: 'Mám nov[ý] bicykel.', why: 'Prídavné meno podľa vzoru pekný má v nominatíve jednotného čísla mužského rodu koncovku -ý.' },
  { text: 'Cudz[í] ľudia sa pýtali na cestu.', why: 'Prídavné meno podľa vzoru cudzí má koncovku -í.' },
  { text: 'Ráno nás zobudil vtáč[í] spev.', why: 'Vtáčí – vzor páví. Má dlhé -í aj po dlhej slabike (výnimka z rytmického krátenia).' },
  { text: 'T[í] chlapci sú moji spolužiaci.', why: 'Ukazovacie zámeno pri životnom podstatnom mene mužského rodu v nominatíve množného čísla: tí chlapci.' },
];

/** Spodobovanie and rytmické krátenie: a correct spelling, a typical wrong spelling and why. */
export interface SpellingPair {
  correct: string;
  wrong: string;
  why: string;
}

export const SPODOBOVANIE: SpellingPair[] = [
  { correct: 'chlieb', wrong: 'chliep', why: 'Na konci slova vyslovujeme p, ale píšeme b: chlieb, lebo chleba, chlebík.' },
  { correct: 'hrad', wrong: 'hrat', why: 'Píšeme hrad, lebo hrady, hradný.' },
  { correct: 'mráz', wrong: 'mrás', why: 'Píšeme mráz, lebo mrazy, mrazivý.' },
  { correct: 'ľad', wrong: 'ľat', why: 'Píšeme ľad, lebo ľady, ľadový.' },
  { correct: 'zub', wrong: 'zup', why: 'Píšeme zub, lebo zuby, zubný.' },
  { correct: 'krv', wrong: 'krf', why: 'Píšeme krv, lebo krvi, krvavý.' },
  { correct: 'vták', wrong: 'fták', why: 'Na začiatku vyslovujeme f, ale píšeme v: vták, lebo vtáci, vtáčik.' },
  { correct: 'včela', wrong: 'fčela', why: 'Na začiatku vyslovujeme f, ale píšeme v: včela, lebo včelár.' },
  { correct: 'všetko', wrong: 'fšetko', why: 'Vyslovujeme fšetko, ale píšeme všetko.' },
  { correct: 'ťažký', wrong: 'ťašký', why: 'Píšeme ťažký, lebo ťažoba, ťažiť.' },
  { correct: 'ľahký', wrong: 'ľachký', why: 'Píšeme ľahký, lebo ľahučký, ľahučko.' },
  { correct: 'odpísať', wrong: 'otpísať', why: 'Predpona je od-: od-písať.' },
  { correct: 'podpis', wrong: 'potpis', why: 'Predpona je pod-: pod-pis.' },
  { correct: 'obchod', wrong: 'opchod', why: 'Predpona je ob-: ob-chod.' },
  { correct: 'svadba', wrong: 'svatba', why: 'Píšeme svadba, lebo svadobný.' },
  { correct: 'kresba', wrong: 'krezba', why: 'Píšeme kresba, lebo kresliť.' },
  { correct: 'prosba', wrong: 'prozba', why: 'Píšeme prosba, lebo prosiť.' },
  { correct: 'krásny', wrong: 'krásný', why: 'Rytmické krátenie: po dlhej slabike krás- nasleduje krátka slabika: krásny.' },
  { correct: 'múdry', wrong: 'múdrý', why: 'Rytmické krátenie: po dlhej slabike múd- nasleduje krátka slabika: múdry.' },
  { correct: 'biely', wrong: 'bielý', why: 'Dvojhláska ie je dlhá, preto nasledujúca slabika je krátka: biely.' },
  { correct: 'mliečny', wrong: 'mliečný', why: 'Dvojhláska ie je dlhá, preto nasledujúca slabika je krátka: mliečny.' },
  { correct: 'krátky', wrong: 'krátký', why: 'Rytmické krátenie: po dlhej slabike krát- nasleduje krátka slabika: krátky.' },
  { correct: 'čítam', wrong: 'čítám', why: 'Rytmické krátenie: po dlhej slabike čí- nasleduje krátka slabika: čítam.' },
  { correct: 'chválim', wrong: 'chválím', why: 'Rytmické krátenie: po dlhej slabike chvá- nasleduje krátka slabika: chválim.' },
  { correct: 'riadim', wrong: 'riadím', why: 'Rytmické krátenie: po dvojhláske ia nasleduje krátka slabika: riadim.' },
  { correct: 'vtáčí', wrong: 'vtáči', why: 'Výnimka z rytmického krátenia: prídavné mená podľa vzoru páví majú dlhé -í aj po dlhej slabike: vtáčí.' },
  { correct: 'páví', wrong: 'pávi', why: 'Výnimka z rytmického krátenia: prídavné mená podľa vzoru páví majú dlhé -í aj po dlhej slabike.' },
];

/** Proper names, correctly written; `rule` explains the capital letters. */
export interface ProperName {
  name: string;
  rule: string;
}

const RULE_MESTO = 'V názvoch miest a obcí píšeme veľké písmeno v každom slove okrem predložiek.';
const RULE_POHORIE = 'Tatry a Karpaty sú vlastné mená, preto ich píšeme s veľkým písmenom; veľké písmeno má aj prvé slovo názvu.';
const RULE_VODA = 'V názvoch oceánov a morí píšeme veľké písmeno len v prvom slove, slovo oceán alebo more píšeme malým.';
const RULE_STAT = 'V názvoch štátov píšeme veľké písmeno v prvom slove a vo vlastných menách; slová republika, štáty, kráľovstvo píšeme malým.';
const RULE_INSTITUCIA = 'V názvoch inštitúcií a organizácií píšeme veľké písmeno len v prvom slove.';
const RULE_UDALOST = 'V názvoch historických udalostí píšeme veľké písmeno v prvom slove.';
const RULE_STAVBA = 'V názvoch hradov a zámkov píšeme veľké písmeno len v prvom slove; slovo hrad alebo zámok píšeme malým.';
const RULE_ULICA = 'V názvoch ulíc a námestí píšeme veľké písmeno v prvom slove.';
const RULE_SVIATOK = 'Názvy sviatkov píšeme s veľkým písmenom na začiatku.';
const RULE_UZEMIE = 'V názvoch národných parkov a chránených území píšeme veľké písmeno v prvom slove.';

export const VLASTNE_MENA: ProperName[] = [
  { name: 'Vysoké Tatry', rule: RULE_POHORIE },
  { name: 'Nízke Tatry', rule: RULE_POHORIE },
  { name: 'Malé Karpaty', rule: RULE_POHORIE },
  { name: 'Banská Bystrica', rule: RULE_MESTO },
  { name: 'Nové Mesto nad Váhom', rule: RULE_MESTO },
  { name: 'Spišská Nová Ves', rule: RULE_MESTO },
  { name: 'Dunajská Streda', rule: RULE_MESTO },
  { name: 'Tichý oceán', rule: RULE_VODA },
  { name: 'Severné more', rule: RULE_VODA },
  { name: 'Slovenská republika', rule: RULE_STAT },
  { name: 'Česká republika', rule: RULE_STAT },
  { name: 'Veľká Británia', rule: RULE_STAT },
  { name: 'Spojené štáty americké', rule: RULE_STAT },
  { name: 'Európska únia', rule: RULE_INSTITUCIA },
  { name: 'Slovenské národné divadlo', rule: RULE_INSTITUCIA },
  { name: 'Matica slovenská', rule: RULE_INSTITUCIA },
  { name: 'Slovenské národné povstanie', rule: RULE_UDALOST },
  { name: 'Spišský hrad', rule: RULE_STAVBA },
  { name: 'Bojnický zámok', rule: RULE_STAVBA },
  { name: 'Hlavné námestie', rule: RULE_ULICA },
  { name: 'Mlynská ulica', rule: RULE_ULICA },
  { name: 'Slovenský raj', rule: RULE_UZEMIE },
  { name: 'Vianoce', rule: RULE_SVIATOK },
  { name: 'Veľká noc', rule: RULE_SVIATOK },
  { name: 'Deň matiek', rule: RULE_SVIATOK },
];

/**
 * Synonyms and antonyms. Distractors are taken only from other words of the same word class.
 * `openAntonyms`: the antonyms are (nearly) the only possible answers, so the word can be an open task.
 */
export interface MeaningEntry {
  word: string;
  pos: 'adj' | 'noun' | 'verb' | 'adv';
  synonyms: string[];
  antonyms: string[];
  openAntonyms?: boolean;
}

export const VYZNAM_SLOV: MeaningEntry[] = [
  { word: 'veselý', pos: 'adj', synonyms: ['radostný'], antonyms: ['smutný'] },
  { word: 'rýchly', pos: 'adj', synonyms: ['svižný'], antonyms: ['pomalý'], openAntonyms: true },
  { word: 'múdry', pos: 'adj', synonyms: ['rozumný'], antonyms: ['hlúpy'] },
  { word: 'statočný', pos: 'adj', synonyms: ['odvážny'], antonyms: ['zbabelý'] },
  { word: 'pracovitý', pos: 'adj', synonyms: ['usilovný'], antonyms: ['lenivý'] },
  { word: 'pekný', pos: 'adj', synonyms: ['krásny'], antonyms: ['škaredý'] },
  { word: 'chudobný', pos: 'adj', synonyms: ['biedny'], antonyms: ['bohatý'] },
  { word: 'tichý', pos: 'adj', synonyms: [], antonyms: ['hlučný'] },
  { word: 'vysoký', pos: 'adj', synonyms: [], antonyms: ['nízky'], openAntonyms: true },
  { word: 'úzky', pos: 'adj', synonyms: [], antonyms: ['široký'], openAntonyms: true },
  { word: 'svetlý', pos: 'adj', synonyms: [], antonyms: ['tmavý'], openAntonyms: true },
  { word: 'teplý', pos: 'adj', synonyms: [], antonyms: ['studený'], openAntonyms: true },
  { word: 'zdravý', pos: 'adj', synonyms: [], antonyms: ['chorý'], openAntonyms: true },
  { word: 'ťažký', pos: 'adj', synonyms: [], antonyms: ['ľahký', 'jednoduchý'] },
  { word: 'začiatok', pos: 'noun', synonyms: ['úvod'], antonyms: ['koniec'], openAntonyms: true },
  { word: 'priateľ', pos: 'noun', synonyms: ['kamarát'], antonyms: ['nepriateľ'], openAntonyms: true },
  { word: 'pravda', pos: 'noun', synonyms: [], antonyms: ['lož', 'nepravda'], openAntonyms: true },
  { word: 'víťazstvo', pos: 'noun', synonyms: [], antonyms: ['prehra', 'porážka'], openAntonyms: true },
  { word: 'robota', pos: 'noun', synonyms: ['práca'], antonyms: [] },
  { word: 'hovoriť', pos: 'verb', synonyms: ['rozprávať'], antonyms: ['mlčať'] },
  { word: 'kúpiť', pos: 'verb', synonyms: [], antonyms: ['predať'], openAntonyms: true },
  { word: 'otvoriť', pos: 'verb', synonyms: [], antonyms: ['zatvoriť'], openAntonyms: true },
  { word: 'prísť', pos: 'verb', synonyms: [], antonyms: ['odísť'], openAntonyms: true },
  { word: 'smiať sa', pos: 'verb', synonyms: [], antonyms: ['plakať'], openAntonyms: true },
  { word: 'začať', pos: 'verb', synonyms: [], antonyms: ['skončiť', 'ukončiť'], openAntonyms: true },
  { word: 'hneď', pos: 'adv', synonyms: ['ihneď'], antonyms: [] },
  { word: 'rýchlo', pos: 'adv', synonyms: [], antonyms: ['pomaly'], openAntonyms: true },
  { word: 'obyčajne', pos: 'adv', synonyms: ['zvyčajne'], antonyms: [] },
  { word: 'často', pos: 'adv', synonyms: [], antonyms: ['zriedka', 'zriedkavo', 'málokedy'], openAntonyms: true },
];

/** Word formation. */
export const ZLOZENE_SLOVA: { word: string; parts: string }[] = [
  { word: 'vodopád', parts: 'voda + padať' },
  { word: 'zemepis', parts: 'zem + písať' },
  { word: 'pravopis', parts: 'pravý + písať' },
  { word: 'rýchlovlak', parts: 'rýchly + vlak' },
  { word: 'veľkomesto', parts: 'veľký + mesto' },
  { word: 'kolotoč', parts: 'kolo + točiť' },
  { word: 'vodovod', parts: 'voda + viesť' },
  { word: 'drevorubač', parts: 'drevo + rubať' },
  { word: 'zverolekár', parts: 'zver + lekár' },
  { word: 'samoobsluha', parts: 'sám + obsluha' },
  { word: 'čiernobiely', parts: 'čierny + biely' },
];

export const ODVODENE_SLOVA: { word: string; how: string }[] = [
  { word: 'učiteľ', how: 'zo slova učiť príponou -teľ' },
  { word: 'čitateľ', how: 'zo slova čítať príponou -teľ' },
  { word: 'domček', how: 'zo slova dom príponou -ček' },
  { word: 'stolík', how: 'zo slova stôl príponou -ík' },
  { word: 'lesník', how: 'zo slova les príponou -ník' },
  { word: 'rybár', how: 'zo slova ryba príponou -ár' },
  { word: 'kamarátka', how: 'zo slova kamarát príponou -ka' },
  { word: 'detstvo', how: 'zo slova dieťa príponou -stvo' },
  { word: 'nepravda', how: 'zo slova pravda predponou ne-' },
  { word: 'prepísať', how: 'zo slova písať predponou pre-' },
  { word: 'vybehnúť', how: 'zo slova behnúť predponou vy-' },
];

export const SKRATKY: { abbr: string; full: string }[] = [
  { abbr: 'SR', full: 'Slovenská republika' },
  { abbr: 'EÚ', full: 'Európska únia' },
  { abbr: 'ZŠ', full: 'základná škola' },
  { abbr: 'MHD', full: 'mestská hromadná doprava' },
  { abbr: 'napr.', full: 'napríklad' },
  { abbr: 'atď.', full: 'a tak ďalej' },
  { abbr: 'tzv.', full: 'takzvaný' },
  { abbr: 'a pod.', full: 'a podobne' },
  { abbr: 'km', full: 'kilometer' },
  { abbr: 'kg', full: 'kilogram' },
];

/**
 * Annotated sentences: every word with its word class. null = not asked (the word class depends
 * on interpretation, e.g. „už“, „naozaj“, the reflexive „sa“).
 * `podmet`: the subject word, or null when it is unexpressed (nevyjadrený); `prisudok`: the verb.
 * Sentences without `prisudok` are skipped for sentence parts (compound sentences, nominal predicates).
 */
export type WordClass = 'pm' | 'prid' | 'zam' | 'cisl' | 'slov' | 'prisl' | 'pred' | 'spoj' | 'cast' | 'cit';

export const WORD_CLASS_NAMES: Record<WordClass, string> = {
  pm: 'podstatné meno',
  prid: 'prídavné meno',
  zam: 'zámeno',
  cisl: 'číslovka',
  slov: 'sloveso',
  prisl: 'príslovka',
  pred: 'predložka',
  spoj: 'spojka',
  cast: 'častica',
  cit: 'citoslovce',
};

export interface AnnotatedSentence {
  /** The sentence as printed; `words` are its words in order (punctuation left out). */
  text: string;
  words: [string, WordClass | null][];
  podmet?: string | null;
  prisudok?: string;
  /** For an unexpressed subject: who it is ("my", "ty"). */
  podmetHint?: string;
}

export const VETY: AnnotatedSentence[] = [
  {
    text: 'Moja sestra včera upiekla tri čokoládové koláče.',
    words: [['Moja', 'zam'], ['sestra', 'pm'], ['včera', 'prisl'], ['upiekla', 'slov'], ['tri', 'cisl'], ['čokoládové', 'prid'], ['koláče', 'pm']],
    podmet: 'sestra',
    prisudok: 'upiekla',
  },
  {
    text: 'Pes rýchlo pribehol k bráne a radostne zaštekal.',
    words: [['Pes', 'pm'], ['rýchlo', 'prisl'], ['pribehol', 'slov'], ['k', 'pred'], ['bráne', 'pm'], ['a', 'spoj'], ['radostne', 'prisl'], ['zaštekal', 'slov']],
  },
  {
    text: 'Na stole ležali dve nové učebnice.',
    words: [['Na', 'pred'], ['stole', 'pm'], ['ležali', 'slov'], ['dve', 'cisl'], ['nové', 'prid'], ['učebnice', 'pm']],
    podmet: 'učebnice',
    prisudok: 'ležali',
  },
  {
    text: 'Babka nám večer rozprávala starú rozprávku.',
    words: [['Babka', 'pm'], ['nám', 'zam'], ['večer', null], ['rozprávala', 'slov'], ['starú', 'prid'], ['rozprávku', 'pm']],
    podmet: 'Babka',
    prisudok: 'rozprávala',
  },
  {
    text: 'Ach, ten film bol naozaj výborný!',
    words: [['Ach', 'cit'], ['ten', 'zam'], ['film', 'pm'], ['bol', 'slov'], ['naozaj', null], ['výborný', 'prid']],
  },
  {
    text: 'Brat sa učí, ale sestra si číta knihu.',
    words: [['Brat', 'pm'], ['sa', null], ['učí', 'slov'], ['ale', 'spoj'], ['sestra', 'pm'], ['si', null], ['číta', 'slov'], ['knihu', 'pm']],
  },
  {
    text: 'Po vyučovaní pôjdeme s kamarátmi do kina.',
    words: [['Po', 'pred'], ['vyučovaní', 'pm'], ['pôjdeme', 'slov'], ['s', 'pred'], ['kamarátmi', 'pm'], ['do', 'pred'], ['kina', 'pm']],
    podmet: null,
    podmetHint: 'my',
    prisudok: 'pôjdeme',
  },
  {
    text: 'Prvý sneh tento rok napadol už v novembri.',
    words: [['Prvý', 'cisl'], ['sneh', 'pm'], ['tento', 'zam'], ['rok', 'pm'], ['napadol', 'slov'], ['už', null], ['v', 'pred'], ['novembri', 'pm']],
    podmet: 'sneh',
    prisudok: 'napadol',
  },
  {
    text: 'Mama kúpila päť červených jabĺk.',
    words: [['Mama', 'pm'], ['kúpila', 'slov'], ['päť', 'cisl'], ['červených', 'prid'], ['jabĺk', 'pm']],
    podmet: 'Mama',
    prisudok: 'kúpila',
  },
  {
    text: 'Deti sa hrali vonku, lebo svietilo slnko.',
    words: [['Deti', 'pm'], ['sa', null], ['hrali', 'slov'], ['vonku', 'prisl'], ['lebo', 'spoj'], ['svietilo', 'slov'], ['slnko', 'pm']],
  },
  {
    text: 'Hej, počkaj na mňa!',
    words: [['Hej', 'cit'], ['počkaj', 'slov'], ['na', 'pred'], ['mňa', 'zam']],
    podmet: null,
    podmetHint: 'ty',
    prisudok: 'počkaj',
  },
  {
    text: 'Náš učiteľ vždy príde načas.',
    words: [['Náš', 'zam'], ['učiteľ', 'pm'], ['vždy', 'prisl'], ['príde', 'slov'], ['načas', 'prisl']],
    podmet: 'učiteľ',
    prisudok: 'príde',
  },
  {
    text: 'Tomášov bicykel stál pri plote.',
    words: [['Tomášov', 'prid'], ['bicykel', 'pm'], ['stál', 'slov'], ['pri', 'pred'], ['plote', 'pm']],
    podmet: 'bicykel',
    prisudok: 'stál',
  },
  {
    text: 'Lucia spievala krásne a všetci tlieskali.',
    words: [['Lucia', 'pm'], ['spievala', 'slov'], ['krásne', 'prisl'], ['a', 'spoj'], ['všetci', 'zam'], ['tlieskali', 'slov']],
  },
  {
    text: 'V zime často chodíme na lyžovačku do hôr.',
    words: [['V', 'pred'], ['zime', 'pm'], ['často', 'prisl'], ['chodíme', 'slov'], ['na', 'pred'], ['lyžovačku', 'pm'], ['do', 'pred'], ['hôr', 'pm']],
    podmet: null,
    podmetHint: 'my',
    prisudok: 'chodíme',
  },
  {
    text: 'Môj starší brat má dvanásť rokov.',
    words: [['Môj', 'zam'], ['starší', 'prid'], ['brat', 'pm'], ['má', 'slov'], ['dvanásť', 'cisl'], ['rokov', 'pm']],
    podmet: 'brat',
    prisudok: 'má',
  },
  {
    text: 'Haló, kto je tam?',
    words: [['Haló', 'cit'], ['kto', 'zam'], ['je', 'slov'], ['tam', 'prisl']],
  },
  {
    text: 'Kvety v záhrade krásne voňali.',
    words: [['Kvety', 'pm'], ['v', 'pred'], ['záhrade', 'pm'], ['krásne', 'prisl'], ['voňali', 'slov']],
    podmet: 'Kvety',
    prisudok: 'voňali',
  },
];
