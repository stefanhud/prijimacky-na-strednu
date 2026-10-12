/**
 * Hand-written lists for grammar tasks in the style of the real test: comparing words in context
 * („rovnakým slovným druhom ako…“, „podľa rovnakého vzoru“), pomnožné and nesklonné nouns, osobné
 * vs. privlastňovacie zámeno, prisudzovací sklad, prístavok, jednočlenné vety, slabikotvorné
 * spoluhlásky, spodobovanie in pronunciation and particles. All sentences are our own; every
 * form and every label is written out here.
 */
import type { NounPattern, WordClass } from './word-lists';

/**
 * A word whose word class depends on the sentence (domov, ráno, vďaka…). The word occurs in the
 * sentence exactly once. `why` says how to tell.
 */
export interface WordInContext {
  sentence: string;
  word: string;
  cls: WordClass;
  why: string;
}

export const SLOVNE_DRUHY_KONTEXT: WordInContext[] = [
  { sentence: 'Po vyučovaní sme išli rovno domov.', word: 'domov', cls: 'prisl', why: 'Kam sme išli? – domov. Vyjadruje okolnosť (miesto), je to príslovka.' },
  { sentence: 'Na sídlisku postavili veľa nových domov.', word: 'domov', cls: 'pm', why: 'Veľa koho? čoho? – domov. Je to genitív množného čísla podstatného mena dom.' },
  { sentence: 'Ráno bolo chladné a hmlisté.', word: 'Ráno', cls: 'pm', why: 'Kto? Čo bolo chladné? – ráno. Je to podstatné meno, podmet vety.' },
  { sentence: 'Vstávam každý deň skoro ráno.', word: 'ráno', cls: 'prisl', why: 'Kedy vstávam? – ráno. Vyjadruje okolnosť (čas), je to príslovka.' },
  { sentence: 'Ten večer sme sa dlho rozprávali.', word: 'večer', cls: 'pm', why: 'Ktorý večer? – ten večer. Má pri sebe zámeno ten, je to podstatné meno.' },
  { sentence: 'Večer si vždy čítam knihu.', word: 'Večer', cls: 'prisl', why: 'Kedy si čítam? – večer. Vyjadruje okolnosť (čas), je to príslovka.' },
  { sentence: 'Teplo z kachlí zohrialo celú izbu.', word: 'Teplo', cls: 'pm', why: 'Kto? Čo zohrialo izbu? – teplo. Je to podstatné meno, podmet vety.' },
  { sentence: 'Dnes je vonku príjemne teplo.', word: 'teplo', cls: 'prisl', why: 'Ako je vonku? – teplo. Vyjadruje okolnosť, je to príslovka.' },
  { sentence: 'Zhasni, prosím, v kuchyni svetlo.', word: 'svetlo', cls: 'pm', why: 'Koho? Čo zhasni? – svetlo. Je to podstatné meno.' },
  { sentence: 'O šiestej je už vonku svetlo.', word: 'svetlo', cls: 'prisl', why: 'Ako je vonku? – svetlo. Vyjadruje okolnosť, je to príslovka.' },
  { sentence: 'Profesorov kabát visel na vešiaku.', word: 'Profesorov', cls: 'prid', why: 'Čí kabát? – profesorov. Vyjadruje, komu niečo patrí – je to privlastňovacie prídavné meno.' },
  { sentence: 'Na konferencii vystúpilo päť profesorov.', word: 'profesorov', cls: 'pm', why: 'Päť koho? – profesorov. Je to genitív množného čísla podstatného mena profesor.' },
  { sentence: 'Dedkova záhrada je plná kvetov.', word: 'Dedkova', cls: 'prid', why: 'Čia záhrada? – dedkova. Je to privlastňovacie prídavné meno.' },
  { sentence: 'Cez prázdniny navštívime oboch dedkov.', word: 'dedkov', cls: 'pm', why: 'Navštívime koho? – dedkov. Je to akuzatív množného čísla podstatného mena dedko.' },
  { sentence: 'Vďaka tebe sme zápas vyhrali.', word: 'Vďaka', cls: 'pred', why: 'Vďaka spája s podstatným menom alebo zámenom v datíve (vďaka tebe) – je to predložka.' },
  { sentence: 'Veľká vďaka patrí všetkým dobrovoľníkom.', word: 'vďaka', cls: 'pm', why: 'Kto? Čo patrí dobrovoľníkom? – vďaka. Je to podstatné meno, podmet vety.' },
  { sentence: 'Naproti škole je malý park.', word: 'Naproti', cls: 'pred', why: 'Naproti čomu? – škole. Stojí pred podstatným menom a spája sa s ním, je to predložka.' },
  { sentence: 'Pekáreň je hneď naproti.', word: 'naproti', cls: 'prisl', why: 'Kde je pekáreň? – naproti. Stojí samostatne bez podstatného mena, je to príslovka.' },
  { sentence: 'Bývame blízko školy.', word: 'blízko', cls: 'pred', why: 'Blízko čoho? – školy. Spája sa s podstatným menom v genitíve, je to predložka.' },
  { sentence: 'Zastávka autobusu je celkom blízko.', word: 'blízko', cls: 'prisl', why: 'Kde je zastávka? – blízko. Stojí samostatne, je to príslovka.' },
  { sentence: 'Bežali sme okolo jazera.', word: 'okolo', cls: 'pred', why: 'Okolo čoho? – jazera. Spája sa s podstatným menom v genitíve, je to predložka.' },
  { sentence: 'Auto prešlo okolo a ani nezastavilo.', word: 'okolo', cls: 'prisl', why: 'Kade prešlo auto? – okolo. Stojí samostatne, je to príslovka.' },
  { sentence: 'Prišiel Peter aj Jana.', word: 'aj', cls: 'spoj', why: 'Aj spája dva rovnocenné členy (Peter aj Jana) – je to spojka.' },
  { sentence: 'Aj ty si bol na tom koncerte?', word: 'Aj', cls: 'cast', why: 'Aj tu nič nespája, len zdôrazňuje slovo ty – je to častica.' },
  { sentence: 'V chladničke zostal len jeden jogurt.', word: 'len', cls: 'cast', why: 'Len vyjadruje postoj hovoriaceho (obmedzenie) – je to častica.' },
  { sentence: 'Vraj zajtra nebude vyučovanie.', word: 'Vraj', cls: 'cast', why: 'Vraj vyjadruje, že to hovorí niekto iný – je to častica.' },
  { sentence: 'Keď prší, ostávame doma.', word: 'Keď', cls: 'spoj', why: 'Keď spája dve vety do súvetia – je to spojka.' },
  { sentence: 'Neprišiel, lebo bol chorý.', word: 'lebo', cls: 'spoj', why: 'Lebo spája dve vety do súvetia – je to spojka.' },
  { sentence: 'Počas prázdnin sme boli pri mori.', word: 'Počas', cls: 'pred', why: 'Počas čoho? – prázdnin. Spája sa s podstatným menom, je to predložka.' },
  { sentence: 'Fuj, tu strašne páchne!', word: 'Fuj', cls: 'cit', why: 'Fuj vyjadruje cit (odpor) – je to citoslovce.' },
  { sentence: 'Bác! Pohár spadol na zem.', word: 'Bác', cls: 'cit', why: 'Bác napodobňuje zvuk – je to citoslovce.' },
  { sentence: 'Ach, aký krásny západ slnka!', word: 'Ach', cls: 'cit', why: 'Ach vyjadruje cit (obdiv) – je to citoslovce.' },
  { sentence: 'Úlohu som vyriešil dvakrát.', word: 'dvakrát', cls: 'cisl', why: 'Koľkokrát? – dvakrát. Je to násobná číslovka.' },
  { sentence: 'V zápase sme dali tri góly.', word: 'tri', cls: 'cisl', why: 'Koľko gólov? – tri. Je to základná číslovka.' },
  { sentence: 'Na stole ležal jej nový telefón.', word: 'jej', cls: 'zam', why: 'Čí telefón? – jej. Je to privlastňovacie zámeno.' },
  { sentence: 'Brat rýchlo dobehol autobus.', word: 'rýchlo', cls: 'prisl', why: 'Ako dobehol? – rýchlo. Vyjadruje okolnosť (spôsob), je to príslovka.' },
  { sentence: 'Na výlet sme išli spolu.', word: 'spolu', cls: 'prisl', why: 'Ako sme išli? – spolu. Vyjadruje okolnosť (spôsob), je to príslovka.' },
  { sentence: 'Do triedy prišla nová žiačka.', word: 'nová', cls: 'prid', why: 'Aká žiačka? – nová. Vyjadruje vlastnosť, je to prídavné meno.' },
  { sentence: 'Babka nám upiekla koláč.', word: 'upiekla', cls: 'slov', why: 'Čo urobila babka? – upiekla. Vyjadruje dej, je to sloveso.' },
];

