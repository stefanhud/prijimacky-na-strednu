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
  { text: 'Náš nový b[y]t je na treťom poschodí.', why: 'Byt patrí medzi vybrané slová po b (príbuzné slová: bývať, obyvateľ).' },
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
  { text: 'V zime chodíme na l[y]že.', why: 'Lyže (lyža) patria medzi vybrané slová po l.' },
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
  { text: 'Na stene viseli staré obraz[y].', why: 'Obrazy – vzor dub (neživotné podstatné meno mužského rodu). V nominatíve množného čísla má koncovku -y.' },
  { text: 'Na koberc[i] spala mačka.', why: 'Koberec – vzor stroj. V lokáli jednotného čísla má koncovku -i: na koberci.' },
  { text: 'Pred školou čakali mam[y] s kočíkmi.', why: 'Mamy – vzor žena. V nominatíve množného čísla má koncovku -y.' },
  { text: 'V kuchyn[i] voňal čerstvý koláč.', why: 'Kuchyňa – vzor ulica. V lokáli jednotného čísla má koncovku -i: v kuchyni.' },
  { text: 'Na dlan[i] mal malý škrabanec.', why: 'Dlaň – vzor dlaň. V lokáli jednotného čísla má koncovku -i: na dlani.' },
  { text: 'V polievke plávali rybie kost[i].', why: 'Kosti – vzor kosť. V nominatíve množného čísla má koncovku -i.' },
  { text: 'Robotníc[i] opravovali cestu pred domom.', why: 'Robotníci – vzor chlap. V nominatíve množného čísla má koncovku -i.' },
  { text: 'Cez víkend sme grilovali so susedm[i].', why: 'Susedmi – v inštrumentáli množného čísla majú podstatné mená koncovku -mi alebo -ami, vždy s i.' },
  { text: 'Futbalist[i] vybehli na ihrisko.', why: 'Futbalisti – vzor hrdina. Podstatné mená na -ista majú v nominatíve množného čísla koncovku -i.' },
  { text: 'Prišiel s nov[ý]m kamarátom.', why: 'Prídavné meno podľa vzoru pekný má v inštrumentáli jednotného čísla koncovku -ým: s novým.' },
  { text: 'Z cudz[í]ch krajín priniesol veľa fotiek.', why: 'Prídavné meno podľa vzoru cudzí má v genitíve množného čísla koncovku -ích: z cudzích.' },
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
const RULE_POHORIE = 'V názvoch pohorí píšeme veľké písmeno na začiatku názvu aj vo vlastnom mene v ňom: Vysoké Tatry, Malé Karpaty.';
const RULE_VODA = 'V názvoch oceánov a morí píšeme veľké písmeno len v prvom slove, slovo oceán alebo more píšeme malým.';
const RULE_STAT = 'V názvoch štátov píšeme veľké písmeno v prvom slove a vo vlastných menách; všeobecné slová ako republika či štáty sú v týchto názvoch s malým písmenom.';
const RULE_INSTITUCIA = 'V názvoch inštitúcií a organizácií píšeme veľké písmeno spravidla len v prvom slove; vlastné mená vo vnútri názvu si veľké písmeno ponechávajú.';
const RULE_UDALOST = 'V názvoch povstaní a revolúcií píšeme veľké písmeno v prvom slove.';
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
  { word: 'čistý', pos: 'adj', synonyms: [], antonyms: ['špinavý'], openAntonyms: true },
  { word: 'mokrý', pos: 'adj', synonyms: [], antonyms: ['suchý'], openAntonyms: true },
  { word: 'plný', pos: 'adj', synonyms: [], antonyms: ['prázdny'], openAntonyms: true },
  { word: 'ostrý', pos: 'adj', synonyms: [], antonyms: ['tupý'], openAntonyms: true },
  { word: 'tvrdý', pos: 'adj', synonyms: [], antonyms: ['mäkký'], openAntonyms: true },
  { word: 'štedrý', pos: 'adj', synonyms: ['veľkorysý'], antonyms: ['lakomý', 'skúpy'] },
  { word: 'začiatok', pos: 'noun', synonyms: ['úvod'], antonyms: ['koniec'], openAntonyms: true },
  { word: 'priateľ', pos: 'noun', synonyms: ['kamarát'], antonyms: ['nepriateľ'], openAntonyms: true },
  { word: 'pravda', pos: 'noun', synonyms: [], antonyms: ['lož', 'nepravda'], openAntonyms: true },
  { word: 'víťazstvo', pos: 'noun', synonyms: [], antonyms: ['prehra', 'porážka'], openAntonyms: true },
  { word: 'robota', pos: 'noun', synonyms: ['práca'], antonyms: [] },
  { word: 'radosť', pos: 'noun', synonyms: ['potešenie'], antonyms: ['smútok', 'žiaľ'] },
  { word: 'odvaha', pos: 'noun', synonyms: ['statočnosť'], antonyms: ['strach', 'zbabelosť'] },
  { word: 'chyba', pos: 'noun', synonyms: ['omyl'], antonyms: [] },
  { word: 'deň', pos: 'noun', synonyms: [], antonyms: ['noc'], openAntonyms: true },
  { word: 'mier', pos: 'noun', synonyms: [], antonyms: ['vojna'], openAntonyms: true },
  { word: 'zisk', pos: 'noun', synonyms: [], antonyms: ['strata'], openAntonyms: true },
  { word: 'hovoriť', pos: 'verb', synonyms: ['rozprávať'], antonyms: ['mlčať'] },
  { word: 'kúpiť', pos: 'verb', synonyms: [], antonyms: ['predať'], openAntonyms: true },
  { word: 'otvoriť', pos: 'verb', synonyms: [], antonyms: ['zatvoriť'], openAntonyms: true },
  { word: 'prísť', pos: 'verb', synonyms: [], antonyms: ['odísť'], openAntonyms: true },
  { word: 'smiať sa', pos: 'verb', synonyms: [], antonyms: ['plakať'], openAntonyms: true },
  { word: 'začať', pos: 'verb', synonyms: [], antonyms: ['skončiť', 'ukončiť'], openAntonyms: true },
  { word: 'stratiť', pos: 'verb', synonyms: [], antonyms: ['nájsť'], openAntonyms: true },
  { word: 'zapnúť', pos: 'verb', synonyms: [], antonyms: ['vypnúť'], openAntonyms: true },
  { word: 'dovoliť', pos: 'verb', synonyms: ['povoliť'], antonyms: ['zakázať'], openAntonyms: true },
  { word: 'bežať', pos: 'verb', synonyms: ['utekať'], antonyms: [] },
  { word: 'hneď', pos: 'adv', synonyms: ['ihneď'], antonyms: [] },
  { word: 'rýchlo', pos: 'adv', synonyms: [], antonyms: ['pomaly'], openAntonyms: true },
  { word: 'obyčajne', pos: 'adv', synonyms: ['zvyčajne'], antonyms: [] },
  { word: 'často', pos: 'adv', synonyms: [], antonyms: ['zriedka', 'zriedkavo', 'málokedy'], openAntonyms: true },
  { word: 'vždy', pos: 'adv', synonyms: [], antonyms: ['nikdy'], openAntonyms: true },
  { word: 'hore', pos: 'adv', synonyms: [], antonyms: ['dole', 'dolu'], openAntonyms: true },
  { word: 'blízko', pos: 'adv', synonyms: [], antonyms: ['ďaleko'], openAntonyms: true },
  { word: 'vpredu', pos: 'adv', synonyms: [], antonyms: ['vzadu'], openAntonyms: true },
  { word: 'potichu', pos: 'adv', synonyms: ['ticho'], antonyms: ['nahlas'] },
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
  { word: 'zemeguľa', parts: 'zem + guľa' },
  { word: 'bledomodrý', parts: 'bledý + modrý' },
  { word: 'zlatovlasý', parts: 'zlatý + vlasy' },
  { word: 'ľadoborec', parts: 'ľad + boriť' },
  { word: 'kamenolom', parts: 'kameň + lámať' },
  { word: 'rybolov', parts: 'ryba + loviť' },
  { word: 'vodomer', parts: 'voda + merať' },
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
  { word: 'snehuliak', how: 'zo slova sneh príponou -uliak' },
  { word: 'horár', how: 'zo slova hora príponou -ár' },
  { word: 'záhradník', how: 'zo slova záhrada príponou -ník' },
  { word: 'mačiatko', how: 'zo slova mačka príponou -iatko' },
  { word: 'nešťastie', how: 'zo slova šťastie predponou ne-' },
  { word: 'odísť', how: 'zo slova ísť predponou od-' },
  { word: 'zjesť', how: 'zo slova jesť predponou z-' },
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
  { abbr: 'OSN', full: 'Organizácia Spojených národov' },
  { abbr: 'MŠ', full: 'materská škola' },
  { abbr: 'resp.', full: 'respektíve' },
  { abbr: 'hod.', full: 'hodina' },
  { abbr: 'cm', full: 'centimeter' },
  { abbr: 'ml', full: 'mililiter' },
  { abbr: 'č.', full: 'číslo' },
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
    words: [['Babka', 'pm'], ['nám', 'zam'], ['večer', 'prisl'], ['rozprávala', 'slov'], ['starú', 'prid'], ['rozprávku', 'pm']],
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

// ── interpunkcia ────────────────────────────────────────────────────────────

/** Why a comma is there. `label` is the answer option, `why` the explanation. */
export type CommaRule = 'veta' | 'vymenovanie' | 'ale' | 'oslovenie' | 'citoslovce' | 'priama-rec';

export const COMMA_RULES: Record<CommaRule, { label: string; why: string }> = {
  veta: {
    label: 'oddeľuje vety v súvetí',
    why: 'Vety v súvetí oddeľujeme čiarkou, napríklad pred že, keď, lebo, ak, až, ale, preto, kde, ktorý, aj keď spojka chýba. Vedľajšia veta vložená do hlavnej má čiarku z oboch strán.',
  },
  vymenovanie: {
    label: 'oddeľuje členy pri vymenúvaní',
    why: 'Pri vymenúvaní (viacnásobný vetný člen) oddeľujeme čiarkou členy, ktoré nespája spojka a, i, aj, ani.',
  },
  ale: {
    label: 'stojí pred odporovacou spojkou',
    why: 'Pred odporovacími spojkami ale, no, lenže píšeme čiarku vždy, aj keď spájajú len dve slová.',
  },
  oslovenie: {
    label: 'oddeľuje oslovenie',
    why: 'Oslovenie oddeľujeme od ostatných slov čiarkou. Ak stojí uprostred vety, píšeme čiarku pred ním aj za ním.',
  },
  citoslovce: {
    label: 'oddeľuje citoslovce',
    why: 'Citoslovce na začiatku vety oddeľujeme od ostatných slov čiarkou.',
  },
  'priama-rec': {
    label: 'ukončuje priamu reč pred uvádzacou vetou',
    why: 'Ak za oznamovacou priamou rečou nasleduje uvádzacia veta, priama reč sa končí čiarkou pred koncovými úvodzovkami.',
  },
};

