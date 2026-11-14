/**
 * Reviewed tables of Slovak word forms.
 *
 * Rule: code never builds a Slovak word form from a grammar rule (no "stem + ending").
 * Every form that appears in a task or in the UI is written out here in full and checked
 * by the reviewers. Code only picks a row by the number it stands next to:
 *   one  = 1          (1 deň)
 *   few  = 2, 3, 4    (3 dni)
 *   many = 0, 5 and more (5 dní)
 * Only whole numbers are allowed; decimals would need yet another form (2,5 dňa).
 */

import { fmtNum, NBSP } from './format';

export interface CountForms {
  one: string;
  few: string;
  many: string;
}

export type CountClass = keyof CountForms;

export function countClass(n: number): CountClass {
  if (!Number.isInteger(n) || n < 0) throw new Error(`countClass needs a whole number ≥ 0, got ${n}`);
  if (n === 1) return 'one';
  if (n >= 2 && n <= 4) return 'few';
  return 'many';
}

/** "5 dní", "2 dni", "1 deň" */
export function withCount(n: number, forms: CountForms): string {
  return `${fmtNum(n)}${NBSP}${forms[countClass(n)]}`;
}

/** Nouns after a number. The comment says which case the forms are in. */
export const NOUNS = {
  /** nominatív / akuzatív: trvá 1 deň, 2 dni, 5 dní */
  den: { one: 'deň', few: 'dni', many: 'dní' },
  /** akuzatív: trvá 1 hodinu, 2 hodiny, 5 hodín */
  hodina: { one: 'hodinu', few: 'hodiny', many: 'hodín' },
  /** akuzatív: za 1 minútu, za 2 minúty, za 5 minút */
  minuta: { one: 'minútu', few: 'minúty', many: 'minút' },
  /** akuzatív: raz za 1 sekundu, 2 sekundy, 5 sekúnd */
  sekunda: { one: 'sekundu', few: 'sekundy', many: 'sekúnd' },
  /** nominatív: 1 úloha, 2 úlohy, 5 úloh */
  uloha: { one: 'úloha', few: 'úlohy', many: 'úloh' },
  /** nominatív / akuzatív: 1 odpoveď, 2 odpovede, 5 odpovedí */
  odpoved: { one: 'odpoveď', few: 'odpovede', many: 'odpovedí' },
  /** nominatív / akuzatív: 1 test, 2 testy, 5 testov */
  test: { one: 'test', few: 'testy', many: 'testov' },
  /** nominatív / akuzatív: 1 bod, 2 body, 5 bodov */
  bod: { one: 'bod', few: 'body', many: 'bodov' },
  /** nominatív: 1 téma, 2 témy, 5 tém */
  tema: { one: 'téma', few: 'témy', many: 'tém' },
  /** nominatív: 1 ukážka, 2 ukážky, 5 ukážok */
  ukazka: { one: 'ukážka', few: 'ukážky', many: 'ukážok' },
  /** nominatív / akuzatív: má 1 rok, 2 roky, 5 rokov; je o 22 rokov starší */
  rok: { one: 'rok', few: 'roky', many: 'rokov' },
  /** nominatív: je tam 1 kniha, 2 knihy, 5 kníh */
  kniha: { one: 'kniha', few: 'knihy', many: 'kníh' },
  /** akuzatív: posunieme o 1 jednotku, o 2 jednotky, o 5 jednotiek */
  jednotka: { one: 'jednotku', few: 'jednotky', many: 'jednotiek' },
  /** akuzatív: posuň o 1 miesto, o 2 miesta, o 5 miest */
  miesto: { one: 'miesto', few: 'miesta', many: 'miest' },
  /** akuzatív: kniha má 1 stranu, 2 strany, 5 strán */
  strana: { one: 'stranu', few: 'strany', many: 'strán' },
  /** nominatív / akuzatív: 1 štvorček, 2 štvorčeky, 5 štvorčekov */
  stvorcek: { one: 'štvorček', few: 'štvorčeky', many: 'štvorčekov' },
  /** akuzatív: má 1 os, 2 osi, 6 osí */
  os: { one: 'os', few: 'osi', many: 'osí' },
  /** akuzatív: chatka má 1 posteľ, 4 postele, 6 postelí */
  postel: { one: 'posteľ', few: 'postele', many: 'postelí' },
  /** akuzatív: rozdelený na 1 dielik, 4 dieliky, 5 dielikov; o 2 dieliky vpravo */
  dielik: { one: 'dielik', few: 'dieliky', many: 'dielikov' },
  /** nominatív / akuzatív: má 1 možnosť, 3 možnosti, 5 možností */
  moznost: { one: 'možnosť', few: 'možnosti', many: 'možností' },
  /** nominatív / akuzatív: tvorí 1 diel, 2 diely, 5 dielov; o 3 diely viac */
  diel: { one: 'diel', few: 'diely', many: 'dielov' },
  /** nominatív / akuzatív: má 1 hlas, 3 hlasy, 5 hlasov */
  hlas: { one: 'hlas', few: 'hlasy', many: 'hlasov' },
} satisfies Record<string, CountForms>;