/** A noun form and its pattern, e.g. „v koši“ – kôš, vzor stroj. Every form written out by hand. */
export interface NounForm {
  form: string;
  lemma: string;
  pattern: NounPattern;
}

export const TVARY_PODSTATNYCH_MIEN: NounForm[] = [
  { form: 's bratom', lemma: 'brat', pattern: 'chlap' },
  { form: 'žiakov', lemma: 'žiak', pattern: 'chlap' },
  { form: 'učiteľovi', lemma: 'učiteľ', pattern: 'chlap' },
  { form: 'susedia', lemma: 'sused', pattern: 'chlap' },
  { form: 'hrdinovia', lemma: 'hrdina', pattern: 'hrdina' },
  { form: 'turistom', lemma: 'turista', pattern: 'hrdina' },
  { form: 's kolegom', lemma: 'kolega', pattern: 'hrdina' },
  { form: 'futbalistov', lemma: 'futbalista', pattern: 'hrdina' },
  { form: 'stromy', lemma: 'strom', pattern: 'dub' },
  { form: 'na stole', lemma: 'stôl', pattern: 'dub' },
  { form: 'v lese', lemma: 'les', pattern: 'dub' },
  { form: 'hradov', lemma: 'hrad', pattern: 'dub' },
  { form: 'v koši', lemma: 'kôš', pattern: 'stroj' },
  { form: 'kľúča', lemma: 'kľúč', pattern: 'stroj' },
  { form: 'pri počítači', lemma: 'počítač', pattern: 'stroj' },
  { form: 'čaju', lemma: 'čaj', pattern: 'stroj' },
  { form: 'do školy', lemma: 'škola', pattern: 'žena' },
  { form: 'na mape', lemma: 'mapa', pattern: 'žena' },
  { form: 'lampou', lemma: 'lampa', pattern: 'žena' },
  { form: 'hôr', lemma: 'hora', pattern: 'žena' },
  { form: 'na ulici', lemma: 'ulica', pattern: 'ulica' },
  { form: 'na stanici', lemma: 'stanica', pattern: 'ulica' },
  { form: 'z práce', lemma: 'práca', pattern: 'ulica' },
  { form: 'lavíc', lemma: 'lavica', pattern: 'ulica' },
  { form: 'na dlani', lemma: 'dlaň', pattern: 'dlaň' },
  { form: 'púšte', lemma: 'púšť', pattern: 'dlaň' },
  { form: 'v posteli', lemma: 'posteľ', pattern: 'dlaň' },
  { form: 'piesne', lemma: 'pieseň', pattern: 'dlaň' },
  { form: 'garáže', lemma: 'garáž', pattern: 'dlaň' },
  { form: 'kosti', lemma: 'kosť', pattern: 'kosť' },
  { form: 's radosťou', lemma: 'radosť', pattern: 'kosť' },
  { form: 'v noci', lemma: 'noc', pattern: 'kosť' },
  { form: 'soli', lemma: 'soľ', pattern: 'kosť' },
  { form: 'myši', lemma: 'myš', pattern: 'kosť' },
  { form: 'v meste', lemma: 'mesto', pattern: 'mesto' },
  { form: 'okien', lemma: 'okno', pattern: 'mesto' },
  { form: 's mačiatkom', lemma: 'mačiatko', pattern: 'mesto' },
  { form: 'autom', lemma: 'auto', pattern: 'mesto' },
  { form: 'srdcia', lemma: 'srdce', pattern: 'srdce' },
  { form: 'na poli', lemma: 'pole', pattern: 'srdce' },
  { form: 'pri mori', lemma: 'more', pattern: 'srdce' },
  { form: 'vajcia', lemma: 'vajce', pattern: 'srdce' },
  { form: 'na námestí', lemma: 'námestie', pattern: 'vysvedčenie' },
  { form: 'lístia', lemma: 'lístie', pattern: 'vysvedčenie' },
  { form: 'prekvapením', lemma: 'prekvapenie', pattern: 'vysvedčenie' },
  { form: 'cvičení', lemma: 'cvičenie', pattern: 'vysvedčenie' },
  { form: 'dievčaťa', lemma: 'dievča', pattern: 'dievča' },
  { form: 'kuratá', lemma: 'kura', pattern: 'dievča' },
  { form: 'žriebäťu', lemma: 'žriebä', pattern: 'dievča' },
  { form: 'mláďatá', lemma: 'mláďa', pattern: 'dievča' },
];