/** Why a comma does NOT belong at a marked place. */
export type NoCommaRule = 'a-clen' | 'a-vety' | 'porovnanie' | 'podmet' | 'priama-rec-znak';

export const NO_COMMA_RULES: Record<NoCommaRule, string> = {
  'a-clen': 'Pred spojkou a medzi členmi viacnásobného vetného člena čiarku nepíšeme.',
  'a-vety': 'Pred spojkou a medzi vetami, ktoré sa k sebe len pridávajú, čiarku nepíšeme.',
  porovnanie: 'Pri jednoduchom porovnaní pred ako a než čiarku nepíšeme (vyšší ako ja, rýchlejší než autobus).',
  podmet: 'Podmet od prísudku čiarkou neoddeľujeme, ani keď je dlhý.',
  'priama-rec-znak': 'Ak sa priama reč končí otáznikom alebo výkričníkom, čiarku za ňu nepíšeme.',
};

/**
 * Sentences written correctly. Every comma in `text` is obligatory; `commas` gives the rule for
 * each comma, in order. `^` marks a place where students often put a comma that does not belong
 * there; `traps` gives the rule for each `^`, in order. The `^` is never shown.
 * The generator only leaves out a listed comma or puts one at a `^`.
 */
export interface CommaSentence {
  text: string;
  commas: CommaRule[];
  traps?: NoCommaRule[];
}

export const CIARKY: CommaSentence[] = [
  // súvetia
  { text: 'Keď prídeš domov, zavolaj mi.', commas: ['veta'] },
  { text: 'Myslím, že zajtra bude pršať.', commas: ['veta'] },
  { text: 'Neviem, kde som nechal kľúče.', commas: ['veta'] },
  { text: 'Kniha, ktorú mi požičala Jana, bola napínavá.', commas: ['veta', 'veta'] },
  { text: 'Do školy som prišiel neskoro, lebo mi ušiel autobus.', commas: ['veta'] },
  { text: 'Chcel som ísť von, ale celý deň pršalo.', commas: ['veta'] },
  { text: 'Ak bude pekne, pôjdeme k jazeru.', commas: ['veta'] },
  { text: 'Človek, ktorý veľa číta, má bohatú slovnú zásobu.', commas: ['veta', 'veta'] },
  { text: 'Zavolaj mi, až budeš na stanici.', commas: ['veta'] },
  { text: 'Vonku bola zima, preto sme ostali doma.', commas: ['veta'] },
  { text: 'Teším sa, že prídeš.', commas: ['veta'] },
  { text: 'Dievča, ktoré sedí pri okne, je moja sesternica.', commas: ['veta', 'veta'] },
  { text: 'Nevedel, kam ide^ a čo bude robiť.', commas: ['veta'], traps: ['a-vety'] },
  { text: 'Zuzka kreslila^ a brat sa učil na písomku.', commas: [], traps: ['a-vety'] },
  { text: 'Mama nakúpila zeleninu^ a otec uvaril obed.', commas: [], traps: ['a-vety'] },
  // vymenúvanie, viacnásobný vetný člen
  { text: 'Na výlet si zober chlieb, syr^ a jablko.', commas: ['vymenovanie'], traps: ['a-clen'] },
  { text: 'V záhrade rastú jablone, hrušky, slivky^ a čerešne.', commas: ['vymenovanie', 'vymenovanie'], traps: ['a-clen'] },
  { text: 'Lucia, Tamara^ a Ema išli spolu na tréning.', commas: ['vymenovanie'], traps: ['a-clen'] },
  { text: 'Ráno som vstal, umyl sa^ a išiel do školy.', commas: ['vymenovanie'], traps: ['a-clen'] },
  { text: 'Starý otec^ a stará mama bývajú na dedine.', commas: [], traps: ['a-clen'] },
  { text: 'Babka upiekla koláč^ a priniesla ho susedom.', commas: [], traps: ['a-clen'] },
  { text: 'Kúpil som si nový zošit^ a pero.', commas: [], traps: ['a-clen'] },
  { text: 'Náš pes je malý, ale veľmi odvážny.', commas: ['ale'] },
  { text: 'Úloha bola krátka, ale ťažká.', commas: ['ale'] },
  // oslovenie, citoslovce
  { text: 'Peter, podaj mi soľ.', commas: ['oslovenie'] },
  { text: 'Mami, kde sú moje tenisky?', commas: ['oslovenie'] },
  { text: 'Poďte sem, deti.', commas: ['oslovenie'] },
  { text: 'Ďakujem ti, Zuzka, za pomoc s úlohou.', commas: ['oslovenie', 'oslovenie'] },
  { text: 'Au, to bolí!', commas: ['citoslovce'] },
  { text: 'Hurá, zajtra začínajú prázdniny!', commas: ['citoslovce'] },
  { text: 'Ach, aký krásny výhľad!', commas: ['citoslovce'] },
  { text: 'Hej, počkaj na mňa!', commas: ['citoslovce'] },
  // priama reč
  { text: '„Hneď som späť,“ povedala mama.', commas: ['priama-rec'] },
  { text: '„Zajtra pôjdeme do zoo,“ sľúbil otec.', commas: ['priama-rec'] },
  { text: '„Kde je môj zošit?“^ pýtal sa Marek.', commas: [], traps: ['priama-rec-znak'] },
  { text: '„Poďme sa hrať!“^ zavolal Jakub na kamarátov.', commas: [], traps: ['priama-rec-znak'] },
  // kde čiarka nepatrí
  { text: 'Môj brat je vyšší^ ako ja.', commas: [], traps: ['porovnanie'] },
  { text: 'Vlak bol rýchlejší^ než autobus.', commas: [], traps: ['porovnanie'] },
  { text: 'Najlepší žiak z našej triedy^ vyhral súťaž.', commas: [], traps: ['podmet'] },
  { text: 'Všetky deti z druhého poschodia^ išli na výlet.', commas: [], traps: ['podmet'] },
];

// ── frazeologizmy a príslovia ───────────────────────────────────────────────

/**
 * `text`: the phrase with the word for the gap task in [brackets].
 * `meaning`: frazeologizmus – an infinitive phrase without a full stop; príslovie – a sentence.
 * `literal`: a wrong, word-for-word reading (the typical mistake), used as a wrong option.
 * `group`: phrases with a similar meaning are never wrong options for each other.
 * `accepted`: other common wordings of the bracketed part, also accepted in the gap task.
 */
export interface Phrase {
  text: string;
  kind: 'frazeologizmus' | 'príslovie';
  meaning: string;
  literal?: string;
  group?: string;
  accepted?: string[];
}

export const FRAZEOLOGIZMY: Phrase[] = [
  { text: 'mať maslo na [hlave]', kind: 'frazeologizmus', meaning: 'mať niečo na svedomí', literal: 'mať zašpinené vlasy' },
  { text: 'robiť z komára [somára]', kind: 'frazeologizmus', meaning: 'zveličovať maličkosť' },
  { text: 'hádzať hrach na [stenu]', kind: 'frazeologizmus', meaning: 'zbytočne niekoho napomínať, lebo aj tak nepočúva', group: 'zbytocne' },
  { text: 'nosiť drevo do [lesa]', kind: 'frazeologizmus', meaning: 'dávať niečo tam, kde je toho dosť', group: 'zbytocne' },
  { text: 'chodiť ako mačka okolo horúcej [kaše]', kind: 'frazeologizmus', meaning: 'vyhýbať sa tomu podstatnému, nehovoriť priamo' },
  { text: 'mať dlhé [prsty]', kind: 'frazeologizmus', meaning: 'kradnúť', literal: 'mať veľké ruky' },
  { text: 'kúpiť mačku vo [vreci]', kind: 'frazeologizmus', meaning: 'kúpiť niečo bez toho, aby si to vopred poriadne pozrel' },
  { text: 'mať hlavu v [oblakoch]', kind: 'frazeologizmus', meaning: 'byť zasnený a nevnímať, čo sa deje okolo', group: 'snivat' },
  { text: 'stavať vzdušné [zámky]', kind: 'frazeologizmus', meaning: 'snívať o niečom, čo sa nedá splniť', group: 'snivat' },
  { text: 'ťahať za kratší [koniec]', kind: 'frazeologizmus', meaning: 'byť v nevýhode, prehrať' },
  { text: 'dostať sa z blata do [kaluže]', kind: 'frazeologizmus', meaning: 'dostať sa z jednej zlej situácie do ďalšej' },
  { text: 'sedieť na dvoch [stoličkách]', kind: 'frazeologizmus', meaning: 'nevedieť sa rozhodnúť a chcieť mať výhody z oboch strán' },
  { text: 'mať srdce na [dlani]', kind: 'frazeologizmus', meaning: 'byť dobrosrdečný a štedrý' },
  { text: 'lámať si [hlavu]', kind: 'frazeologizmus', meaning: 'usilovne premýšľať nad niečím ťažkým', literal: 'zraniť sa pri páde' },
  { text: 'vziať nohy na [plecia]', kind: 'frazeologizmus', meaning: 'rýchlo utiecť', group: 'utiect' },
  { text: 'mať zajačie [úmysly]', kind: 'frazeologizmus', meaning: 'chcieť zo strachu ujsť', group: 'utiect' },
  { text: 'ísť ako po [masle]', kind: 'frazeologizmus', meaning: 'dariť sa hladko, bez problémov', group: 'darit' },
  { text: 'byť na [koni]', kind: 'frazeologizmus', meaning: 'mať úspech, byť vo výhode', group: 'darit', literal: 'vedieť jazdiť na koni' },
  { text: 'mať zlaté [ruky]', kind: 'frazeologizmus', meaning: 'byť veľmi zručný', literal: 'nosiť zlaté prstene', group: 'vediet' },
  { text: 'hrať druhé [husle]', kind: 'frazeologizmus', meaning: 'mať menej dôležitú úlohu ako niekto iný', literal: 'hrať v orchestri' },
  { text: 'byť ako ryba vo [vode]', kind: 'frazeologizmus', meaning: 'cítiť sa niekde výborne a isto', literal: 'vedieť dobre plávať' },
  { text: 'strkať nos do cudzích [vecí]', kind: 'frazeologizmus', meaning: 'starať sa do toho, čo sa ho netýka' },
  { text: 'hľadať ihlu v kope [sena]', kind: 'frazeologizmus', meaning: 'hľadať niečo, čo sa takmer nedá nájsť' },
  { text: 'žiť ako pes s [mačkou]', kind: 'frazeologizmus', meaning: 'stále sa hádať' },
  { text: 'dať niekomu [košom]', kind: 'frazeologizmus', meaning: 'odmietnuť niekoho' },
  { text: 'prísť ako na [zavolanie]', kind: 'frazeologizmus', meaning: 'prísť práve vo chvíli, keď je to potrebné' },
  { text: 'trafiť klinec po [hlavičke]', kind: 'frazeologizmus', meaning: 'presne vystihnúť podstatu veci' },
  { text: 'sľubovať hory-[doly]', kind: 'frazeologizmus', meaning: 'sľubovať veľa vecí, ktoré sa nedajú splniť' },
  { text: 'zabiť dve muchy jednou [ranou]', kind: 'frazeologizmus', meaning: 'vybaviť dve veci naraz' },
  { text: 'mať niečo v [malíčku]', kind: 'frazeologizmus', meaning: 'vedieť niečo výborne', group: 'vediet' },
  { text: 'Kto druhému jamu kope, sám do nej [padne].', kind: 'príslovie', meaning: 'Kto chce ublížiť inému, často ublíži sám sebe.' },
  { text: 'Bez práce nie sú [koláče].', kind: 'príslovie', meaning: 'Bez námahy nedosiahneš nič dobré.', group: 'praca' },
  { text: 'Komu sa nelení, tomu sa [zelení].', kind: 'príslovie', meaning: 'Kto je usilovný, tomu sa darí.', group: 'praca' },
  { text: 'Aká práca, taká [pláca].', kind: 'príslovie', meaning: 'Za dobrú prácu je dobrá odmena, za zlú zlá.', group: 'praca' },
  { text: 'Lepší vrabec v hrsti ako holub na [streche].', kind: 'príslovie', meaning: 'Radšej mať istú menšiu vec ako čakať na neistú väčšiu.' },
  { text: 'Čo môžeš urobiť dnes, neodkladaj na [zajtra].', kind: 'príslovie', meaning: 'Povinnosti treba urobiť hneď a neodkladať ich.', group: 'odkladat' },
  { text: 'Trpezlivosť ruže [prináša].', kind: 'príslovie', meaning: 'Kto vie trpezlivo čakať, dočká sa dobrého výsledku.' },
  { text: 'Vrana k vrane [sadá].', kind: 'príslovie', meaning: 'Ľudia sa radi priatelia s takými, ako sú oni sami.', group: 'podobnost' },
  { text: 'Jablko nepadá ďaleko od [stromu].', kind: 'príslovie', meaning: 'Deti sa často podobajú na svojich rodičov.', group: 'podobnost' },
  { text: 'Darovanému koňovi na zuby [nepozeraj].', kind: 'príslovie', meaning: 'Darček neposudzuj a nekritizuj.', accepted: ['nehľaď'] },
  { text: 'Kto neskoro chodí, sám sebe [škodí].', kind: 'príslovie', meaning: 'Kto mešká, o niečo príde.', group: 'odkladat' },
  { text: 'Opakovanie je matka [múdrosti].', kind: 'príslovie', meaning: 'Čo si viackrát zopakuješ, to sa naozaj naučíš.' },
  { text: 'Kde sa dvaja bijú, tretí [víťazí].', kind: 'príslovie', meaning: 'Zo sporu dvoch má často úžitok niekto tretí.', accepted: ['sa smeje'] },
  { text: 'Sýty hladnému [neverí].', kind: 'príslovie', meaning: 'Kto nemá starosti, nechápe toho, kto ich má.' },
  { text: 'Kto sa smeje naposledy, ten sa smeje [najlepšie].', kind: 'príslovie', meaning: 'Rozhoduje až konečný výsledok, nie to, ako sa veci začali.' },
];