/**
 * Probability template: things in a bag, in the accusative case
 * ("Mária vložila do vrecka 3 červené guličky, 5 modrých guličiek a 1 zelenú guličku").
 * `one` is also used for the drawn item ("vytiahne červenú guličku").
 */
export interface BagItemSet {
  kinds: Record<string, CountForms>;
}

export const BAG_ITEMS = {
  gulicka: {
    kinds: {
      cervena: { one: 'červenú guličku', few: 'červené guličky', many: 'červených guličiek' },
      modra: { one: 'modrú guličku', few: 'modré guličky', many: 'modrých guličiek' },
      zelena: { one: 'zelenú guličku', few: 'zelené guličky', many: 'zelených guličiek' },
      zlta: { one: 'žltú guličku', few: 'žlté guličky', many: 'žltých guličiek' },
      biela: { one: 'bielu guličku', few: 'biele guličky', many: 'bielych guličiek' },
    },
  },
  cukrik: {
    kinds: {
      jahodovy: { one: 'jahodový cukrík', few: 'jahodové cukríky', many: 'jahodových cukríkov' },
      citronovy: { one: 'citrónový cukrík', few: 'citrónové cukríky', many: 'citrónových cukríkov' },
      malinovy: { one: 'malinový cukrík', few: 'malinové cukríky', many: 'malinových cukríkov' },
      matovy: { one: 'mätový cukrík', few: 'mätové cukríky', many: 'mätových cukríkov' },
      pomarancovy: { one: 'pomarančový cukrík', few: 'pomarančové cukríky', many: 'pomarančových cukríkov' },
    },
  },
  zeton: {
    kinds: {
      cerveny: { one: 'červený žetón', few: 'červené žetóny', many: 'červených žetónov' },
      modry: { one: 'modrý žetón', few: 'modré žetóny', many: 'modrých žetónov' },
      zeleny: { one: 'zelený žetón', few: 'zelené žetóny', many: 'zelených žetónov' },
      zlty: { one: 'žltý žetón', few: 'žlté žetóny', many: 'žltých žetónov' },
      cierny: { one: 'čierny žetón', few: 'čierne žetóny', many: 'čiernych žetónov' },
    },
  },
} satisfies Record<string, BagItemSet>;

/** Product-rule template: "trojciferné čísla" (nominatív pl.), "trojciferných čísel" (genitív pl.). */
export const DIGIT_COUNT_WORDS: Record<number, { nomPl: string; genPl: string; codeAdj: string }> = {
  2: { nomPl: 'dvojciferné', genPl: 'dvojciferných', codeAdj: 'dvojmiestny' },
  3: { nomPl: 'trojciferné', genPl: 'trojciferných', codeAdj: 'trojmiestny' },
  4: { nomPl: 'štvorciferné', genPl: 'štvorciferných', codeAdj: 'štvormiestny' },
};

/** "prvé miesto", "druhé miesto", ... */
export const ORDINAL_NEUTER = ['prvé', 'druhé', 'tretie', 'štvrté', 'piate'];

/** Product-rule conditions, genitive plural after "Koľko … čísel". */
export const NUMBER_CONDITIONS = {
  parne: { genPl: 'párnych', lastDigitRule: 'Číslo je párne, ak končí párnou cifrou.' },
  neparne: { genPl: 'nepárnych', lastDigitRule: 'Číslo je nepárne, ak končí nepárnou cifrou.' },
  delitelne5: { genPl: 'deliteľných piatimi', lastDigitRule: 'Číslo je deliteľné piatimi, ak končí cifrou 0 alebo 5.' },
} as const;

/** Word problems: "trikrát viac ako". */
export const TIMES_WORDS: Record<number, string> = { 2: 'dvakrát', 3: 'trikrát', 4: 'štyrikrát', 5: 'päťkrát' };