/** Sentences with exactly one pomnožné or nesklonné noun (no other noun of that kind in them). */
export const POMNOZNE_VETY: { sentence: string; word: string; lemma: string }[] = [
  { sentence: 'Mama mi kúpila nové nohavice.', word: 'nohavice', lemma: 'nohavice' },
  { sentence: 'Babka si nevie nájsť svoje okuliare.', word: 'okuliare', lemma: 'okuliare' },
  { sentence: 'Starý otec vytiahol zo zásuvky nožnice.', word: 'nožnice', lemma: 'nožnice' },
  { sentence: 'Cez víkend sme sa kúpali v Piešťanoch.', word: 'Piešťanoch', lemma: 'Piešťany' },
  { sentence: 'Brat sa už tri roky učí hrať na husle.', word: 'husle', lemma: 'husle' },
  { sentence: 'Zatvor, prosím, za sebou dvere.', word: 'dvere', lemma: 'dvere' },
  { sentence: 'Dedko nám v zime vyrobil drevené sane.', word: 'sane', lemma: 'sane' },
  { sentence: 'Vlak do Košíc mal veľké meškanie.', word: 'Košíc', lemma: 'Košice' },
  { sentence: 'Sestra dostala od babky hodinky.', word: 'hodinky', lemma: 'hodinky' },
  { sentence: 'Deti otvorili od údivu ústa.', word: 'ústa', lemma: 'ústa' },
];