// ── vrstvy slovnej zásoby ───────────────────────────────────────────────────

export type WordLayer = 'neutralne' | 'citove' | 'cudzie' | 'odborne' | 'narecove' | 'slangove';

/**
 * label: answer option; adj: "Ktoré z týchto slov je {adj}?"; short: "Nahraď {short} slovo";
 * replaceWith: "… slovo „X“ {replaceWith}."; equivalent: "{equivalent} s rovnakým významom: …"; why: explanation.
 */
export const LAYERS: Record<
  WordLayer,
  { label: string; adj: string; short: string; replaceWith?: string; equivalent?: string; why: string }
> = {
  neutralne: {
    label: 'spisovné neutrálne slovo',
    adj: 'spisovné a citovo neutrálne',
    short: 'neutrálne',
    why: 'Spisovné neutrálne slová patria do spisovného jazyka a nevyjadrujú city ani postoj hovoriaceho.',
  },
  citove: {
    label: 'citovo zafarbené slovo',
    adj: 'citovo zafarbené',
    short: 'citovo zafarbené',
    replaceWith: 'citovo neutrálnym slovom',
    equivalent: 'Neutrálne slovo',
    why: 'Citovo zafarbené slová vyjadrujú vzťah hovoriaceho – zdrobneniny (psíček, slniečko) alebo zveličené a hanlivé slová (psisko, chlapisko).',
  },
  cudzie: {
    label: 'cudzie slovo',
    adj: 'cudzie (prevzaté z iného jazyka)',
    short: 'cudzie',
    replaceWith: 'domácim slovom s rovnakým významom',
    equivalent: 'Domáce slovo',
    why: 'Cudzie slová sme prevzali z iných jazykov. Často ich vieme nahradiť domácim slovom.',
  },
  odborne: {
    label: 'odborné slovo (termín)',
    adj: 'odborné slovo (termín)',
    short: 'odborné',
    why: 'Odborné slová (termíny) presne pomenúvajú pojmy z istého odboru, napríklad z matematiky alebo z gramatiky.',
  },
  narecove: {
    label: 'nárečové slovo',
    adj: 'nárečové',
    short: 'nárečové',
    replaceWith: 'spisovným slovom',
    equivalent: 'Spisovné slovo',
    why: 'Nárečové slová sa používajú len v istom kraji, nepatria do spisovného jazyka.',
  },
  slangove: {
    label: 'slangové slovo',
    adj: 'slangové',
    short: 'slangové',
    replaceWith: 'spisovným slovom',
    equivalent: 'Spisovné slovo',
    why: 'Slangové slová používa istá skupina ľudí, napríklad mládež. Sú nespisovné.',
  },
};

/**
 * „Do ktorej skupiny patrí slovo …?“ – wrong groups for a word of each layer: only groups that can
 * never also be right. A cudzie or odborné word is also spisovné and neutral, and a slangové or
 * nárečové word may come from another language (fotr, krumple), so „cudzie“ is never offered there.
 */
export const LAYER_CONFUSIONS: Record<WordLayer, WordLayer[]> = {
  neutralne: ['citove', 'narecove', 'slangove'],
  citove: ['neutralne', 'cudzie', 'odborne', 'narecove'],
  cudzie: ['citove', 'narecove', 'slangove'],
  odborne: ['citove', 'narecove', 'slangove'],
  narecove: ['neutralne', 'citove', 'odborne'],
  slangove: ['neutralne', 'citove', 'odborne', 'narecove'],
};

/**
 * „Ktoré z týchto slov je …?“ – the layers whose words are wrong options. The same as above,
 * except for cudzie: slangové and nárečové words are left out, because many of them were borrowed
 * from another language too (fotr, lóve, krumple, grule) and could be argued to be cudzie.
 */
export const LAYER_WORD_CONFUSIONS: Record<WordLayer, WordLayer[]> = {
  ...LAYER_CONFUSIONS,
  cudzie: ['neutralne', 'citove', 'odborne'],
};

/** `neutral`: spisovné neutrálne words with the same meaning (the first one is shown). */
export interface LayerWord {
  word: string;
  layer: WordLayer;
  neutral?: string[];
}

export const SLOVNA_ZASOBA: LayerWord[] = [
  { word: 'dom', layer: 'neutralne' },
  { word: 'stôl', layer: 'neutralne' },
  { word: 'chlapec', layer: 'neutralne' },
  { word: 'hlava', layer: 'neutralne' },
  { word: 'strom', layer: 'neutralne' },
  { word: 'škola', layer: 'neutralne' },
  { word: 'kniha', layer: 'neutralne' },
  { word: 'okno', layer: 'neutralne' },
  { word: 'jesť', layer: 'neutralne' },
  { word: 'rozprávať', layer: 'neutralne' },
  { word: 'rýchly', layer: 'neutralne' },
  { word: 'zelený', layer: 'neutralne' },
  { word: 'psíček', layer: 'citove', neutral: ['pes'] },
  { word: 'mamička', layer: 'citove', neutral: ['mama', 'matka'] },
  { word: 'domček', layer: 'citove', neutral: ['dom'] },
  { word: 'slniečko', layer: 'citove', neutral: ['slnko'] },
  { word: 'vtáčik', layer: 'citove', neutral: ['vták'] },
  { word: 'nožička', layer: 'citove', neutral: ['noha'] },
  { word: 'očká', layer: 'citove', neutral: ['oči'] },
  { word: 'psisko', layer: 'citove', neutral: ['pes'] },
  { word: 'chlapisko', layer: 'citove', neutral: ['muž', 'chlap'] },
  { word: 'unikátny', layer: 'cudzie', neutral: ['jedinečný'] },
  { word: 'perfektný', layer: 'cudzie', neutral: ['dokonalý', 'výborný', 'vynikajúci'] },
  { word: 'konflikt', layer: 'cudzie', neutral: ['spor', 'roztržka'] },
  { word: 'akceptovať', layer: 'cudzie', neutral: ['prijať', 'uznať'] },
  { word: 'kompletný', layer: 'cudzie', neutral: ['úplný', 'celý'] },
  { word: 'pozitívny', layer: 'cudzie', neutral: ['kladný'] },
  { word: 'negatívny', layer: 'cudzie', neutral: ['záporný'] },
  { word: 'definitívny', layer: 'cudzie', neutral: ['konečný'] },
  { word: 'eliminovať', layer: 'cudzie', neutral: ['odstrániť', 'vylúčiť'] },
  { word: 'kooperovať', layer: 'cudzie', neutral: ['spolupracovať'] },
  { word: 'aktuálny', layer: 'cudzie', neutral: ['súčasný', 'terajší'] },
  { word: 'sumarizovať', layer: 'cudzie', neutral: ['zhrnúť'] },
  { word: 'menovateľ', layer: 'odborne' },
  { word: 'odmocnina', layer: 'odborne' },
  { word: 'uhlopriečka', layer: 'odborne' },
  { word: 'rovnobežník', layer: 'odborne' },
  { word: 'prísudok', layer: 'odborne' },
  { word: 'spoluhláska', layer: 'odborne' },
  { word: 'grule', layer: 'narecove', neutral: ['zemiaky'] },
  { word: 'krumple', layer: 'narecove', neutral: ['zemiaky'] },
  { word: 'bandurky', layer: 'narecove', neutral: ['zemiaky'] },
  { word: 'ňaňo', layer: 'narecove', neutral: ['otec'] },
  { word: 'dzivka', layer: 'narecove', neutral: ['dievča'] },
  { word: 'kámoš', layer: 'slangove', neutral: ['kamarát'] },
  { word: 'lóve', layer: 'slangove', neutral: ['peniaze'] },
  { word: 'fotr', layer: 'slangove', neutral: ['otec'] },
];