/** Rounding: "zaokrúhli na stovky" (akuzatív pl.). */
export const ROUNDING_PLACES = {
  tisicky: 'tisícky',
  stovky: 'stovky',
  desiatky: 'desiatky',
  jednotky: 'jednotky',
  desatiny: 'desatiny',
  stotiny: 'stotiny',
} as const;

/** Months: nominatív for chart labels, and the phrase with "v/vo" + lokál ("vo februári"). */
export const MONTHS: { nom: string; in: string }[] = [
  { nom: 'september', in: 'v septembri' },
  { nom: 'október', in: 'v októbri' },
  { nom: 'november', in: 'v novembri' },
  { nom: 'december', in: 'v decembri' },
  { nom: 'január', in: 'v januári' },
  { nom: 'február', in: 'vo februári' },
  { nom: 'marec', in: 'v marci' },
  { nom: 'apríl', in: 'v apríli' },
  { nom: 'máj', in: 'v máji' },
  { nom: 'jún', in: 'v júni' },
];

/** Weekdays: nominatív for table labels, and "v/vo" + akuzatív ("vo štvrtok"). */
export const WEEKDAYS: { nom: string; in: string }[] = [
  { nom: 'pondelok', in: 'v pondelok' },
  { nom: 'utorok', in: 'v utorok' },
  { nom: 'streda', in: 'v stredu' },
  { nom: 'štvrtok', in: 'vo štvrtok' },
  { nom: 'piatok', in: 'v piatok' },
  { nom: 'sobota', in: 'v sobotu' },
  { nom: 'nedeľa', in: 'v nedeľu' },
];

/** Sports for survey tables: nominatív label and akuzatív ("si vybralo futbal"). */
export const SPORTS: { nom: string; acc: string }[] = [
  { nom: 'futbal', acc: 'futbal' },
  { nom: 'volejbal', acc: 'volejbal' },
  { nom: 'basketbal', acc: 'basketbal' },
  { nom: 'florbal', acc: 'florbal' },
  { nom: 'hokej', acc: 'hokej' },
  { nom: 'plávanie', acc: 'plávanie' },
  { nom: 'tenis', acc: 'tenis' },
];

/** Quadrants of the coordinate system: nominatív (answer options) and "v" + lokál. */
export const QUADRANTS = ['I. kvadrant', 'II. kvadrant', 'III. kvadrant', 'IV. kvadrant'];
export const QUADRANTS_IN = ['v I. kvadrante', 'v II. kvadrante', 'v III. kvadrante', 'v IV. kvadrante'];

/** Regular polygons by number of sides: genitív ("vnútorný uhol pravidelného päťuholníka"). */
export const POLYGONS_GEN: Record<number, string> = {
  5: 'päťuholníka',
  6: 'šesťuholníka',
  8: 'osemuholníka',
  9: 'deväťuholníka',
  10: 'desaťuholníka',
  12: 'dvanásťuholníka',
};

/** Units with „v“ + lokál plurálu, for „Vyjadri 2,5 h v minútach.“ */
export const UNIT_IN: Record<string, string> = {
  km: 'v kilometroch',
  m: 'v metroch',
  dm: 'v decimetroch',
  cm: 'v centimetroch',
  mm: 'v milimetroch',
  t: 'v tonách',
  kg: 'v kilogramoch',
  g: 'v gramoch',
  h: 'v hodinách',
  min: 'v minútach',
  s: 'v sekundách',
  ha: 'v hektároch',
  'm²': 'v metroch štvorcových',
  'dm²': 'v decimetroch štvorcových',
  'cm²': 'v centimetroch štvorcových',
  'm³': 'v metroch kubických',
  'dm³': 'v decimetroch kubických',
  'cm³': 'v centimetroch kubických',
  l: 'v litroch',
  ml: 'v mililitroch',
};

/** Bead colours: nominatív singulár („Akej farby je 20. korálka? – modrá“) and genitív plurálu („Koľko modrých korálok …“). */
export const BEAD_COLOURS: { nom: string; genPl: string }[] = [
  { nom: 'červená', genPl: 'červených' },
  { nom: 'modrá', genPl: 'modrých' },
  { nom: 'žltá', genPl: 'žltých' },
  { nom: 'zelená', genPl: 'zelených' },
  { nom: 'biela', genPl: 'bielych' },
];

/** Teachers as a subject: „Sprevádzajú ich dvaja učitelia.“ */
export const TEACHERS_NOM: Record<number, string> = { 2: 'dvaja učitelia', 3: 'traja učitelia', 4: 'štyria učitelia' };
