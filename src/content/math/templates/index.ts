import type { MathTemplate } from '../template';
import { kruh } from './kruh';
import { kvaderLitre } from './kvader-litre';
import { mocniny } from './mocniny';
import { nepriamaUmernost } from './nepriama-umernost';
import { obvodObsah } from './obvod-obsah';
import { pomer } from './pomer';
import { poradieOperacii } from './poradie-operacii';
import { pravdepodobnost } from './pravdepodobnost';
import { premenaJednotiek } from './premena-jednotiek';
import { priemer } from './priemer';
import { pytagorovaVeta } from './pytagorova-veta';
import { rovnica } from './rovnica';
import { slovneUlohy } from './slovne-ulohy';
import { spolocnyOdchod } from './spolocny-odchod';
import { suradnice } from './suradnice';
import { sumernost } from './sumernost';
import { sucinovePravidlo } from './sucinove-pravidlo';
import { tabulkyDiagramy } from './tabulky-diagramy';
import { uhly } from './uhly';
import { vyrazy } from './vyrazy';
import { zaokruhlovanie } from './zaokruhlovanie';
import { zavislosti } from './zavislosti';
import { zlavaZdrazenie } from './zlava-zdrazenie';
import { zlomky } from './zlomky';

/**
 * Generator templates. The first 10 are the ones listed in docs/obsah-matematika.md;
 * the rest cover further topics of the plan's topic map (the last 3 show a table or a chart).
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
];