// ── slovesá ─────────────────────────────────────────────────────────────────

export type Mood = 'ozn' | 'rozk' | 'podm';
export type Tense = 'pritomny' | 'minuly' | 'buduci';

/**
 * A verb form in a sentence. `form` is written exactly as in the sentence (with the auxiliary
 * som/sme/by/budem). `tense` only for the oznamovací spôsob. `infinitive`: the neurčitok
 * (with „sa“ for reflexive verbs: smiať sa, učiť sa). `alsoInfinitive`: other accepted answers –
 * for a negated form both the form with ne- and the dictionary form count (nezabudnúť, zabudnúť).
 * Every verb in the sentence has the same spôsob (the "which sentence" task relies on it).
 */
export interface VerbForm {
  sentence: string;
  form: string;
  person: 1 | 2 | 3;
  number: 'j' | 'm';
  mood: Mood;
  tense?: Tense;
  infinitive: string;
  alsoInfinitive?: string[];
}

export const SLOVESA: VerbForm[] = [
  { sentence: 'Každý večer čítam knihu.', form: 'čítam', person: 1, number: 'j', mood: 'ozn', tense: 'pritomny', infinitive: 'čítať' },
  { sentence: 'Sestra pekne spieva.', form: 'spieva', person: 3, number: 'j', mood: 'ozn', tense: 'pritomny', infinitive: 'spievať' },
  { sentence: 'Na ihrisku hráme futbal.', form: 'hráme', person: 1, number: 'm', mood: 'ozn', tense: 'pritomny', infinitive: 'hrať' },
  { sentence: 'Prečo sa smejete?', form: 'smejete', person: 2, number: 'm', mood: 'ozn', tense: 'pritomny', infinitive: 'smiať sa' },
  { sentence: 'Vtáky na jeseň odlietajú na juh.', form: 'odlietajú', person: 3, number: 'm', mood: 'ozn', tense: 'pritomny', infinitive: 'odlietať' },
  { sentence: 'Ty vždy všetko vieš.', form: 'vieš', person: 2, number: 'j', mood: 'ozn', tense: 'pritomny', infinitive: 'vedieť' },
  { sentence: 'Mačka pije mlieko.', form: 'pije', person: 3, number: 'j', mood: 'ozn', tense: 'pritomny', infinitive: 'piť' },
  { sentence: 'Ty pečieš najlepšie koláče.', form: 'pečieš', person: 2, number: 'j', mood: 'ozn', tense: 'pritomny', infinitive: 'piecť' },
  { sentence: 'Včera sme boli v kine.', form: 'sme boli', person: 1, number: 'm', mood: 'ozn', tense: 'minuly', infinitive: 'byť' },
  { sentence: 'Tomáš napísal list starej mame.', form: 'napísal', person: 3, number: 'j', mood: 'ozn', tense: 'minuly', infinitive: 'napísať' },
  { sentence: 'Kde si bol celý deň?', form: 'si bol', person: 2, number: 'j', mood: 'ozn', tense: 'minuly', infinitive: 'byť' },
  { sentence: 'Deti postavili snehuliaka.', form: 'postavili', person: 3, number: 'm', mood: 'ozn', tense: 'minuly', infinitive: 'postaviť' },
  { sentence: 'Rozbil som pohár.', form: 'Rozbil som', person: 1, number: 'j', mood: 'ozn', tense: 'minuly', infinitive: 'rozbiť' },
  { sentence: 'Videli ste ten film?', form: 'Videli ste', person: 2, number: 'm', mood: 'ozn', tense: 'minuly', infinitive: 'vidieť' },
  { sentence: 'Vlani som bola v Tatrách.', form: 'som bola', person: 1, number: 'j', mood: 'ozn', tense: 'minuly', infinitive: 'byť' },
  { sentence: 'Zajtra budeme písať diktát.', form: 'budeme písať', person: 1, number: 'm', mood: 'ozn', tense: 'buduci', infinitive: 'písať' },
  { sentence: 'Cez prázdniny budem bývať u babky.', form: 'budem bývať', person: 1, number: 'j', mood: 'ozn', tense: 'buduci', infinitive: 'bývať' },
  { sentence: 'Budúci týždeň pôjdete na výlet.', form: 'pôjdete', person: 2, number: 'm', mood: 'ozn', tense: 'buduci', infinitive: 'ísť' },
  { sentence: 'Lekár bude ordinovať až poobede.', form: 'bude ordinovať', person: 3, number: 'j', mood: 'ozn', tense: 'buduci', infinitive: 'ordinovať' },
  { sentence: 'V máji budú kvitnúť gaštany.', form: 'budú kvitnúť', person: 3, number: 'm', mood: 'ozn', tense: 'buduci', infinitive: 'kvitnúť' },
  { sentence: 'Budeš sa učiť aj cez víkend?', form: 'Budeš sa učiť', person: 2, number: 'j', mood: 'ozn', tense: 'buduci', infinitive: 'učiť sa' },
  { sentence: 'Zatvor dvere.', form: 'Zatvor', person: 2, number: 'j', mood: 'rozk', infinitive: 'zatvoriť' },
  { sentence: 'Napíšme babke pohľadnicu.', form: 'Napíšme', person: 1, number: 'm', mood: 'rozk', infinitive: 'napísať' },
  { sentence: 'Deti, umyte si ruky.', form: 'umyte', person: 2, number: 'm', mood: 'rozk', infinitive: 'umyť' },
  { sentence: 'Nezabudni si dáždnik.', form: 'Nezabudni', person: 2, number: 'j', mood: 'rozk', infinitive: 'nezabudnúť', alsoInfinitive: ['zabudnúť'] },
  { sentence: 'Čítajte pozorne zadanie.', form: 'Čítajte', person: 2, number: 'm', mood: 'rozk', infinitive: 'čítať' },
  { sentence: 'Počkajme na Petra pri bráne.', form: 'Počkajme', person: 1, number: 'm', mood: 'rozk', infinitive: 'počkať' },
  { sentence: 'Keby som mal čas, išiel by som s vami.', form: 'išiel by som', person: 1, number: 'j', mood: 'podm', infinitive: 'ísť' },
  { sentence: 'Kúpili by sme si psa, keby sme mali záhradu.', form: 'Kúpili by sme', person: 1, number: 'm', mood: 'podm', infinitive: 'kúpiť' },
  { sentence: 'Pomohol by si mi s úlohou?', form: 'Pomohol by si', person: 2, number: 'j', mood: 'podm', infinitive: 'pomôcť' },
  { sentence: 'Tvoja sestra by vyhrala aj tento rok.', form: 'by vyhrala', person: 3, number: 'j', mood: 'podm', infinitive: 'vyhrať' },
  { sentence: 'Urobili by ste to inak?', form: 'Urobili by ste', person: 2, number: 'm', mood: 'podm', infinitive: 'urobiť' },
  { sentence: 'Susedia by predali dom.', form: 'by predali', person: 3, number: 'm', mood: 'podm', infinitive: 'predať' },
];

// ── zámená a číslovky ───────────────────────────────────────────────────────

export type PronounKind = 'osobne' | 'privlastnovacie' | 'ukazovacie' | 'opytovacie' | 'neurcite' | 'vymedzovacie';
export type NumeralKind = 'zakladna' | 'radova' | 'nasobna' | 'druhova' | 'neurcita';

/** A word in a sentence (it occurs there exactly once) and its kind. */
export interface MarkedWord<K extends string> {
  sentence: string;
  word: string;
  kind: K;
}

export const PRONOUN_KINDS: Record<PronounKind, { label: string; why: string }> = {
  osobne: { label: 'osobné zámeno', why: 'Osobné zámená zastupujú osoby, zvieratá a veci (ja, ty, on, ona, my, vy, oni).' },
  privlastnovacie: { label: 'privlastňovacie zámeno', why: 'Privlastňovacie zámená vyjadrujú, komu niečo patrí (môj, tvoj, jeho, náš, váš, ich, svoj).' },
  ukazovacie: { label: 'ukazovacie zámeno', why: 'Ukazovacie zámená ukazujú na osobu, vec alebo vlastnosť (ten, tá, to, tento, tamten, taký).' },
  opytovacie: { label: 'opytovacie zámeno', why: 'Opytovacími zámenami sa pýtame (kto, čo, aký, ktorý, čí).' },
  neurcite: { label: 'neurčité zámeno', why: 'Neurčité zámená označujú osobu alebo vec, ktorú bližšie nepoznáme (niekto, niečo, nejaký, niektorý, hocikto).' },
  vymedzovacie: { label: 'vymedzovacie zámeno', why: 'Vymedzovacie zámená vymedzujú, koho alebo čoho sa niečo týka (každý, všetok, sám).' },
};

/** Wrong options per kind. Osobné and privlastňovacie are never offered against each other (some textbooks count privlastňovacie zámená among osobné). */
export const PRONOUN_CONFUSIONS: Record<PronounKind, PronounKind[]> = {
  osobne: ['ukazovacie', 'opytovacie', 'neurcite', 'vymedzovacie'],
  privlastnovacie: ['ukazovacie', 'opytovacie', 'neurcite', 'vymedzovacie'],
  ukazovacie: ['osobne', 'privlastnovacie', 'opytovacie', 'neurcite', 'vymedzovacie'],
  opytovacie: ['osobne', 'privlastnovacie', 'ukazovacie', 'neurcite', 'vymedzovacie'],
  neurcite: ['osobne', 'privlastnovacie', 'ukazovacie', 'opytovacie', 'vymedzovacie'],
  vymedzovacie: ['osobne', 'privlastnovacie', 'ukazovacie', 'opytovacie', 'neurcite'],
};

