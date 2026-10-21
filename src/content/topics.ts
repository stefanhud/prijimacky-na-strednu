import type { Subject } from './types';

export interface Area {
  id: string;
  title: string;
}

export interface Topic {
  id: string;
  area: string;
  title: string;
}

/** Areas and topics from docs/obsah-matematika.md (5 areas, 26 topics). */
export const MATH_AREAS: Area[] = [
  { id: 'cisla', title: 'Čísla a počtové výkony' },
  { id: 'vztahy', title: 'Vzťahy, tabuľky, diagramy' },
  { id: 'geometria', title: 'Geometria a meranie' },
  { id: 'kombinatorika', title: 'Kombinatorika, pravdepodobnosť, štatistika' },
  { id: 'logika', title: 'Logika, dôvodenie, dôkazy' },
];

export const MATH_TOPICS: Topic[] = [
  { id: 'cele-cisla', area: 'cisla', title: 'Prirodzené a celé čísla, poradie operácií' },
  { id: 'delitelnost', area: 'cisla', title: 'Deliteľnosť: násobok, deliteľ, NSD, NSN' },
  { id: 'desatinne-cisla', area: 'cisla', title: 'Desatinné čísla, zaokrúhľovanie' },
  { id: 'zlomky', area: 'cisla', title: 'Zlomky a zmiešané čísla' },
  { id: 'mocniny', area: 'cisla', title: 'Mocniny a odmocniny' },
  { id: 'percenta', area: 'cisla', title: 'Percentá: zľava, zdraženie, úrok' },
  { id: 'pomer', area: 'cisla', title: 'Pomer, mierka mapy' },
  { id: 'vyrazy', area: 'cisla', title: 'Výrazy s premennou, úpravy mnohočlenov' },
  { id: 'rovnice', area: 'cisla', title: 'Lineárne rovnice' },
  { id: 'slovne-ulohy', area: 'cisla', title: 'Slovné úlohy riešené rovnicou' },
  { id: 'umernost', area: 'vztahy', title: 'Priama a nepriama úmernosť' },
  { id: 'tabulky-diagramy', area: 'vztahy', title: 'Čítanie údajov z tabuliek a diagramov' },
  { id: 'suradnice', area: 'vztahy', title: 'Pravouhlá súradnicová sústava' },
  { id: 'zavislosti', area: 'vztahy', title: 'Závislosti z praxe: tarify, cestovné poriadky' },
  { id: 'jednotky', area: 'geometria', title: 'Jednotky dĺžky, obsahu, objemu, hmotnosti, času' },
  { id: 'uhly', area: 'geometria', title: 'Uhly' },
  { id: 'trojuholniky', area: 'geometria', title: 'Trojuholníky a štvoruholníky: obvod a obsah' },
  { id: 'pytagorova-veta', area: 'geometria', title: 'Pytagorova veta' },
  { id: 'kruh', area: 'geometria', title: 'Kruh a kružnica: obvod a obsah' },
  { id: 'telesa', area: 'geometria', title: 'Kocka, kváder, hranol, siete a stavby z kociek' },
  { id: 'sumernost', area: 'geometria', title: 'Osová a stredová súmernosť' },
  { id: 'kombinatorika', area: 'kombinatorika', title: 'Vypisovanie možností, súčinové pravidlo' },
  { id: 'pravdepodobnost', area: 'kombinatorika', title: 'Pravdepodobnosť jednoduchých javov' },
  { id: 'statistika', area: 'kombinatorika', title: 'Aritmetický priemer, modus, medián' },
  { id: 'vyroky', area: 'logika', title: 'Pravdivosť a negácia výrokov' },
  { id: 'logicke-ulohy', area: 'logika', title: 'Hľadanie chyby v postupe a logické úlohy' },
];

/** Areas and topics from docs/obsah-slovencina.md (7 areas, 26 topics). */
export const SJL_AREAS: Area[] = [
  { id: 'pravopis', title: 'Pravopis a zvuková rovina' },
  { id: 'vyznam', title: 'Významová rovina' },
  { id: 'tvar', title: 'Tvarová rovina' },
  { id: 'sklad', title: 'Skladobná rovina' },
  { id: 'sloh', title: 'Sloh' },
  { id: 'literatura', title: 'Literatúra' },
  { id: 'citanie', title: 'Čítanie s porozumením' },
];

