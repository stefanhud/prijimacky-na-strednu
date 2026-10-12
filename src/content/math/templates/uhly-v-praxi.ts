import { fill, fmtNum } from '../../format';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Angles in two steps (T9 2023–2026): the angle between the hands of a clock, how far a hand
 * turns, an isosceles trapezoid from one angle, and an isosceles triangle from an exterior angle.
 */
interface AngleVariant extends Variant {
  kind: 'hodiny' | 'otocenie' | 'lichobeznik' | 'vonkajsi';
}

const VARIANTS: AngleVariant[] = [
  {
    id: 'hodiny',
    kind: 'hodiny',
    text: 'Aký veľký je menší z uhlov, ktoré zvierajú hodinová a minútová ručička hodín o {time}?',
  },
  {
    id: 'otocenie',
    kind: 'otocenie',
    text: 'O koľko stupňov sa otočí {hand} ručička hodín od {from} do {to} toho istého dňa?',
  },
  {
    id: 'lichobeznik',
    kind: 'lichobeznik',
    text: 'V rovnoramennom lichobežníku ABCD so základňami AB a CD má vnútorný uhol pri vrchole A veľkosť {a}. Akú veľkosť má vnútorný uhol pri vrchole {ask}?',
  },
  {
    id: 'vonkajsi',
    kind: 'vonkajsi',
    text: 'V rovnoramennom trojuholníku ABC so základňou AB má vonkajší uhol pri vrchole {at} veľkosť {e}. Akú veľkosť má vnútorný uhol pri vrchole {ask}?',
  },
];

/** Angles without a space before the degree sign: 63°, 72,5° (as in the other angle templates). */
const deg = (x: number) => `${fmtNum(x)}°`;
/** „7.20“, „12.05“ */
const clock = (h: number, m: number) => `${h}.${String(m).padStart(2, '0')}`;

