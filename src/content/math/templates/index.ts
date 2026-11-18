import type { MathTemplate } from '../template';
import { kruh } from './kruh';
import { kruhUlohy } from './kruh-ulohy';
import { desatinneOperacie } from './desatinne-operacie';
import { kvaderLitre } from './kvader-litre';
import { mierka } from './mierka';
import { mocniny } from './mocniny';
import { modusMedian } from './modus-median';
import { nepriamaUmernost } from './nepriama-umernost';
import { nsd } from './nsd';
import { obvodObsah } from './obvod-obsah';
import { percentaZaklad } from './percenta-zaklad';
import { pomer } from './pomer';
import { pohyb } from './pohyb';
import { poradieOperacii } from './poradie-operacii';
import { povrchKvadra } from './povrch-kvadra';
import { pravdepodobnost } from './pravdepodobnost';
import { priamaUmernost } from './priama-umernost';
import { premenaJednotiek } from './premena-jednotiek';
import { priemer } from './priemer';
import { pytagorovaVeta } from './pytagorova-veta';
import { rovnica } from './rovnica';
import { slovneUlohy } from './slovne-ulohy';
import { stvoruholniky } from './stvoruholniky';
import { spolocnyOdchod } from './spolocny-odchod';
import { suradnice } from './suradnice';
import { sumernost } from './sumernost';
import { sucinovePravidlo } from './sucinove-pravidlo';
import { tabulkyDiagramy } from './tabulky-diagramy';
import { uhly } from './uhly';
import { uhlyRovnobezky } from './uhly-rovnobezky';
import { vyrazy } from './vyrazy';
import { zaokruhlovanie } from './zaokruhlovanie';
import { zaporneCisla } from './zaporne-cisla';
import { zavislosti } from './zavislosti';
import { zlavaZdrazenie } from './zlava-zdrazenie';
import { vzorec } from './vzorec';
import { zlomky } from './zlomky';
import { delitelnostPravidla } from './delitelnost-pravidla';
import { percentaVPraxi } from './percenta-v-praxi';
import { priemerVPraxi } from './priemer-v-praxi';
import { rovniceZlomky } from './rovnice-zlomky';
import { vedeckyZapis } from './vedecky-zapis';
import { zlomkyCelok } from './zlomky-celok';
import { automat } from './automat';
import { dataVPraxi } from './data-v-praxi';
import { kombinatorikaPodmienky } from './kombinatorika-podmienky';
import { pravdepodobnostViac } from './pravdepodobnost-viac';
import { umernostDve } from './umernost-dve';
import { obsahVSieti } from './obsah-v-sieti';
import { jednotkyVPraxi } from './jednotky-v-praxi';
import { mierkaObsah } from './mierka-obsah';
import { ciselnaOs } from './ciselna-os';
import { postupnosti } from './postupnosti';
import { najmenejNajviac } from './najmenej-najviac';
import { telesaVPraxi } from './telesa-v-praxi';
import { uhlyVPraxi } from './uhly-v-praxi';
import { sietKocky } from './siet-kocky';
import { stavbyZKociek } from './stavby-z-kociek';
import { hranol } from './hranol';
import { zlozeneTelesa } from './zlozene-telesa';
import { pytagorasVPraxi } from './pytagoras-v-praxi';
import { pomerVPraxi } from './pomer-v-praxi';
import { slovneUlohyViac } from './slovne-ulohy-viac';
import { suradniceUtvary } from './suradnice-utvary';
import { celeCislaUvahy } from './cele-cisla-uvahy';
import { delitelnostVPraxi } from './delitelnost-v-praxi';
import { utvaryZObrazka } from './utvary-z-obrazka';
import { kruhZObrazka } from './kruh-z-obrazka';
import { uhlyZObrazka } from './uhly-z-obrazka';
import { pytagorasZObrazka } from './pytagoras-z-obrazka';

/**
 * Generator templates. The first 10 are the ones listed in docs/obsah-matematika.md; the next 14
 * cover the rest of the plan's topic map (one per topic). The last ones add a second kind of task
 * to topics where one generator alone made drills repetitive.
 */
export const MATH_TEMPLATES: MathTemplate[] = [
  zlavaZdrazenie,
  pomer,
  nepriamaUmernost,
  rovnica,
  pytagorovaVeta,
  kvaderLitre,
  priemer,
  pravdepodobnost,
  sucinovePravidlo,
  spolocnyOdchod,
  poradieOperacii,
  zaokruhlovanie,
  zlomky,
  mocniny,
  vyrazy,
  slovneUlohy,
  premenaJednotiek,
  kruh,
  uhly,
  obvodObsah,
  tabulkyDiagramy,
  zavislosti,
  suradnice,
  sumernost,
  percentaZaklad,
  nsd,
  desatinneOperacie,
  modusMedian,
  povrchKvadra,
  uhlyRovnobezky,
  stvoruholniky,
  kruhUlohy,
  zaporneCisla,
  mierka,
  priamaUmernost,
  pohyb,
  vzorec,
  // 2026-10-12, after comparing with T9 2023–2026: multi-step tasks like the real test's.
  percentaVPraxi,
  zlomkyCelok,
  rovniceZlomky,
  vedeckyZapis,
  delitelnostPravidla,
  priemerVPraxi,
  // Data, relations, probability and counting in context (batch 2).
  dataVPraxi,
  umernostDve,
  pravdepodobnostViac,
  kombinatorikaPodmienky,
  automat,
  // Geometry in context (batch 3).
  obsahVSieti,
  uhlyVPraxi,
  telesaVPraxi,
  jednotkyVPraxi,
  mierkaObsah,
  // Reasoning: number line, patterns, least and greatest (batch 4).
  ciselnaOs,
  postupnosti,
  najmenejNajviac,
  // Spatial imagination and solids (batch 5, 2026-10-21, after NIVaM's analyses of T9 2023–2026).
  sietKocky,
  stavbyZKociek,
  hranol,
  zlozeneTelesa,
  // Harder tasks for topics that only had one-step generators (2026-11-10, after NIVaM's analysis of T9 2026).
  pytagorasVPraxi,
  pomerVPraxi,
  slovneUlohyViac,
  suradniceUtvary,
  celeCislaUvahy,
  delitelnostVPraxi,
  // Tasks whose numbers are only in a drawn figure (2026-11-17).
  utvaryZObrazka,
  kruhZObrazka,
  uhlyZObrazka,
  pytagorasZObrazka,
];