export const SJL_TOPICS: Topic[] = [
  { id: 'vybrane-slova', area: 'pravopis', title: 'Vybrané slová a ich odvodeniny' },
  { id: 'koncovky', area: 'pravopis', title: 'i/y v koncovkách podľa vzorov' },
  { id: 'velke-pismena', area: 'pravopis', title: 'Veľké písmená vo vlastných menách a názvoch' },
  { id: 'spodobovanie', area: 'pravopis', title: 'Spodobovanie, slabiky, rytmické krátenie' },
  { id: 'interpunkcia', area: 'pravopis', title: 'Interpunkcia, priama reč' },
  { id: 'synonyma', area: 'vyznam', title: 'Synonymá, antonymá, homonymá' },
  { id: 'frazeologizmy', area: 'vyznam', title: 'Frazeologizmy, príslovia, porekadlá' },
  { id: 'slovna-zasoba', area: 'vyznam', title: 'Spisovné, nárečové, citovo zafarbené, cudzie a odborné slová' },
  { id: 'tvorenie-slov', area: 'vyznam', title: 'Tvorenie slov' },
  { id: 'slovne-druhy', area: 'tvar', title: 'Určovanie slovných druhov' },
  { id: 'podstatne-mena', area: 'tvar', title: 'Podstatné mená: rod, číslo, pád, vzor' },
  { id: 'pridavne-mena', area: 'tvar', title: 'Prídavné mená, zámená, číslovky' },
  { id: 'slovesa', area: 'tvar', title: 'Slovesá: osoba, číslo, čas, spôsob' },
  { id: 'vetne-cleny', area: 'sklad', title: 'Vetné členy' },
  { id: 'druhy-viet', area: 'sklad', title: 'Druhy viet, jednoduchá veta a súvetie' },
  { id: 'slohove-postupy', area: 'sloh', title: 'Slohové postupy a útvary' },
  { id: 'jazykove-styly', area: 'sloh', title: 'Jazykové štýly' },
  { id: 'nesuvisle-texty', area: 'sloh', title: 'Nesúvislé texty: tabuľky, grafy, plagáty' },
  { id: 'literarne-druhy', area: 'literatura', title: 'Literárne druhy: lyrika, epika, dráma' },
  { id: 'literarne-zanre', area: 'literatura', title: 'Literárne žánre' },
  { id: 'struktura-diela', area: 'literatura', title: 'Štruktúra diela: dej, postavy, rozprávač' },
  { id: 'metrika', area: 'literatura', title: 'Metrika: verš, strofa, rým, rytmus' },
  { id: 'umelecke-prostriedky', area: 'literatura', title: 'Umelecké prostriedky' },
  { id: 'explicitne', area: 'citanie', title: 'Vyhľadávanie explicitných informácií' },
  { id: 'implicitne', area: 'citanie', title: 'Implicitné informácie, hlavná myšlienka' },
  { id: 'fakt-nazor', area: 'citanie', title: 'Fakt a názor, porovnanie textov' },
];

export const SUBJECT_TITLES: Record<Subject, string> = {
  math: 'Matematika',
  sjl: 'Slovenský jazyk a literatúra',
};

export function areasOf(subject: Subject): Area[] {
  return subject === 'math' ? MATH_AREAS : SJL_AREAS;
}

export function topicsOf(subject: Subject): Topic[] {
  return subject === 'math' ? MATH_TOPICS : SJL_TOPICS;
}

export function findTopic(subject: Subject, topicId: string): Topic | undefined {
  return topicsOf(subject).find((t) => t.id === topicId);
}

export function topicArea(subject: Subject, topicId: string): string {
  const topic = findTopic(subject, topicId);
  if (!topic) throw new Error(`Unknown topic ${subject}/${topicId}`);
  return topic.area;
}
