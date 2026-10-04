import { fill, fmtNum, fmtUnit } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface KruhVariant extends Variant {
  asks: 'obvod' | 'obsah';
  given: 'polomer' | 'priemer';
  unit: 'cm' | 'm';
  min: number;
  max: number;
}

const VARIANTS: KruhVariant[] = [
  {
    id: 'koleso',
    text: 'Koleso bicykla má priemer {size}. Akú dráhu prejde, keď sa raz otočí? Počítaj s π = 3,14.',
    asks: 'obvod',
    given: 'priemer',
    unit: 'cm',
    min: 40,
    max: 70,
  },
  {
    id: 'kruh-obvod',
    text: 'Vypočítaj obvod kruhu s polomerom {size}. Počítaj s π = 3,14.',
    asks: 'obvod',
    given: 'polomer',
    unit: 'cm',
    min: 2,
    max: 20,
  },
  {
    id: 'stol',
    text: 'Okrúhly stôl má polomer {size}. Aký veľký je obsah jeho dosky? Počítaj s π = 3,14.',
    asks: 'obsah',
    given: 'polomer',
    unit: 'cm',
    min: 40,
    max: 70,
  },
  {
    id: 'zahon',
    text: 'Kruhový záhon má priemer {size}. Aký veľký je jeho obsah? Počítaj s π = 3,14.',
    asks: 'obsah',
    given: 'priemer',
    unit: 'm',
    min: 4,
    max: 10,
  },
];

/** π = 3,14: everything is computed in hundredths, so the results are exact. */
const times314 = (x: number) => Math.round(x * 314) / 100;

export const kruh: MathTemplate = {
  id: 'kruh',
  title: 'Obvod a obsah kruhu',
  topic: 'kruh',
  params: 'polomer alebo priemer (celé číslo, priemer párny); koleso 40–70 cm, stôl 40–70 cm, záhon 4–10 m, kruh 2–20 cm; π = 3,14',
  constraints: 'výsledok má najviac 2 desatinné miesta',
  mistakes: 'priemer použitý ako polomer; zabudnutá dvojka v 2πr; obsah namiesto obvodu a naopak',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const size = retry(() => {
      const s = rng.int(variant.min, variant.max);
      return variant.given === 'priemer' && s % 2 !== 0 ? null : s;
    });
    const r = variant.given === 'polomer' ? size : size / 2;
    const d = 2 * r;
    const u = variant.unit;
    const area = `${u}²`;

    if (variant.asks === 'obvod') {
      const o = times314(d);
      return {
        prompt: fill(variant.text, { size: fmtUnit(size, u) }),
        correct: fmtUnit(o, u),
        distractors: [fmtUnit(times314(r), u), fmtUnit(times314(2 * d), u), fmtUnit(times314(r * r), u), fmtUnit(times314(d * d), u)],
        explanation:
          variant.given === 'priemer'
            ? `Pri jednom otočení prejde koleso dĺžku svojho obvodu. o = π · d = 3,14 · ${d} = ${fmtNum(o)}. Odpoveď: ${fmtUnit(o, u)}.`
            : `o = 2 · π · r = 2 · 3,14 · ${r} = ${fmtNum(o)}. Odpoveď: ${fmtUnit(o, u)}.`,
        commonMistake:
          variant.given === 'priemer'
            ? 'Obvod je π · d, alebo 2 · π · r. Ak dosadíš priemer do 2 · π · r, vyjde dvojnásobok.'
            : 'Obvod kruhu je 2 · π · r. Bez dvojky vypočítaš len polovicu obvodu.',
        difficulty: 1,
        unit: u,
      };
    }
    const s = times314(r * r);
    return {
      prompt: fill(variant.text, { size: fmtUnit(size, u) }),
      correct: fmtUnit(s, area),
      distractors: [fmtUnit(times314(d * d), area), fmtUnit(times314(d), area), fmtUnit(times314(r), area), fmtUnit(times314(2 * r * r), area)],
      explanation:
        variant.given === 'priemer'
          ? `Polomer je polovica priemeru: r = ${d} : 2 = ${fmtNum(r)}. S = π · r² = 3,14 · ${fmtNum(r)} · ${fmtNum(r)} = ${fmtNum(s)}. Odpoveď: ${fmtUnit(s, area)}.`
          : `S = π · r² = 3,14 · ${r} · ${r} = ${fmtNum(s)}. Odpoveď: ${fmtUnit(s, area)}.`,
      commonMistake:
        variant.given === 'priemer'
          ? 'Do vzorca S = π · r² dosaď polomer, nie priemer. S priemerom vyjde štvornásobok.'
          : 'Obsah je π · r² – polomer treba umocniť na druhú. Vzorec 2 · π · r je obvod.',
      difficulty: variant.given === 'priemer' ? 2 : 1,
      unit: area,
    };
  },
};