export const NESKLONNE_VETY: { sentence: string; word: string }[] = [
  { sentence: 'Vo finále nášmu tímu chýbal brankár.', word: 'finále' },
  { sentence: 'Čašník nám priniesol menu.', word: 'menu' },
  { sentence: 'Podozrivý muž mal na celý večer alibi.', word: 'alibi' },
  { sentence: 'Do ovocného šalátu sme nakrájali kiwi a banán.', word: 'kiwi' },
  { sentence: 'Na stanicu nás odviezlo taxi.', word: 'taxi' },
  { sentence: 'Na večeru sme mali rybacie filé.', word: 'filé' },
];

/** Words for "which one is pomnožné / nesklonné": ordinary plurals and declinable foreign words as traps. */
export const POMNOZNE_SLOVA = ['nohavice', 'okuliare', 'nožnice', 'husle', 'dvere', 'sane', 'hodinky', 'ústa', 'Vianoce', 'prázdniny', 'raňajky', 'Tatry'];
export const OBYCAJNE_MNOZNE = ['stromy', 'deti', 'ľudia', 'knihy', 'oči', 'ruky', 'autá', 'domy', 'lavice', 'topánky'];
export const NESKLONNE_SLOVA = ['finále', 'menu', 'alibi', 'kiwi', 'taxi', 'filé', 'kanoe', 'tabu'];
export const SKLONNE_CUDZIE = ['rádio', 'kino', 'metro', 'kakao', 'auto', 'video', 'štúdio', 'konto'];