export const uhlyVPraxi: MathTemplate = {
  id: 'uhly-v-praxi',
  title: 'Uhly v praxi: ručičky hodín, rovnoramenný lichobežník a trojuholník',
  topic: 'uhly',
  params:
    'hodiny: čas h.mm, minúty po 5, hodiny 1–12; otočenie: od 1 h do 5 h 40 min; lichobežník: uhol pri A 40°–85°; trojuholník: vonkajší uhol 100°–170° pri C alebo 95°–175° pri A',
  constraints: 'pri hodinách je výsledok menší z dvoch uhlov (najviac 180°); uhly v trojuholníku sú kladné a celé alebo x,5',
  mistakes:
    'hodiny: hodinová ručička stojí na celej hodine, väčší z uhlov; otočenie: hodinová ručička rýchlosťou minútovej (6° za minútu); lichobežník: všetky uhly rovnaké, uhol ako v trojuholníku; vonkajší uhol: zamenený s vnútorným, zabudnuté delenie dvomi',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    switch (variant.kind) {
      case 'hodiny': {
        const { h, m, angle } = retry(() => {
          const h = rng.int(1, 12);
          const m = rng.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55, 30]);
          const raw = Math.abs(30 * (h % 12) - 5.5 * m);
          const angle = Math.min(raw, 360 - raw);
          return angle > 10 && angle < 175 ? { h, m, angle } : null;
        });
        const naive = Math.min(Math.abs(30 * (h % 12) - 6 * m), 360 - Math.abs(30 * (h % 12) - 6 * m));
        const hourPos = 30 * (h % 12) + 0.5 * m;
        return {
          prompt: fill(variant.text, { time: clock(h, m) }),
          correct: deg(angle),
          distractors: [naive, 360 - angle, angle + 15, Math.abs(angle - 15), angle + 30].filter((x) => x > 0 && x !== angle).map(deg),
          explanation: `Minútová ručička sa za minútu otočí o 6°, hodinová o 0,5°. O ${clock(h, m)} je minútová ručička ${m} · 6° = ${6 * m}° od čísla 12, hodinová ${h % 12} · 30° + ${m} · 0,5° = ${deg(hourPos)}. Rozdiel je ${deg(Math.abs(hourPos - 6 * m))}${Math.abs(hourPos - 6 * m) > 180 ? `, menší uhol je 360° − ${deg(Math.abs(hourPos - 6 * m))} = ${deg(angle)}` : ''}.`,
          commonMistake: `Hodinová ručička nestojí presne na čísle ${h} – za ${m} minút sa posunie o ${m} · 0,5° = ${deg(0.5 * m)} ďalej.`,
          difficulty: 3,
        };
      }
      case 'otocenie': {
        const hourHand = rng.chance(0.5);
        const { h1, m1, minutes } = retry(() => {
          const h1 = rng.int(7, 13);
          const m1 = rng.pick([0, 10, 15, 20, 30, 40, 45, 50]);
          const minutes = rng.int(6, 34) * 10;
          return h1 * 60 + m1 + minutes <= 22 * 60 ? { h1, m1, minutes } : null;
        });
        const end = h1 * 60 + m1 + minutes;
        const angle = (hourHand ? 0.5 : 6) * minutes;
        const span = `${Math.floor(minutes / 60)} h` + (minutes % 60 ? ` ${minutes % 60} min` : '');
        return {
          prompt: fill(variant.text, { hand: hourHand ? 'hodinová' : 'minútová', from: clock(h1, m1), to: clock(Math.floor(end / 60), end % 60) }),
          correct: deg(angle),
          distractors: (hourHand ? [6 * minutes, minutes, angle + 30, 2 * angle, angle + 15] : [0.5 * minutes, minutes, angle - 60, angle + 60, angle / 2])
            .filter((x) => x > 0 && x !== angle)
            .map(deg),
          explanation: `Od ${clock(h1, m1)} do ${clock(Math.floor(end / 60), end % 60)} uplynie ${span} = ${minutes} minút. ${hourHand ? 'Hodinová ručička prejde 360° za 12 hodín, teda 30° za hodinu a 0,5° za minútu' : 'Minútová ručička prejde 360° za 60 minút, teda 6° za minútu'}: ${minutes} · ${hourHand ? '0,5°' : '6°'} = ${deg(angle)}.`,
          commonMistake: hourHand
            ? 'Hodinová ručička je pomalá: za hodinu sa otočí len o 30°, za minútu o 0,5°.'
            : 'Minútová ručička obehne celý ciferník (360°) za každú hodinu – za minútu sa otočí o 6°.',
          difficulty: 2,
        };
      }
      case 'lichobeznik': {
        const a = rng.int(8, 17) * 5;
        const ask = rng.pick(['B', 'C', 'D']);
        const answer = ask === 'B' ? a : 180 - a;
        return {
          prompt: fill(variant.text, { a: deg(a), ask }),
          correct: deg(answer),
          distractors: [ask === 'B' ? 180 - a : a, 180 - 2 * a, 90 - a / 2, 90 + a / 2, answer + 10, answer - 10].filter((x) => x > 0 && x !== answer).map(deg),
          explanation:
            `V rovnoramennom lichobežníku sú zhodné uhly pri tej istej základni: pri A a B majú ${deg(a)}, pri C a D majú navzájom rovnakú veľkosť. ` +
            `Uhly pri jednom ramene (A a D, B a C) majú spolu 180°, lebo základne sú rovnobežné, teda uhly pri C a D majú 180° − ${deg(a)} = ${deg(180 - a)}. Uhol pri vrchole ${ask} má ${deg(answer)}.`,
          commonMistake: 'Zhodné sú uhly pri tej istej základni (A a B, C a D). Uhly pri jednom ramene sa dopĺňajú do 180°.',
          difficulty: 2,
        };
      }
      default: {
        // Exterior angle at C (between the legs) or at A (at the base).
        const atC = rng.chance(0.5);
        const e = atC ? rng.int(10, 34) * 5 : rng.int(19, 35) * 5;
        const gamma = atC ? 180 - e : 180 - 2 * (180 - e);
        const alpha = (180 - gamma) / 2;
        const ask = atC ? rng.pick(['A', 'B']) : 'C';
        const answer = atC ? alpha : gamma;
        return {
          prompt: fill(variant.text, { at: atC ? 'C' : 'A', e: deg(e), ask }),
          correct: deg(answer),
          distractors: (atC ? [180 - e, e, (180 - e) / 2, 180 - e / 2, answer + 10] : [180 - e, e - 90, e, e / 2, answer + 10])
            .filter((x) => x > 0 && x !== answer)
            .map(deg),
          explanation: atC
            ? `Vnútorný uhol pri C je 180° − ${deg(e)} = ${deg(gamma)}. Uhly pri základni sú zhodné, spolu majú 180° − ${deg(gamma)} = ${deg(180 - gamma)}, teda každý ${deg(alpha)}.`
            : `Vnútorný uhol pri A je 180° − ${deg(e)} = ${deg(alpha)}. Rovnako veľký je uhol pri B (uhly pri základni sú zhodné). Uhol pri C je 180° − 2 · ${deg(alpha)} = ${deg(gamma)}.`,
          commonMistake: 'Vonkajší uhol leží vedľa vnútorného – spolu majú 180°. Najprv z neho vypočítaj vnútorný uhol.',
          difficulty: 3,
        };
      }
    }
  },
};
