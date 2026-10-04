import { fill, fmtNum, fmtUnit } from '../../format';
import { ROUNDING_PLACES } from '../../forms';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface RoundingVariant extends Variant {
  unit?: string;
}

const VARIANTS: RoundingVariant[] = [
  { id: 'zaokruhli', text: 'Zaokrúhli číslo {x} na {place}.' },
  { id: 'ake-cislo', text: 'Aké číslo dostaneš, keď číslo {x} zaokrúhliš na {place}?' },
  { id: 'tachometer', text: 'Na počítadle kilometrov bicykla je údaj {x}. Zaokrúhli ho na {place}.', unit: 'km' },
];

/** Places, with the step in thousandths (the number is kept as an integer number of thousandths). */
const PLACES: { key: keyof typeof ROUNDING_PLACES; step: number; decimals: number }[] = [
  { key: 'tisicky', step: 1_000_000, decimals: 0 },
  { key: 'stovky', step: 100_000, decimals: 0 },
  { key: 'desiatky', step: 10_000, decimals: 0 },
  { key: 'jednotky', step: 1_000, decimals: 0 },
  { key: 'desatiny', step: 100, decimals: 1 },
  { key: 'stotiny', step: 10, decimals: 2 },
];

/** Round half up, in thousandths. */
function roundTo(thousandths: number, step: number): number {
  const q = Math.floor(thousandths / step);
  const r = thousandths % step;
  return (r * 2 >= step ? q + 1 : q) * step;
}

export const zaokruhlovanie: MathTemplate = {
  id: 'zaokruhlovanie',
  title: 'Zaokrúhľovanie',
  topic: 'desatinne-cisla',
  params: 'číslo 1 000 – 9 999 s tromi desatinnými miestami; zaokrúhľuje sa na tisícky, stovky, desiatky, jednotky, desatiny alebo stotiny',
  constraints: 'posledná cifra nie je 0 a číslo nie je už zaokrúhlené na dané miesto',
  mistakes: 'odseknutie namiesto zaokrúhlenia; zaokrúhlenie vždy nahor; zaokrúhlenie na susedné miesto',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { x, placeIndex } = retry(() => {
      const x = rng.int(1_000_001, 9_999_999);
      const placeIndex = rng.int(0, PLACES.length - 1);
      if (x % 10 === 0 || x % PLACES[placeIndex].step === 0) return null;
      return { x, placeIndex };
    });
    const place = PLACES[placeIndex];
    const show = (thousandths: number, decimals: number) =>
      variant.unit ? fmtUnit(thousandths / 1000, variant.unit, decimals) : fmtNum(thousandths / 1000, decimals);

    const rounded = roundTo(x, place.step);
    const down = Math.floor(x / place.step) * place.step;
    const up = down + place.step;
    const finer = PLACES[placeIndex + 1];
    const coarser = PLACES[placeIndex - 1];
    // [value in thousandths, decimals]; values equal to the answer (e.g. 7 188,40 vs 7 188,4) are dropped.
    const candidates = (
      [
        [rounded === down ? up : down, place.decimals],
        finer ? [roundTo(x, finer.step), finer.decimals] : null,
        coarser ? [roundTo(x, coarser.step), coarser.decimals] : null,
        [rounded + place.step, place.decimals],
        [rounded - place.step, place.decimals],
        [rounded + 2 * place.step, place.decimals],
        [rounded - 2 * place.step, place.decimals],
        // "forgot to round": just the whole-number part
        [Math.floor(x / 1000) * 1000, 0],
        [rounded + 3 * place.step, place.decimals],
      ] as ([number, number] | null)[]
    )
      .filter((c): c is [number, number] => c !== null && c[0] > 0 && c[0] !== rounded)
      .map(([v, d]) => show(v, d));

    const digit = Math.floor((x % place.step) / (place.step / 10));
    const direction = digit >= 5 ? 'Je to 5 alebo viac, preto zaokrúhľuješ nahor' : 'Je menšia ako 5, preto zaokrúhľuješ nadol';
    return {
      prompt: fill(variant.text, { x: show(x, 3), place: ROUNDING_PLACES[place.key] }),
      correct: show(rounded, place.decimals),
      distractors: candidates,
      explanation: `Rozhoduje prvá cifra za miestom, na ktoré zaokrúhľuješ: ${digit}. ${direction}: ${show(rounded, place.decimals)}.`,
      commonMistake: 'Zaokrúhľovanie nie je odseknutie čísla. Ak je prvá cifra za daným miestom 5 alebo viac, zaokrúhli nahor.',
      difficulty: place.decimals > 0 ? 2 : 1,
      unit: variant.unit,
    };
  },
};