/** „jej“ and „ich“: osobné (poďakoval jej) or privlastňovacie (jej brat). */
export const JEJ_ICH: { sentence: string; word: 'jej' | 'ich'; kind: 'osobne' | 'privlastnovacie' }[] = [
  { sentence: 'Mama ma poprosila, aby som jej pomohol.', word: 'jej', kind: 'osobne' },
  { sentence: 'Ukázal jej cestu na stanicu.', word: 'jej', kind: 'osobne' },
  { sentence: 'Sestra mala narodeniny, tak sme jej kúpili kvety.', word: 'jej', kind: 'osobne' },
  { sentence: 'Keď babka zavolala, povedal som jej novinky zo školy.', word: 'jej', kind: 'osobne' },
  { sentence: 'Jej brat chodí do našej triedy.', word: 'jej', kind: 'privlastnovacie' },
  { sentence: 'Páčila sa mi jej nová bunda.', word: 'jej', kind: 'privlastnovacie' },
  { sentence: 'Poznáš jej rodičov?', word: 'jej', kind: 'privlastnovacie' },
  { sentence: 'Na stole ležal Zuzkin zošit a vedľa neho jej pero.', word: 'jej', kind: 'privlastnovacie' },
  { sentence: 'Videl som ich včera v parku.', word: 'ich', kind: 'osobne' },
  { sentence: 'Pozvali sme ich na oslavu.', word: 'ich', kind: 'osobne' },
  { sentence: 'Keď prišli hostia, privítali sme ich v predsieni.', word: 'ich', kind: 'osobne' },
  { sentence: 'Psy štekali, ale nikto ich nepočul.', word: 'ich', kind: 'osobne' },
  { sentence: 'Ich pes šteká celú noc.', word: 'ich', kind: 'privlastnovacie' },
  { sentence: 'Ich mama pracuje ako lekárka.', word: 'ich', kind: 'privlastnovacie' },
  { sentence: 'Obdivovali sme ich krásnu záhradu.', word: 'ich', kind: 'privlastnovacie' },
  { sentence: 'Do ich triedy prišiel nový spolužiak.', word: 'ich', kind: 'privlastnovacie' },
];

/**
 * Prisudzovací sklad = podmet + prísudok (menný prísudok with its spona: je kuchár). `sklad`: the
 * words in the order of the sentence; `wrong`: typical wrong answers for the MC version.
 */
export const PRISUDZOVACIE_SKLADY: { sentence: string; sklad: string; wrong: string[]; note?: string }[] = [
  { sentence: 'Naši hokejisti boli najlepší na turnaji.', sklad: 'hokejisti boli najlepší', wrong: ['hokejisti boli', 'Naši hokejisti', 'boli najlepší na turnaji', 'Naši hokejisti boli najlepší'], note: 'Prísudok je menný: boli najlepší.' },
  { sentence: 'Môj starší brat je výborný kuchár.', sklad: 'brat je kuchár', wrong: ['brat je', 'starší brat', 'je výborný kuchár', 'starší brat je výborný kuchár'], note: 'Prísudok je menný: je kuchár. Slovo výborný je prívlastok.' },
  { sentence: 'V lese rástli vysoké smreky.', sklad: 'rástli smreky', wrong: ['vysoké smreky', 'V lese rástli', 'rástli vysoké', 'rástli vysoké smreky'] },
  { sentence: 'Dedko bol v mladosti námorníkom.', sklad: 'Dedko bol námorníkom', wrong: ['Dedko bol', 'bol v mladosti', 'v mladosti námorníkom', 'Dedko bol v mladosti námorníkom'], note: 'Prísudok je menný: bol námorníkom.' },
  { sentence: 'Tá kniha sa mi veľmi páčila.', sklad: 'kniha sa páčila', wrong: ['kniha páčila', 'Tá kniha', 'sa mi páčila', 'Tá kniha sa mi veľmi páčila'], note: 'Sloveso páčiť sa je zvratné – sa patrí k prísudku.' },
  { sentence: 'Moja sestra sa stala lekárkou.', sklad: 'sestra sa stala lekárkou', wrong: ['sestra sa stala', 'Moja sestra', 'stala lekárkou', 'Moja sestra sa stala lekárkou'], note: 'Prísudok je menný: stala sa lekárkou.' },
  { sentence: 'Žiaci z prvej triedy spievali koledy.', sklad: 'Žiaci spievali', wrong: ['Žiaci z prvej triedy', 'spievali koledy', 'triedy spievali', 'Žiaci z prvej triedy spievali'] },
  { sentence: 'Počasie bolo celý týždeň daždivé.', sklad: 'Počasie bolo daždivé', wrong: ['Počasie bolo', 'celý týždeň', 'bolo daždivé', 'Počasie bolo celý týždeň daždivé'], note: 'Prísudok je menný: bolo daždivé.' },
  { sentence: 'Na konci rozprávky zvíťazilo dobro.', sklad: 'zvíťazilo dobro', wrong: ['rozprávky zvíťazilo', 'Na konci rozprávky', 'konci zvíťazilo', 'Na konci rozprávky zvíťazilo dobro'] },
  { sentence: 'Návštevníci múzea obdivovali staré mince.', sklad: 'Návštevníci obdivovali', wrong: ['Návštevníci múzea', 'obdivovali mince', 'múzea obdivovali', 'Návštevníci múzea obdivovali mince'] },
];