export const ZAMENA: MarkedWord<PronounKind>[] = [
  { sentence: 'Ona chodí do tanečného krúžku.', word: 'Ona', kind: 'osobne' },
  { sentence: 'Zajtra ti zavolám.', word: 'ti', kind: 'osobne' },
  { sentence: 'My sme vyhrali turnaj.', word: 'My', kind: 'osobne' },
  { sentence: 'Babka nám upiekla koláč.', word: 'nám', kind: 'osobne' },
  { sentence: 'Videl som ho na ihrisku.', word: 'ho', kind: 'osobne' },
  { sentence: 'Môj brat hrá na gitare.', word: 'Môj', kind: 'privlastnovacie' },
  { sentence: 'Tvoja taška zostala v triede.', word: 'Tvoja', kind: 'privlastnovacie' },
  { sentence: 'Náš pes rád pláva.', word: 'Náš', kind: 'privlastnovacie' },
  { sentence: 'Zober si svoj zošit.', word: 'svoj', kind: 'privlastnovacie' },
  { sentence: 'Ich dom stojí pri rieke.', word: 'Ich', kind: 'privlastnovacie' },
  { sentence: 'Ten film som už videl.', word: 'Ten', kind: 'ukazovacie' },
  { sentence: 'Taký dlhý deň som ešte nezažil.', word: 'Taký', kind: 'ukazovacie' },
  { sentence: 'Tamto auto patrí susedovi.', word: 'Tamto', kind: 'ukazovacie' },
  { sentence: 'Tieto jablká sú kyslé.', word: 'Tieto', kind: 'ukazovacie' },
  { sentence: 'Kto zjedol posledný koláč?', word: 'Kto', kind: 'opytovacie' },
  { sentence: 'Čo si dnes robil?', word: 'Čo', kind: 'opytovacie' },
  { sentence: 'Aké ovocie máš najradšej?', word: 'Aké', kind: 'opytovacie' },
  { sentence: 'Ktorý autobus ide na stanicu?', word: 'Ktorý', kind: 'opytovacie' },
  { sentence: 'Čí je ten bicykel?', word: 'Čí', kind: 'opytovacie' },
  { sentence: 'Niekto klope na dvere.', word: 'Niekto', kind: 'neurcite' },
  { sentence: 'Niečo mi spadlo pod stôl.', word: 'Niečo', kind: 'neurcite' },
  { sentence: 'Nejaký pán sa pýtal na cestu.', word: 'Nejaký', kind: 'neurcite' },
  { sentence: 'Hocikto to môže skúsiť.', word: 'Hocikto', kind: 'neurcite' },
  { sentence: 'Niektoré úlohy boli ťažké.', word: 'Niektoré', kind: 'neurcite' },
  { sentence: 'Každý žiak dostal diplom.', word: 'Každý', kind: 'vymedzovacie' },
  { sentence: 'Všetci sa tešili na výlet.', word: 'Všetci', kind: 'vymedzovacie' },
  { sentence: 'Úlohu vyriešil sám.', word: 'sám', kind: 'vymedzovacie' },
  { sentence: 'Všetky okná boli otvorené.', word: 'Všetky', kind: 'vymedzovacie' },
];

export const NUMERAL_KINDS: Record<NumeralKind, { label: string; short: string; why: string }> = {
  zakladna: { label: 'základná číslovka', short: 'základná', why: 'Základné číslovky vyjadrujú počet (koľko? – dva, šesť, dvadsať).' },
  radova: { label: 'radová číslovka', short: 'radová', why: 'Radové číslovky vyjadrujú poradie (koľký? – prvý, tretí, desiaty).' },
  nasobna: { label: 'násobná číslovka', short: 'násobná', why: 'Násobné číslovky vyjadrujú, koľkokrát sa niečo opakuje alebo zväčšuje (koľkokrát? koľkonásobný? – trikrát, dvojnásobný).' },
  druhova: { label: 'druhová číslovka', short: 'druhová', why: 'Druhové číslovky vyjadrujú počet druhov (koľkoraký? – dvojaký, trojaký).' },
  neurcita: { label: 'neurčitá číslovka', short: 'neurčitá', why: 'Neurčité číslovky vyjadrujú počet, ktorý presne neurčujú (veľa, málo, niekoľko, mnoho).' },
};

/** Neurčité číslovky (veľa, málo) are also základné, so základná is never a wrong option for them. */
export const NUMERAL_CONFUSIONS: Record<NumeralKind, NumeralKind[]> = {
  zakladna: ['radova', 'nasobna', 'druhova', 'neurcita'],
  radova: ['zakladna', 'nasobna', 'druhova', 'neurcita'],
  nasobna: ['zakladna', 'radova', 'druhova', 'neurcita'],
  druhova: ['zakladna', 'radova', 'nasobna', 'neurcita'],
  neurcita: ['radova', 'nasobna', 'druhova'],
};

export const CISLOVKY: MarkedWord<NumeralKind>[] = [
  { sentence: 'V triede je dvadsať žiakov.', word: 'dvadsať', kind: 'zakladna' },
  { sentence: 'Kúpil som tri rožky.', word: 'tri', kind: 'zakladna' },
  { sentence: 'Na strome sedeli dva vtáky.', word: 'dva', kind: 'zakladna' },
  { sentence: 'Dnes máme šesť vyučovacích hodín.', word: 'šesť', kind: 'zakladna' },
  { sentence: 'Bývame na treťom poschodí.', word: 'treťom', kind: 'radova' },
  { sentence: 'Prvý deň prázdnin sme spali dlho.', word: 'Prvý', kind: 'radova' },
  { sentence: 'Je to jej desiate víťazstvo.', word: 'desiate', kind: 'radova' },
  { sentence: 'Náš tím skončil na druhom mieste.', word: 'druhom', kind: 'radova' },
  { sentence: 'Už som ti to povedal trikrát.', word: 'trikrát', kind: 'nasobna' },
  { sentence: 'Za lístok zaplatil dvojnásobnú cenu.', word: 'dvojnásobnú', kind: 'nasobna' },
  { sentence: 'Tento týždeň som bol dvakrát plávať.', word: 'dvakrát', kind: 'nasobna' },
  { sentence: 'Je to trojnásobný víťaz pretekov.', word: 'trojnásobný', kind: 'nasobna' },
  { sentence: 'Babka upiekla dvojaké koláče: makové a orechové.', word: 'dvojaké', kind: 'druhova' },
  { sentence: 'Úlohu môžeš vyriešiť dvojakým spôsobom.', word: 'dvojakým', kind: 'druhova' },
  { sentence: 'V záhrade rastú trojaké ríbezle: červené, biele a čierne.', word: 'trojaké', kind: 'druhova' },
  { sentence: 'Na trhu predávali päťoraký med.', word: 'päťoraký', kind: 'druhova' },
  { sentence: 'Na koncert prišlo veľa ľudí.', word: 'veľa', kind: 'neurcita' },
  { sentence: 'Mám len málo času.', word: 'málo', kind: 'neurcita' },
  { sentence: 'Niekoľko detí sa hralo na pieskovisku.', word: 'Niekoľko', kind: 'neurcita' },
  { sentence: 'Na lúke rástlo mnoho kvetov.', word: 'mnoho', kind: 'neurcita' },
];

// ── druhy viet ──────────────────────────────────────────────────────────────

export type SentenceIntent = 'oznamovacia' | 'opytovacia' | 'rozkazovacia' | 'zelacia' | 'zvolacia';

export const INTENTS: Record<SentenceIntent, { label: string; why: string }> = {
  oznamovacia: { label: 'oznamovacia', why: 'Oznamovacia veta niečo oznamuje, končí sa bodkou.' },
  opytovacia: { label: 'opytovacia', why: 'Opytovacou vetou sa pýtame, končí sa otáznikom.' },
  rozkazovacia: { label: 'rozkazovacia', why: 'Rozkazovacia veta vyjadruje rozkaz, výzvu alebo prosbu; končí sa bodkou alebo výkričníkom.' },
  zelacia: { label: 'želacia', why: 'Želacia veta vyjadruje želanie, často so slovami kiežby, nech, bodaj.' },
  zvolacia: { label: 'zvolacia', why: 'Zvolacia veta vyjadruje silný cit (obdiv, prekvapenie, radosť), končí sa výkričníkom.' },
};

/**
 * A simple sentence has `intent` (and `note` when it looks like a compound one, e.g. a multiple
 * predicate). A compound sentence has its `clauses`; a two-clause one also `link`.
 */
export interface SentenceType {
  text: string;
  intent?: SentenceIntent;
  note?: string;
  clauses?: string[];
  link?: 'priraďovacie' | 'podraďovacie';
}

export const DRUHY_VIET: SentenceType[] = [
  { text: 'Na lúke sa pásli kravy.', intent: 'oznamovacia' },
  { text: 'Moja sestra chodí do hudobnej školy.', intent: 'oznamovacia' },
  { text: 'Cez prázdniny pôjdeme k moru.', intent: 'oznamovacia' },
  { text: 'Prší.', intent: 'oznamovacia', note: 'Je to jednočlenná veta – nemá podmet ani prísudok, len jeden vetný základ. Stále je to jedna jednoduchá veta.' },
  { text: 'Kedy sa vrátiš domov?', intent: 'opytovacia' },
  { text: 'Prečo si mi nezavolal?', intent: 'opytovacia' },
  { text: 'Prídeš zajtra na tréning?', intent: 'opytovacia' },
  { text: 'Kto ti to povedal?', intent: 'opytovacia' },
  { text: 'Podaj mi soľ.', intent: 'rozkazovacia' },
  { text: 'Dávaj pozor na cestu!', intent: 'rozkazovacia' },
  { text: 'Nehovor tak nahlas.', intent: 'rozkazovacia' },
  { text: 'Kiežby už boli Vianoce!', intent: 'zelacia' },
  { text: 'Nech sa vám darí!', intent: 'zelacia' },
  { text: 'Bodaj by sme vyhrali!', intent: 'zelacia' },
  { text: 'Aký krásny západ slnka!', intent: 'zvolacia' },
  { text: 'To je ale prekvapenie!', intent: 'zvolacia' },
  { text: 'Aké nádherné šaty!', intent: 'zvolacia' },
  {
    text: 'Pes zaštekal a rozbehol sa k bráne.',
    intent: 'oznamovacia',
    note: 'Má jeden podmet (pes) a viacnásobný prísudok (zaštekal a rozbehol sa), preto je to jednoduchá veta.',
  },
  {
    text: 'Dedko sedel na lavičke a čítal noviny.',
    intent: 'oznamovacia',
    note: 'Má jeden podmet (dedko) a viacnásobný prísudok (sedel a čítal), preto je to jednoduchá veta.',
  },
  {
    text: 'V košíku boli jablká, hrušky a slivky.',
    intent: 'oznamovacia',
    note: 'Má viacnásobný podmet (jablká, hrušky a slivky) a jeden prísudok (boli), preto je to jednoduchá veta.',
  },
  {
    text: 'Mama a otec pracujú v nemocnici.',
    intent: 'oznamovacia',
    note: 'Má viacnásobný podmet (mama a otec) a jeden prísudok (pracujú), preto je to jednoduchá veta.',
  },
  { text: 'Otec umýval riad a mama vysávala.', clauses: ['Otec umýval riad', 'a mama vysávala'], link: 'priraďovacie' },
  { text: 'Peter hrá na gitare a jeho sestra spieva v zbore.', clauses: ['Peter hrá na gitare', 'a jeho sestra spieva v zbore'], link: 'priraďovacie' },
  { text: 'Svietilo slnko a vtáky spievali.', clauses: ['Svietilo slnko', 'a vtáky spievali'], link: 'priraďovacie' },
  { text: 'Mama varila obed, otec čítal noviny.', clauses: ['Mama varila obed', 'otec čítal noviny'], link: 'priraďovacie' },
  { text: 'Chcel som ísť von, ale pršalo.', clauses: ['Chcel som ísť von', 'ale pršalo'], link: 'priraďovacie' },
  { text: 'Vonku bola zima, preto sme ostali doma.', clauses: ['Vonku bola zima', 'preto sme ostali doma'], link: 'priraďovacie' },
  { text: 'Myslím, že zajtra bude pršať.', clauses: ['Myslím', 'že zajtra bude pršať'], link: 'podraďovacie' },
  { text: 'Neprišiel do školy, lebo bol chorý.', clauses: ['Neprišiel do školy', 'lebo bol chorý'], link: 'podraďovacie' },
  { text: 'Kniha, ktorú mi požičala Jana, bola napínavá.', clauses: ['Kniha bola napínavá', 'ktorú mi požičala Jana'], link: 'podraďovacie' },
  { text: 'Pôjdem von, keď dopíšem úlohu.', clauses: ['Pôjdem von', 'keď dopíšem úlohu'], link: 'podraďovacie' },
  { text: 'Neviem, kde som nechal kľúče.', clauses: ['Neviem', 'kde som nechal kľúče'], link: 'podraďovacie' },
  { text: 'Keď sme prišli na stanicu, vlak už odchádzal a museli sme bežať.', clauses: ['Keď sme prišli na stanicu', 'vlak už odchádzal', 'a museli sme bežať'] },
  { text: 'Mama povedala, že ak bude pršať, výlet zrušíme.', clauses: ['Mama povedala', 'že výlet zrušíme', 'ak bude pršať'] },
  { text: 'Brat čítal, sestra kreslila a ja som písal úlohu.', clauses: ['Brat čítal', 'sestra kreslila', 'a ja som písal úlohu'] },
  { text: 'Viem, kto to urobil, ale nikomu to nepoviem.', clauses: ['Viem', 'kto to urobil', 'ale nikomu to nepoviem'] },
];

