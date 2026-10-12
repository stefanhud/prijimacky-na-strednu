import { clean, fill, fmtNum } from '../../format';
import { type Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Units in context (T9 2023–2026): which of four areas or volumes in different units is the
 * largest or smallest, tiles and packs for a wall, and clock times – when a trip ends and how
 * long a film lasted.
 */
interface UnitVariant extends Variant {
  kind: 'porovnaj' | 'obklad' | 'koniec' | 'trvanie';
}

const VARIANTS: UnitVariant[] = [
  { id: 'porovnaj', kind: 'porovnaj', text: 'Ktorá z hodnôt je {which}?', types: ['mc'] },
  {
    id: 'obklad',
    kind: 'obklad',
    text: 'Stenu s rozmermi {w} × {h} chceme celú obložiť obkladačkami s rozmermi {p} × {q}. Obkladačky kladieme bez škár a nerežeme ich. V jednom balení je {n} obkladačiek. Koľko balení treba kúpiť?',
  },
  {
    id: 'koniec',
    kind: 'koniec',
    text: '{vehicle} odišiel o {start}. Cesta trvala {duration}. O koľkej prišiel do cieľa?',
    types: ['mc'],
  },
  { id: 'trvanie', kind: 'trvanie', text: '{event} sa začal o {start} a skončil o {end}. Koľko minút trval?' },
];

interface Unit {
  name: string;
  /** Size in the smallest unit of its kind (mm² or cm³). */
  size: number;
  /** What students who convert like lengths (by 10) would think. */
  wrong: number;
}

const AREA: Unit[] = [
  { name: 'mm²', size: 1, wrong: 1 },
  { name: 'cm²', size: 100, wrong: 10 },
  { name: 'dm²', size: 10_000, wrong: 100 },
  { name: 'm²', size: 1_000_000, wrong: 1000 },
];
const VOLUME: Unit[] = [
  { name: 'cm³', size: 1, wrong: 1 },
  { name: 'ml', size: 1, wrong: 1 },
  { name: 'dm³', size: 1000, wrong: 10 },
  { name: 'l', size: 1000, wrong: 1000 },
  { name: 'm³', size: 1_000_000, wrong: 100 },
];

const VEHICLES = ['Autobus na výlet', 'Vlak do Košíc', 'Nočný autobus', 'Vlak do Bratislavy'];
/** Masculine, so „sa začal … trval“ agrees. */
const EVENTS = ['Film', 'Koncert', 'Zápas'];

/** „7.05“, „0.45“ */
const clock = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`;
};
/** „2 h 35 min“, „3 h“ */
const span = (minutes: number) => `${Math.floor(minutes / 60)} h` + (minutes % 60 ? ` ${minutes % 60} min` : '');

/** Four amounts of one kind, each in a different unit, with the same digits; one is clearly the largest (or smallest). */
function compare(rng: Rng, largest: boolean) {
  return retry(() => {
    const units = rng.shuffle(rng.chance(0.5) ? AREA : VOLUME.filter((u) => u.name !== 'ml')).slice(0, 4);
    const digits = rng.pick([12, 25, 36, 45, 48, 64, 75, 8, 3, 5]);
    const shown = units.map(() => clean(digits * 10 ** rng.int(-3, 3)));
    const values = shown.map((x, i) => clean(x * units[i].size));
    const wrong = shown.map((x, i) => clean(x * units[i].wrong));
    const pick = (xs: number[]) => xs.indexOf(largest ? Math.max(...xs) : Math.min(...xs));
    const best = pick(values);
    const ok =
      new Set(values).size === 4 &&
      shown.every((x) => x >= 0.001 && x <= 50_000) &&
      Math.max(...values) / Math.min(...values) <= 10_000 &&
      Math.max(...values) <= 100_000_000 &&
      // Converting by 10 like lengths would lead to another option.
      pick(wrong) !== best;
    return ok ? { units, shown, values, best } : null;
  });
}

export const jednotkyVPraxi: MathTemplate = {
  id: 'jednotky-v-praxi',
  title: 'Jednotky v praxi: porovnanie obsahov a objemov, obkladačky, čas',
  topic: 'jednotky',
  params:
    'porovnanie: 4 hodnoty s rovnakými ciframi v mm², cm², dm², m² alebo cm³, dm³, l, m³; obklad: stena 1,8–3,6 m × 1,2–2,4 m, obkladačky 10–30 cm, 6–25 kusov v balení; čas: odchod 5.00–23.55, cesta 1 h 5 min až 9 h 55 min; trvanie 65–235 minút',
  constraints:
    'porovnanie: najväčšia (najmenšia) hodnota je jediná a pri premene „po desiatkach“ ako pri dĺžkach by vyšla iná; obklad: obkladačky presne vyplnia stenu, balenia nevychádzajú celé; čas cez polnoc pri nočných spojoch',
  mistakes:
    'porovnanie: jednotky obsahu a objemu premieňané po 10; obklad: zaokrúhlenie nadol, počet obkladačiek namiesto balení; čas: zabudnutý prechod cez celú hodinu, časy odčítané ako desatinné čísla (21.10 − 19.45 = 165)',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'porovnaj': {
        const largest = rng.chance(0.6);
        const { units, shown, values, best } = compare(rng, largest);
        const options = shown.map((x, i) => `${fmtNum(x)} ${units[i].name}`);
        const base = units.some((u) => u.name === 'mm²') ? 'mm²' : 'cm³';
        return {
          prompt: fill(variant.text, { which: largest ? 'najväčšia' : 'najmenšia' }),
          correct: options[best],
          distractors: options.filter((_, i) => i !== best),
          explanation: `Premeníme všetky hodnoty na ${base}: ${options.map((o, i) => (units[i].name === base ? o : `${o} = ${fmtNum(values[i])} ${base}`)).join('; ')}. ${largest ? 'Najväčšia' : 'Najmenšia'} je ${options[best]}.`,
          commonMistake:
            base === 'mm²'
              ? 'Jednotky obsahu sa premieňajú po 100 (1 cm² = 100 mm², 1 m² = 100 dm²), nie po 10 ako jednotky dĺžky.'
              : 'Jednotky objemu sa premieňajú po 1 000 (1 dm³ = 1 000 cm³ = 1 l), nie po 10 ako jednotky dĺžky.',
          difficulty: 3,
        };
      }
      case 'obklad': {
        const { w, h, p, q, n } = retry(() => {
          const w = rng.pick([1.8, 2, 2.4, 2.5, 3, 3.6]);
          const h = rng.pick([1.2, 1.5, 1.8, 2, 2.4]);
          const [p, q] = rng.pick([
            [20, 20],
            [30, 30],
            [20, 25],
            [15, 15],
            [25, 25],
            [30, 20],
            [10, 20],
          ]);
          const n = rng.pick([6, 8, 10, 12, 15, 20, 25]);
          const across = Math.round(w * 100) / p;
          const up = Math.round(h * 100) / q;
          const tiles = across * up;
          return Number.isInteger(across) && Number.isInteger(up) && tiles % n !== 0 && tiles / n >= 2 && tiles / n <= 40 ? { w, h, p, q, n } : null;
        });
        const across = Math.round(w * 100) / p;
        const up = Math.round(h * 100) / q;
        const tiles = across * up;
        const packs = Math.ceil(tiles / n);
        return {
          prompt: fill(variant.text, { w: `${fmtNum(w)} m`, h: `${fmtNum(h)} m`, p: `${p} cm`, q: `${q} cm`, n }),
          correct: String(packs),
          distractors: [Math.floor(tiles / n), tiles, packs + 1, Math.ceil(tiles / n / 2)].filter((x) => x > 0 && x !== packs).map(String),
          explanation: `Rozmery steny v centimetroch: ${fmtNum(w * 100)} cm × ${fmtNum(h * 100)} cm. Počet obkladačiek na šírku: ${fmtNum(w * 100)} : ${p} = ${across}, na výšku: ${fmtNum(h * 100)} : ${q} = ${up}. Spolu ${across} · ${up} = ${tiles} obkladačiek. Počet balení: ${tiles} : ${n} = ${fmtNum(Math.round((tiles / n) * 100) / 100)} – treba zaokrúhliť nahor na ${packs}.`,
          commonMistake: `Balenia sa kupujú celé. Keby sme zaokrúhlili nadol na ${Math.floor(tiles / n)}, niekoľko obkladačiek by chýbalo.`,
          difficulty: 3,
        };
      }
      case 'koniec': {
        const night = rng.chance(0.35);
        const { start, duration } = retry(() => {
          const start = night ? rng.int(20 * 12, 23 * 12 + 11) * 5 : rng.int(5 * 12, 16 * 12) * 5;
          const duration = rng.int(night ? 4 * 12 : 13, night ? 9 * 12 : 5 * 12 + 11) * 5;
          // Most mistakes come from the minutes going past a full hour, so make them.
          return (start % 60) + (duration % 60) >= 60 && duration % 60 !== 0 ? { start, duration } : null;
        });
        const end = start + duration;
        const vehicle = night ? 'Nočný autobus' : rng.pick(VEHICLES.filter((v) => v !== 'Nočný autobus'));
        return {
          prompt: fill(variant.text, { vehicle, start: clock(start), duration: span(duration) }),
          correct: clock(end),
          distractors: [end - 60, end + 60, end - 10, end + 40, end - 40].map(clock).filter((t) => t !== clock(end)),
          explanation: `${clock(start)} + ${span(duration)}: najprv ${Math.floor(duration / 60)} h → ${clock(start + 60 * Math.floor(duration / 60))}, potom ${duration % 60} min → ${clock(end)}${end >= 1440 ? ' (už po polnoci, nasledujúci deň)' : ''}.`,
          commonMistake: 'Hodina má 60 minút, nie 100. Keď súčet minút prekročí 60, pripočítaj jednu hodinu a od minút odčítaj 60.',
          difficulty: 2,
        };
      }
      default: {
        const { start, minutes } = retry(() => {
          const start = rng.int(15 * 12, 22 * 12 + 11) * 5;
          const minutes = rng.int(13, 47) * 5;
          // The end's minutes are fewer than the start's, so the hour boundary matters.
          return (start + minutes) % 60 < start % 60 ? { start, minutes } : null;
        });
        const end = start + minutes;
        const event = rng.pick(EVENTS);
        const asNumber = (t: number) => Number(clock(t).replace('.', ''));
        const decimalTrap = asNumber(end) - asNumber(start) + (end >= 1440 ? 2400 : 0);
        return {
          prompt: fill(variant.text, { event, start: clock(start), end: clock(end) }),
          correct: String(minutes),
          distractors: [decimalTrap, minutes + 60, minutes - 60, Number(`${Math.floor(minutes / 60)}${String(minutes % 60).padStart(2, '0')}`)]
            .filter((x) => x > 0 && x !== minutes)
            .map(String),
          explanation: `Od ${clock(start)} do ${clock(start + 60 - (start % 60))} je ${60 - (start % 60)} minút, potom do ${clock(end)} ešte ${minutes - (60 - (start % 60))} minút. Spolu ${minutes} minút (${span(minutes)}).`,
          commonMistake: `Časy sa neodčítajú ako desatinné čísla: ${clock(end)} − ${clock(start)} nie je ${decimalTrap} minút. Počítaj po celú hodinu a potom zvyšok.`,
          difficulty: 2,
        };
      }
    }
  },
};