/** Prístavok and sentences that look like it (vedľajšia veta, oslovenie, vymenúvanie). */
export const PRISTAVKY: { sentence: string; kind: 'pristavok' | 'vedlajsia' | 'oslovenie' | 'vymenuvanie'; part?: string }[] = [
  { sentence: 'Bratislava, hlavné mesto Slovenska, leží na Dunaji.', kind: 'pristavok', part: 'hlavné mesto Slovenska' },
  { sentence: 'Peter, výborný futbalista, dal v zápase dva góly.', kind: 'pristavok', part: 'výborný futbalista' },
  { sentence: 'Gerlachovský štít, najvyšší vrch Slovenska, láka horolezcov z celého sveta.', kind: 'pristavok', part: 'najvyšší vrch Slovenska' },
  { sentence: 'Naša susedka, pani Kováčová, chová tri mačky.', kind: 'pristavok', part: 'pani Kováčová' },
  { sentence: 'Lucia, moja najlepšia kamarátka, sa presťahovala do Žiliny.', kind: 'pristavok', part: 'moja najlepšia kamarátka' },
  { sentence: 'Dunaj, druhá najdlhšia rieka Európy, preteká aj Bratislavou.', kind: 'pristavok', part: 'druhá najdlhšia rieka Európy' },
  { sentence: 'Bratislava, ktorá je hlavným mestom Slovenska, leží na Dunaji.', kind: 'vedlajsia' },
  { sentence: 'Peter, ktorý dobre hrá futbal, dal v zápase dva góly.', kind: 'vedlajsia' },
  { sentence: 'Lucia, ktorú poznám zo škôlky, sa presťahovala do Žiliny.', kind: 'vedlajsia' },
  { sentence: 'Peter, podaj mi, prosím, loptu.', kind: 'oslovenie' },
  { sentence: 'Pani Kováčová, môžem si pohladkať vašu mačku?', kind: 'oslovenie' },
  { sentence: 'Lucia, Zuzka a Ema išli spolu do kina.', kind: 'vymenuvanie' },
  { sentence: 'Na výlet si zober bundu, čiapku a rukavice.', kind: 'vymenuvanie' },
];

/** Jednočlenné vety (no subject possible) and dvojčlenné that look like them – also with a nevyjadrený podmet. */
export const CLENNOST_VIET: { sentence: string; jednoclenna: boolean; note: string }[] = [
  { sentence: 'Celú noc snežilo.', jednoclenna: true, note: 'Nemá podmet a ani ho nemôže mať – kto? čo snežilo? sa opýtať nedá.' },
  { sentence: 'Ráno silno mrzlo.', jednoclenna: true, note: 'Nemá podmet a ani ho nemôže mať – kto? čo mrzlo? sa opýtať nedá.' },
  { sentence: 'Na horách sa blýska.', jednoclenna: true, note: 'Nemá podmet a ani ho nemôže mať.' },
  { sentence: 'V izbe sa rýchlo zotmelo.', jednoclenna: true, note: 'Nemá podmet a ani ho nemôže mať – kto? čo sa zotmelo? sa opýtať nedá.' },
  { sentence: 'Večer sa citeľne ochladilo.', jednoclenna: true, note: 'Nemá podmet a ani ho nemôže mať.' },
  { sentence: 'Pozor na schod!', jednoclenna: true, note: 'Je to menná jednočlenná veta – nemá sloveso ani podmet.' },
  { sentence: 'Sneh padal celú noc.', jednoclenna: false, note: 'Je dvojčlenná: podmet sneh, prísudok padal.' },
  { sentence: 'Mráz ráno štípal do líc.', jednoclenna: false, note: 'Je dvojčlenná: podmet mráz, prísudok štípal.' },
  { sentence: 'Blesk osvetlil celú oblohu.', jednoclenna: false, note: 'Je dvojčlenná: podmet blesk, prísudok osvetlil.' },
  { sentence: 'Obloha sa zrazu zatiahla.', jednoclenna: false, note: 'Je dvojčlenná: podmet obloha, prísudok sa zatiahla.' },
  { sentence: 'Dážď celé popoludnie bubnoval na strechu.', jednoclenna: false, note: 'Je dvojčlenná: podmet dážď, prísudok bubnoval.' },
  { sentence: 'Celý deň sme sa sánkovali.', jednoclenna: false, note: 'Je dvojčlenná s nevyjadreným podmetom: (my) sme sa sánkovali.' },
  { sentence: 'Ráno sme vstali veľmi skoro.', jednoclenna: false, note: 'Je dvojčlenná s nevyjadreným podmetom: (my) sme vstali.' },
  { sentence: 'Zajtra pôjdeš s nami na výlet.', jednoclenna: false, note: 'Je dvojčlenná s nevyjadreným podmetom: (ty) pôjdeš.' },
];