// ── podstatné mená: rod, číslo, pád, vzor ───────────────────────────────────

export type Gender = 'm-ziv' | 'm-neziv' | 'z' | 's';
export type Case = 'N' | 'G' | 'D' | 'A' | 'L' | 'I';
export type NounPattern =
  | 'chlap' | 'hrdina' | 'dub' | 'stroj'
  | 'žena' | 'ulica' | 'dlaň' | 'kosť'
  | 'mesto' | 'srdce' | 'vysvedčenie' | 'dievča';

export const GENDERS: Record<Gender, string> = {
  'm-ziv': 'mužský rod, životné',
  'm-neziv': 'mužský rod, neživotné',
  z: 'ženský rod',
  s: 'stredný rod',
};

/** `ordinal`: the number as a word, for the accepted answer „druhý pád“. */
export const CASES: Record<Case, { name: string; number: number; ordinal: string; question: string }> = {
  N: { name: 'nominatív', number: 1, ordinal: 'prvý', question: 'kto? čo?' },
  G: { name: 'genitív', number: 2, ordinal: 'druhý', question: '(bez) koho? čoho?' },
  D: { name: 'datív', number: 3, ordinal: 'tretí', question: '(ku) komu? čomu?' },
  A: { name: 'akuzatív', number: 4, ordinal: 'štvrtý', question: '(vidím) koho? čo?' },
  L: { name: 'lokál', number: 5, ordinal: 'piaty', question: '(o) kom? (o) čom?' },
  I: { name: 'inštrumentál', number: 6, ordinal: 'šiesty', question: '(s) kým? (s) čím?' },
};

/** The patterns of each gender (wrong options come from the same gender first). */
export const PATTERNS_BY_GENDER: Record<'m' | 'z' | 's', NounPattern[]> = {
  m: ['chlap', 'hrdina', 'dub', 'stroj'],
  z: ['žena', 'ulica', 'dlaň', 'kosť'],
  s: ['mesto', 'srdce', 'vysvedčenie', 'dievča'],
};

/**
 * A noun in a sentence (it occurs there exactly once). `lemma`: nominatív jednotného čísla;
 * `ask`: the case question asked from the sentence, written out by hand.
 */
export interface NounInSentence {
  sentence: string;
  word: string;
  lemma: string;
  gender: Gender;
  number: 'j' | 'm';
  case: Case;
  pattern: NounPattern;
  ask: string;
}

export const PODSTATNE_MENA: NounInSentence[] = [
  { sentence: 'Na stole leží nová kniha.', word: 'kniha', lemma: 'kniha', gender: 'z', number: 'j', case: 'N', pattern: 'žena', ask: 'Kto? Čo leží na stole? – kniha' },
  { sentence: 'V parku som videl veľkého psa.', word: 'psa', lemma: 'pes', gender: 'm-ziv', number: 'j', case: 'A', pattern: 'chlap', ask: 'Koho? Čo som videl? – psa' },
  { sentence: 'Bez kamaráta by som to nezvládol.', word: 'kamaráta', lemma: 'kamarát', gender: 'm-ziv', number: 'j', case: 'G', pattern: 'chlap', ask: 'Bez koho? Bez čoho? – bez kamaráta' },
  { sentence: 'Daroval som sestre knihu.', word: 'sestre', lemma: 'sestra', gender: 'z', number: 'j', case: 'D', pattern: 'žena', ask: 'Komu? Čomu som daroval knihu? – sestre' },
  { sentence: 'Celý večer sme sa rozprávali o výlete.', word: 'výlete', lemma: 'výlet', gender: 'm-neziv', number: 'j', case: 'L', pattern: 'dub', ask: 'O kom? O čom sme sa rozprávali? – o výlete' },
  { sentence: 'Do školy chodím s bratom.', word: 'bratom', lemma: 'brat', gender: 'm-ziv', number: 'j', case: 'I', pattern: 'chlap', ask: 'S kým? S čím chodím? – s bratom' },
  { sentence: 'Pri ceste rastú vysoké stromy.', word: 'stromy', lemma: 'strom', gender: 'm-neziv', number: 'm', case: 'N', pattern: 'dub', ask: 'Kto? Čo rastie pri ceste? – stromy' },
  { sentence: 'Učiteľka pochválila všetkých žiakov.', word: 'žiakov', lemma: 'žiak', gender: 'm-ziv', number: 'm', case: 'A', pattern: 'chlap', ask: 'Koho? Čo pochválila? – žiakov' },
  { sentence: 'Deti sa hrali na ulici.', word: 'ulici', lemma: 'ulica', gender: 'z', number: 'j', case: 'L', pattern: 'ulica', ask: 'Na kom? Na čom sa hrali? – na ulici' },
  { sentence: 'Otec opravil starý stroj.', word: 'stroj', lemma: 'stroj', gender: 'm-neziv', number: 'j', case: 'A', pattern: 'stroj', ask: 'Koho? Čo opravil? – stroj' },
  { sentence: 'V meste otvorili nové kino.', word: 'meste', lemma: 'mesto', gender: 's', number: 'j', case: 'L', pattern: 'mesto', ask: 'V kom? V čom otvorili kino? – v meste' },
  { sentence: 'Brat mal radosť z vysvedčenia.', word: 'vysvedčenia', lemma: 'vysvedčenie', gender: 's', number: 'j', case: 'G', pattern: 'vysvedčenie', ask: 'Z koho? Z čoho mal radosť? – z vysvedčenia' },
  { sentence: 'Dievča sedelo na lavičke.', word: 'Dievča', lemma: 'dievča', gender: 's', number: 'j', case: 'N', pattern: 'dievča', ask: 'Kto? Čo sedelo na lavičke? – dievča' },
  { sentence: 'V zime nosím teplé rukavice.', word: 'rukavice', lemma: 'rukavica', gender: 'z', number: 'm', case: 'A', pattern: 'ulica', ask: 'Koho? Čo nosím? – rukavice' },
  { sentence: 'Hrdina zachránil celé mesto.', word: 'Hrdina', lemma: 'hrdina', gender: 'm-ziv', number: 'j', case: 'N', pattern: 'hrdina', ask: 'Kto? Čo zachránil mesto? – hrdina' },
  { sentence: 'Rozprávka bola o statočnom rytierovi.', word: 'rytierovi', lemma: 'rytier', gender: 'm-ziv', number: 'j', case: 'L', pattern: 'chlap', ask: 'O kom? O čom bola rozprávka? – o rytierovi' },
  { sentence: 'Babka priniesla košík jahôd.', word: 'jahôd', lemma: 'jahoda', gender: 'z', number: 'm', case: 'G', pattern: 'žena', ask: 'Košík koho? Čoho? – jahôd' },
  { sentence: 'Pes zahrabal kosť do zeme.', word: 'kosť', lemma: 'kosť', gender: 'z', number: 'j', case: 'A', pattern: 'kosť', ask: 'Koho? Čo zahrabal? – kosť' },
  { sentence: 'Na dlani mal malú ranu.', word: 'dlani', lemma: 'dlaň', gender: 'z', number: 'j', case: 'L', pattern: 'dlaň', ask: 'Na kom? Na čom mal ranu? – na dlani' },
  { sentence: 'Súťaž vyhral tím s najlepším hráčom.', word: 'hráčom', lemma: 'hráč', gender: 'm-ziv', number: 'j', case: 'I', pattern: 'chlap', ask: 'S kým? S čím? – s hráčom' },
  { sentence: 'Za domom máme malú záhradu.', word: 'domom', lemma: 'dom', gender: 'm-neziv', number: 'j', case: 'I', pattern: 'dub', ask: 'Za kým? Za čím máme záhradu? – za domom' },
  { sentence: 'Na poli pracovali traktory.', word: 'poli', lemma: 'pole', gender: 's', number: 'j', case: 'L', pattern: 'srdce', ask: 'Na kom? Na čom pracovali traktory? – na poli' },
  { sentence: 'Na brehu jazera sedeli rybári.', word: 'jazera', lemma: 'jazero', gender: 's', number: 'j', case: 'G', pattern: 'mesto', ask: 'Breh koho? Čoho? – jazera' },
  { sentence: 'Po daždi sa na oblohe objavila dúha.', word: 'daždi', lemma: 'dážď', gender: 'm-neziv', number: 'j', case: 'L', pattern: 'stroj', ask: 'Po kom? Po čom sa objavila dúha? – po daždi' },
  { sentence: 'Hrdinovia z rozprávky nakoniec zvíťazili.', word: 'Hrdinovia', lemma: 'hrdina', gender: 'm-ziv', number: 'm', case: 'N', pattern: 'hrdina', ask: 'Kto? Čo zvíťazilo? – hrdinovia' },
  { sentence: 'Učiteľ rozdal žiakom testy.', word: 'žiakom', lemma: 'žiak', gender: 'm-ziv', number: 'm', case: 'D', pattern: 'chlap', ask: 'Komu? Čomu rozdal testy? – žiakom' },
  { sentence: 'Na námestí stojí stará socha.', word: 'námestí', lemma: 'námestie', gender: 's', number: 'j', case: 'L', pattern: 'vysvedčenie', ask: 'Na kom? Na čom stojí socha? – na námestí' },
  { sentence: 'Z okna bolo vidieť hory.', word: 'okna', lemma: 'okno', gender: 's', number: 'j', case: 'G', pattern: 'mesto', ask: 'Z koho? Z čoho bolo vidieť hory? – z okna' },
  { sentence: 'Mama má dobré srdce.', word: 'srdce', lemma: 'srdce', gender: 's', number: 'j', case: 'A', pattern: 'srdce', ask: 'Koho? Čo má mama? – srdce' },
  // Zdrobneniny na -iatko, -atko sa skloňujú podľa vzoru mesto (mačiatka, mačiatku), nie dievča.
  { sentence: 'Mačiatko sa hralo s klbkom vlny.', word: 'Mačiatko', lemma: 'mačiatko', gender: 's', number: 'j', case: 'N', pattern: 'mesto', ask: 'Kto? Čo sa hralo? – mačiatko' },
  { sentence: 'Kura sa schovalo pod krídlo sliepky.', word: 'Kura', lemma: 'kura', gender: 's', number: 'j', case: 'N', pattern: 'dievča', ask: 'Kto? Čo sa schovalo? – kura' },
  { sentence: 'Pomohol som babke s taškami.', word: 'taškami', lemma: 'taška', gender: 'z', number: 'm', case: 'I', pattern: 'žena', ask: 'S kým? S čím som pomohol? – s taškami' },
  { sentence: 'Do vázy dala mama ruže.', word: 'ruže', lemma: 'ruža', gender: 'z', number: 'm', case: 'A', pattern: 'ulica', ask: 'Koho? Čo dala mama do vázy? – ruže' },
  { sentence: 'Chlapci kopali na ihrisku loptu.', word: 'Chlapci', lemma: 'chlapec', gender: 'm-ziv', number: 'm', case: 'N', pattern: 'chlap', ask: 'Kto? Čo kopalo loptu? – chlapci' },
  { sentence: 'Kľúč od garáže sa stratil.', word: 'garáže', lemma: 'garáž', gender: 'z', number: 'j', case: 'G', pattern: 'dlaň', ask: 'Kľúč od koho? Od čoho? – od garáže' },
  { sentence: 'Na vysokých stromoch hniezdia vtáky.', word: 'stromoch', lemma: 'strom', gender: 'm-neziv', number: 'm', case: 'L', pattern: 'dub', ask: 'Na kom? Na čom hniezdia vtáky? – na stromoch' },
];

