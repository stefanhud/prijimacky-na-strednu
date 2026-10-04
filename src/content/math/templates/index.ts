import type { MathTemplate } from '../template';
import { kvaderLitre } from './kvader-litre';
import { nepriamaUmernost } from './nepriama-umernost';
import { pomer } from './pomer';
import { pravdepodobnost } from './pravdepodobnost';
import { priemer } from './priemer';
import { pytagorovaVeta } from './pytagorova-veta';
import { rovnica } from './rovnica';
import { spolocnyOdchod } from './spolocny-odchod';
import { sucinovePravidlo } from './sucinove-pravidlo';
import { zlavaZdrazenie } from './zlava-zdrazenie';

/** The 10 generator templates from docs/obsah-matematika.md, in the plan's order. */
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
];