/** Words with a slabikotvorná spoluhláska (r, l, ŕ, ĺ as the core of a syllable) and words without one. */
export const SLABIKOTVORNE = ['vlk', 'prst', 'krk', 'srdce', 'slnko', 'dlhý', 'štvrtok', 'vŕba', 'kĺb', 'vlna', 'mrkva', 'zrnko', 'tŕň', 'stĺp', 'hrdlo', 'zvrchovaný'];
export const BEZ_SLABIKOTVORNEJ = ['pero', 'kruh', 'hrad', 'brána', 'slama', 'kríž', 'trieda', 'sliepka', 'hruška', 'vlak', 'krava', 'strom', 'brat', 'vlasy', 'prameň', 'plávať'];

/** Sentences with one word that has two syllables but only one vowel (dl-hý, sr-dce). */
export const DVE_SLABIKY_JEDNA_SAMOHLASKA: { sentence: string; word: string; split: string }[] = [
  { sentence: 'Na stole ležala dlhá kniha.', word: 'dlhá', split: 'dl-há' },
  { sentence: 'Zajac schrumkal celú mrkvu.', word: 'mrkvu', split: 'mr-kvu' },
  { sentence: 'Cez okno svietilo jasné slnko.', word: 'slnko', split: 'sl-nko' },
  { sentence: 'Do záhona sme zasadili zrnko fazule.', word: 'zrnko', split: 'zr-nko' },
  { sentence: 'Otec chvíľu mlčal a potom sa usmial.', word: 'mlčal', split: 'ml-čal' },
  { sentence: 'Babka má dobré srdce.', word: 'srdce', split: 'sr-dce' },
  { sentence: 'Pri speve ju bolelo hrdlo.', word: 'hrdlo', split: 'hr-dlo' },
];

/** Spodobovanie: words pronounced with another consonant than written, and words without it. */
export const SPODOBOVANIE_VYSLOVNOST: { word: string; heard: string }[] = [
  { word: 'dub', heard: 'dup' },
  { word: 'hrad', heard: 'hrat' },
  { word: 'ľahký', heard: 'ľachkí' },
  { word: 'kde', heard: 'gde' },
  { word: 'vták', heard: 'fták' },
  { word: 'obchod', heard: 'opchot' },
  { word: 'prosba', heard: 'prozba' },
  { word: 'sladký', heard: 'slatkí' },
  { word: 'nôž', heard: 'nôš' },
  { word: 'chlieb', heard: 'chliep' },
  { word: 'rybka', heard: 'ripka' },
  { word: 'mráz', heard: 'mrás' },
];
export const BEZ_SPODOBOVANIA = ['voda', 'lampa', 'ruka', 'okno', 'mesto', 'lopta', 'mačka', 'sestra', 'mlieko', 'kniha', 'stolička', 'jablko'];

/** Particles by meaning; the sentences fit both kinds (Zajtra ___ pôjdeme na výlet.). */
export const CASTICE = {
  pochybnost: ['možno', 'azda', 'hádam'],
  istota: ['určite', 'iste', 'samozrejme', 'naozaj'],
};

export const CASTICE_VETY = [
  'Zajtra ___ pôjdeme na výlet.',
  'Tento rok ___ vyhráme celý turnaj.',
  'Brat ___ zabudol kľúče doma.',
  'Test ___ zvládneme bez problémov.',
  'Vlak ___ príde načas.',
  'Babka ___ upečie svoj slávny koláč.',
];