// ── prídavné mená: druh, vzor, stupeň ───────────────────────────────────────

export type AdjKind = 'akostne' | 'vztahove' | 'privlastnovacie';
export type AdjPattern = 'pekný' | 'cudzí' | 'páví' | 'otcov' | 'matkin';

export const ADJ_KINDS: Record<AdjKind, { label: string; why: string }> = {
  akostne: { label: 'akostné', why: 'Akostné prídavné mená vyjadrujú vlastnosť (aký?) a dajú sa stupňovať: vysoký – vyšší – najvyšší.' },
  vztahove: { label: 'vzťahové', why: 'Vzťahové prídavné mená vyjadrujú vzťah k niečomu – z čoho vec je, kedy alebo kde je, k čomu patrí (drevený, letný, školský). Nestupňujú sa.' },
  privlastnovacie: {
    label: 'privlastňovacie',
    why: 'Privlastňovacie prídavné mená vyjadrujú, komu niečo patrí (čí?). Individuálne patria jednej osobe (otcov, mamin, Petrova), druhové celému druhu zvierat (vtáčí, psí, medvedí – vzor páví).',
  },
};

export const ADJ_PATTERNS: Record<AdjPattern, string> = {
  pekný: 'Podľa vzoru pekný sa skloňujú prídavné mená s tvrdým zakončením -ý (vysoký, drevený).',
  cudzí: 'Podľa vzoru cudzí sa skloňujú prídavné mená s mäkkým zakončením -í – aj 2. a 3. stupeň (vyšší, najlepší).',
  páví: 'Podľa vzoru páví sa skloňujú druhové privlastňovacie prídavné mená utvorené od názvov zvierat (vtáčí, psí, medvedí).',
  otcov: 'Podľa vzoru otcov sa skloňujú privlastňovacie prídavné mená od mien mužov na -ov (otcov, Petrov, dedkov).',
  matkin: 'Podľa vzoru matkin sa skloňujú privlastňovacie prídavné mená od mien žien na -in (mamin, sestrin, Zuzkin).',
};

/**
 * An adjective in a sentence (it occurs there exactly once). `degree` only for akostné.
 * The sentences of akostné adjectives contain no other adjective (the "which sentence" task relies on it).
 */
export interface AdjInSentence {
  sentence: string;
  word: string;
  kind: AdjKind;
  pattern: AdjPattern;
  degree?: 1 | 2 | 3;
  /** Made from a proper name, so it keeps its capital letter (Petrova, Zuzkina). */
  fromName?: boolean;
}

export const PRIDAVNE_MENA: AdjInSentence[] = [
  { sentence: 'Na dvore stál vysoký strom.', word: 'vysoký', kind: 'akostne', pattern: 'pekný', degree: 1 },
  { sentence: 'Na tabuli bola ťažká úloha.', word: 'ťažká', kind: 'akostne', pattern: 'pekný', degree: 1 },
  { sentence: 'Mám rád teplý čaj.', word: 'teplý', kind: 'akostne', pattern: 'pekný', degree: 1 },
  { sentence: 'Sestra nosí čierne topánky.', word: 'čierne', kind: 'akostne', pattern: 'pekný', degree: 1 },
  { sentence: 'Brat je vyšší ako ja.', word: 'vyšší', kind: 'akostne', pattern: 'cudzí', degree: 2 },
  { sentence: 'Táto úloha je ťažšia.', word: 'ťažšia', kind: 'akostne', pattern: 'cudzí', degree: 2 },
  { sentence: 'V zime sú dni kratšie.', word: 'kratšie', kind: 'akostne', pattern: 'cudzí', degree: 2 },
  { sentence: 'Kúpili sme si rýchlejší počítač.', word: 'rýchlejší', kind: 'akostne', pattern: 'cudzí', degree: 2 },
  { sentence: 'Je to najkrajší deň v roku.', word: 'najkrajší', kind: 'akostne', pattern: 'cudzí', degree: 3 },
  { sentence: 'Lucia je najlepšia žiačka v triede.', word: 'najlepšia', kind: 'akostne', pattern: 'cudzí', degree: 3 },
  { sentence: 'Najstarší strom v parku má dvesto rokov.', word: 'Najstarší', kind: 'akostne', pattern: 'cudzí', degree: 3 },
  { sentence: 'Babka mi uplietla vlnený sveter.', word: 'vlnený', kind: 'vztahove', pattern: 'pekný' },
  { sentence: 'V kuchyni máme drevený stôl.', word: 'drevený', kind: 'vztahove', pattern: 'pekný' },
  { sentence: 'Cez letné prázdniny pôjdeme k moru.', word: 'letné', kind: 'vztahove', pattern: 'pekný' },
  { sentence: 'Z kuchyne voňal jablkový koláč.', word: 'jablkový', kind: 'vztahove', pattern: 'pekný' },
  { sentence: 'Kráľ mal na hlave zlatú korunu.', word: 'zlatú', kind: 'vztahove', pattern: 'pekný' },
  // Druhové privlastňovacie (vzor páví) – NIVaM's tests call them so (jašterí, karetí).
  { sentence: 'Z lesa sa ozýval vtáčí spev.', word: 'vtáčí', kind: 'privlastnovacie', pattern: 'páví' },
  { sentence: 'Na plote visel psí obojok.', word: 'psí', kind: 'privlastnovacie', pattern: 'páví' },
  { sentence: 'Medvedí brloh bol skrytý v lese.', word: 'Medvedí', kind: 'privlastnovacie', pattern: 'páví' },
  { sentence: 'Otcov bicykel stojí v garáži.', word: 'Otcov', kind: 'privlastnovacie', pattern: 'otcov' },
  { sentence: 'Petrova sestra chodí do škôlky.', word: 'Petrova', kind: 'privlastnovacie', pattern: 'otcov', fromName: true },
  { sentence: 'Dedkova záhrada je plná kvetov.', word: 'Dedkova', kind: 'privlastnovacie', pattern: 'otcov' },
  { sentence: 'Mamina kabelka je na stoličke.', word: 'Mamina', kind: 'privlastnovacie', pattern: 'matkin' },
  { sentence: 'Na vešiaku visí Zuzkina čiapka.', word: 'Zuzkina', kind: 'privlastnovacie', pattern: 'matkin', fromName: true },
  { sentence: 'Sestrin zošit som našiel pod lavicou.', word: 'Sestrin', kind: 'privlastnovacie', pattern: 'matkin' },
];

/** Comparison, all forms written out. `wrong`: a typical wrong 2nd degree (never a real word). */
export interface Comparison {
  base: string;
  comparative: string;
  superlative: string;
  wrong: string;
}

export const STUPNOVANIE: Comparison[] = [
  { base: 'dobrý', comparative: 'lepší', superlative: 'najlepší', wrong: 'dobrejší' },
  { base: 'zlý', comparative: 'horší', superlative: 'najhorší', wrong: 'zlejší' },
  { base: 'veľký', comparative: 'väčší', superlative: 'najväčší', wrong: 'veľkejší' },
  { base: 'malý', comparative: 'menší', superlative: 'najmenší', wrong: 'malejší' },
  { base: 'vysoký', comparative: 'vyšší', superlative: 'najvyšší', wrong: 'vysokejší' },
  { base: 'ťažký', comparative: 'ťažší', superlative: 'najťažší', wrong: 'ťažkejší' },
  { base: 'krátky', comparative: 'kratší', superlative: 'najkratší', wrong: 'krátkejší' },
  { base: 'rýchly', comparative: 'rýchlejší', superlative: 'najrýchlejší', wrong: 'rýchlší' },
  { base: 'múdry', comparative: 'múdrejší', superlative: 'najmúdrejší', wrong: 'múdrší' },
  { base: 'starý', comparative: 'starší', superlative: 'najstarší', wrong: 'starejší' },
  { base: 'mladý', comparative: 'mladší', superlative: 'najmladší', wrong: 'mladejší' },
  { base: 'dlhý', comparative: 'dlhší', superlative: 'najdlhší', wrong: 'dlhejší' },
  { base: 'široký', comparative: 'širší', superlative: 'najširší', wrong: 'širokejší' },
  { base: 'hlboký', comparative: 'hlbší', superlative: 'najhlbší', wrong: 'hlbokejší' },
  { base: 'teplý', comparative: 'teplejší', superlative: 'najteplejší', wrong: 'teplší' },
];

// ── vetné členy: predmet, príslovkové určenie, prívlastok ───────────────────

export type SentencePart = 'podmet' | 'prisudok' | 'predmet' | 'pu' | 'privlastok';
export type AdverbialKind = 'miesta' | 'casu' | 'sposobu' | 'priciny';
export type AttributeKind = 'zhodny' | 'nezhodny';

export const SENTENCE_PARTS: Record<SentencePart, { label: string; why: string }> = {
  podmet: { label: 'podmet', why: 'Podmet odpovedá na otázku kto? čo? a s prísudkom tvorí základ vety.' },
  prisudok: { label: 'prísudok', why: 'Prísudok vyjadruje, čo podmet robí alebo aký je.' },
  predmet: { label: 'predmet', why: 'Predmet dopĺňa sloveso a odpovedá na pádové otázky (koho? čo? komu? s kým? na čo?…).' },
  pu: { label: 'príslovkové určenie', why: 'Príslovkové určenie vyjadruje okolnosti deja: miesto, čas, spôsob alebo príčinu (kde? kedy? ako? prečo?).' },
  privlastok: { label: 'prívlastok', why: 'Prívlastok bližšie určuje podstatné meno (aký? ktorý? čí?).' },
};

export const ADVERBIALS: Record<AdverbialKind, { label: string; short: string; questions: string }> = {
  miesta: { label: 'príslovkové určenie miesta', short: 'miesta', questions: 'kde? kam? odkiaľ? kade?' },
  casu: { label: 'príslovkové určenie času', short: 'času', questions: 'kedy? odkedy? dokedy? ako dlho?' },
  sposobu: { label: 'príslovkové určenie spôsobu', short: 'spôsobu', questions: 'ako? akým spôsobom?' },
  priciny: { label: 'príslovkové určenie príčiny', short: 'príčiny', questions: 'prečo? z akej príčiny?' },
};

export const ATTRIBUTES: Record<AttributeKind, { label: string; short: string; why: string }> = {
  zhodny: { label: 'zhodný prívlastok', short: 'zhodný', why: 'Zhodný prívlastok sa s podstatným menom zhoduje v rode, čísle a páde (ťažkú úlohu, nášho suseda).' },
  nezhodny: { label: 'nezhodný prívlastok', short: 'nezhodný', why: 'Nezhodný prívlastok sa s podstatným menom nezhoduje – je to iné podstatné meno, často s predložkou (pohár mlieka, kniha o zvieratách).' },
};

/** A marked part of a sentence (it occurs there exactly once) with its vetný člen; `ask`: the question, written out. */
export interface PartInSentence {
  sentence: string;
  part: string;
  member: SentencePart;
  adverbial?: AdverbialKind;
  attribute?: AttributeKind;
  ask: string;
}

export const VETNE_CLENY: PartInSentence[] = [
  { sentence: 'Ráno sme v parku stretli nášho suseda.', part: 'Ráno', member: 'pu', adverbial: 'casu', ask: 'Kedy sme stretli suseda? – ráno' },
  { sentence: 'Ráno sme v parku stretli nášho suseda.', part: 'v parku', member: 'pu', adverbial: 'miesta', ask: 'Kde sme stretli suseda? – v parku' },
  { sentence: 'Ráno sme v parku stretli nášho suseda.', part: 'suseda', member: 'predmet', ask: 'Koho? Čo sme stretli? – suseda' },
  { sentence: 'Ráno sme v parku stretli nášho suseda.', part: 'nášho', member: 'privlastok', attribute: 'zhodny', ask: 'Ktorého suseda? – nášho' },
  { sentence: 'Starý otec rozprával zaujímavý príbeh.', part: 'zaujímavý', member: 'privlastok', attribute: 'zhodny', ask: 'Aký príbeh? – zaujímavý' },
  { sentence: 'Starý otec rozprával zaujímavý príbeh.', part: 'príbeh', member: 'predmet', ask: 'Koho? Čo rozprával? – príbeh' },
  { sentence: 'Starý otec rozprával zaujímavý príbeh.', part: 'rozprával', member: 'prisudok', ask: 'Čo robil starý otec? – rozprával' },
  { sentence: 'Pre chorobu nemohol ísť do školy.', part: 'Pre chorobu', member: 'pu', adverbial: 'priciny', ask: 'Prečo nemohol ísť do školy? – pre chorobu' },
  { sentence: 'Pre chorobu nemohol ísť do školy.', part: 'do školy', member: 'pu', adverbial: 'miesta', ask: 'Kam nemohol ísť? – do školy' },
  { sentence: 'Mama pomaly čítala list.', part: 'pomaly', member: 'pu', adverbial: 'sposobu', ask: 'Ako čítala? – pomaly' },
  { sentence: 'Mama pomaly čítala list.', part: 'list', member: 'predmet', ask: 'Koho? Čo čítala? – list' },
  { sentence: 'Mama pomaly čítala list.', part: 'Mama', member: 'podmet', ask: 'Kto? Čo čítal list? – mama' },
  { sentence: 'Kniha o zvieratách sa mi veľmi páčila.', part: 'o zvieratách', member: 'privlastok', attribute: 'nezhodny', ask: 'Aká kniha? – kniha o zvieratách' },
  { sentence: 'Kniha o zvieratách sa mi veľmi páčila.', part: 'Kniha', member: 'podmet', ask: 'Kto? Čo sa mi páčilo? – kniha' },
  { sentence: 'Peter dal kamarátovi darček.', part: 'kamarátovi', member: 'predmet', ask: 'Komu? Čomu dal darček? – kamarátovi' },
  { sentence: 'Peter dal kamarátovi darček.', part: 'Peter', member: 'podmet', ask: 'Kto? Čo dal darček? – Peter' },
  { sentence: 'Peter dal kamarátovi darček.', part: 'dal', member: 'prisudok', ask: 'Čo urobil Peter? – dal' },
  { sentence: 'Vo štvrtok pôjdeme do múzea.', part: 'Vo štvrtok', member: 'pu', adverbial: 'casu', ask: 'Kedy pôjdeme do múzea? – vo štvrtok' },
  { sentence: 'Od radosti vyskočil až do stropu.', part: 'Od radosti', member: 'pu', adverbial: 'priciny', ask: 'Prečo vyskočil? – od radosti' },
  { sentence: 'Pohár mlieka stál na stole.', part: 'mlieka', member: 'privlastok', attribute: 'nezhodny', ask: 'Aký pohár? – pohár mlieka' },
  { sentence: 'Pohár mlieka stál na stole.', part: 'na stole', member: 'pu', adverbial: 'miesta', ask: 'Kde stál pohár? – na stole' },
  { sentence: 'Pohár mlieka stál na stole.', part: 'stál', member: 'prisudok', ask: 'Čo robil pohár? – stál' },
  { sentence: 'Dievča s červenou čiapkou kráčalo lesom.', part: 's červenou čiapkou', member: 'privlastok', attribute: 'nezhodny', ask: 'Aké dievča? – dievča s červenou čiapkou' },
  { sentence: 'Dievča s červenou čiapkou kráčalo lesom.', part: 'lesom', member: 'pu', adverbial: 'miesta', ask: 'Kade kráčalo dievča? – lesom' },
  { sentence: 'Dievča s červenou čiapkou kráčalo lesom.', part: 'kráčalo', member: 'prisudok', ask: 'Čo robilo dievča? – kráčalo' },
  { sentence: 'Brat rýchlo vyriešil ťažkú úlohu.', part: 'rýchlo', member: 'pu', adverbial: 'sposobu', ask: 'Ako vyriešil úlohu? – rýchlo' },
  { sentence: 'Brat rýchlo vyriešil ťažkú úlohu.', part: 'ťažkú', member: 'privlastok', attribute: 'zhodny', ask: 'Akú úlohu? – ťažkú' },
  { sentence: 'Brat rýchlo vyriešil ťažkú úlohu.', part: 'úlohu', member: 'predmet', ask: 'Koho? Čo vyriešil? – úlohu' },
  { sentence: 'Brat rýchlo vyriešil ťažkú úlohu.', part: 'Brat', member: 'podmet', ask: 'Kto? Čo vyriešil úlohu? – brat' },
  { sentence: 'Pre hustú hmlu meškal autobus.', part: 'Pre hustú hmlu', member: 'pu', adverbial: 'priciny', ask: 'Prečo meškal autobus? – pre hustú hmlu' },
  { sentence: 'Pre hustú hmlu meškal autobus.', part: 'autobus', member: 'podmet', ask: 'Kto? Čo meškalo? – autobus' },
  { sentence: 'Pre hustú hmlu meškal autobus.', part: 'meškal', member: 'prisudok', ask: 'Čo robil autobus? – meškal' },
  { sentence: 'Zajtra napíšeme test z matematiky.', part: 'Zajtra', member: 'pu', adverbial: 'casu', ask: 'Kedy napíšeme test? – zajtra' },
  { sentence: 'Zajtra napíšeme test z matematiky.', part: 'z matematiky', member: 'privlastok', attribute: 'nezhodny', ask: 'Aký test? – test z matematiky' },
  { sentence: 'Zajtra napíšeme test z matematiky.', part: 'test', member: 'predmet', ask: 'Koho? Čo napíšeme? – test' },
  { sentence: 'Celý deň sme sa hrali na ihrisku.', part: 'Celý deň', member: 'pu', adverbial: 'casu', ask: 'Ako dlho sme sa hrali? – celý deň' },
  { sentence: 'Celý deň sme sa hrali na ihrisku.', part: 'na ihrisku', member: 'pu', adverbial: 'miesta', ask: 'Kde sme sa hrali? – na ihrisku' },
  { sentence: 'Hlasno sa zasmial.', part: 'Hlasno', member: 'pu', adverbial: 'sposobu', ask: 'Ako sa zasmial? – hlasno' },
  { sentence: 'Zo strachu sa schoval pod posteľ.', part: 'Zo strachu', member: 'pu', adverbial: 'priciny', ask: 'Prečo sa schoval? – zo strachu' },
  { sentence: 'Zo strachu sa schoval pod posteľ.', part: 'pod posteľ', member: 'pu', adverbial: 'miesta', ask: 'Kam sa schoval? – pod posteľ' },
  { sentence: 'Na stole ležala mamina kabelka.', part: 'mamina', member: 'privlastok', attribute: 'zhodny', ask: 'Čia kabelka? – mamina' },
  { sentence: 'Na stole ležala mamina kabelka.', part: 'kabelka', member: 'podmet', ask: 'Kto? Čo ležalo na stole? – kabelka' },
  { sentence: 'Na stole ležala mamina kabelka.', part: 'Na stole', member: 'pu', adverbial: 'miesta', ask: 'Kde ležala kabelka? – na stole' },
  { sentence: 'Kamaráti mi pomohli s úlohou.', part: 's úlohou', member: 'predmet', ask: 'S kým? S čím mi pomohli? – s úlohou' },
  { sentence: 'Kamaráti mi pomohli s úlohou.', part: 'Kamaráti', member: 'podmet', ask: 'Kto? Čo mi pomohlo? – kamaráti' },
  { sentence: 'Kamaráti mi pomohli s úlohou.', part: 'pomohli', member: 'prisudok', ask: 'Čo urobili kamaráti? – pomohli' },
  { sentence: 'Často myslím na starú mamu.', part: 'na starú mamu', member: 'predmet', ask: 'Na koho? Na čo myslím? – na starú mamu' },
];
