import { fmtNum, fmtUnit } from '../../format';
import { front, planGrid, randomPlan } from '../templates/stavby-z-kociek';
import type { MathSet } from './set';

/**
 * One cube building, three questions: its volume, the number of squares in the view from the front
 * and the cubes missing to a cuboid. The plan is drawn like in `stavby-z-kociek`, with the arrow of
 * the front view.
 */
export const stavba: MathSet = {
  id: 'zadanie-stavba',
  title: 'Stavba z kociek',
  about: 'plán stavby s počtom kociek na každom mieste',
  params: 'plán 2–4 × 2–3 štvorčeky, na každom 0–4 kocky (spolu 6–30); hrana kocky 2, 3, 4 alebo 5 cm',
  constraints: 'v každom riadku aj stĺpci plánu stojí aspoň jedna kocka; stavba nie je kváder (na kváder treba aspoň jednu kocku pridať)',
  mistakes:
    'objem: počet kociek krát hrana alebo krát obsah steny, objem jednej kocky; pohľad: súčet všetkých kociek, počet štvorčekov plánu, len predný rad; kváder: počet kociek celého kvádra, doplnenie len do výšky jednotlivých radov',
  tasks: [
    { topic: 'telesa', title: 'objem stavby' },
    { topic: 'telesa', title: 'pohľad spredu' },
    { topic: 'telesa', title: 'doplnenie na kváder' },
  ],
  build(rng) {
    // A plan that is not a cuboid yet: at least one cube is missing.
    let h = randomPlan(rng, 2);
    while (h.flat().every((x) => x === h[0][0])) h = randomPlan(rng, 2);
    const edge = rng.pick([2, 3, 4, 5]);
    const [w, d] = [h[0].length, h.length];
    const all = h.flat();
    const total = all.reduce((s, x) => s + x, 0);
    const cells = all.filter((x) => x > 0).length;
    const top = Math.max(...all);
    const view = front(h);
    const seen = view.reduce((s, x) => s + x, 0);
    const box = w * d * top;
    const missing = box - total;
    const volume = total * edge ** 3;

    const cm3 = (x: number) => fmtUnit(x, 'cm³');
    const num = (x: number) => fmtNum(x);
    return {
      body: [
        `Na obrázku je plán stavby z rovnakých kociek s hranou ${fmtUnit(edge, 'cm')}. Číslo v štvorčeku udáva, koľko kociek stojí na tom mieste na sebe. Šípka ukazuje, odkiaľ sa na stavbu pozeráme spredu.`,
      ],
      grid: planGrid(h, 'spredu'),
      tasks: [
        {
          prompt: 'Aký objem má celá stavba?',
          correct: cm3(volume),
          distractors: [total * edge, total * edge * edge, edge ** 3, cells * edge ** 3, volume + edge ** 3, total * 6 * edge * edge].filter((x) => x !== volume).map(cm3),
          explanation: `Stavba má ${all.filter((x) => x > 0).join(' + ')} = ${total} kociek. Jedna kocka má objem ${edge} · ${edge} · ${edge} = ${edge ** 3} cm³, celá stavba ${total} · ${edge ** 3} = ${num(volume)} cm³.`,
          commonMistake: `Objem kocky je hrana krát hrana krát hrana (${edge ** 3} cm³), nie hrana krát počet kociek. A kociek je ${total} – číslo v štvorčeku hovorí, koľko ich stojí na sebe.`,
          difficulty: 2,
          unit: 'cm³',
        },
        {
          prompt: 'Koľko štvorčekov bude mať pohľad na stavbu spredu?',
          correct: num(seen),
          distractors: [total, cells, h[d - 1].reduce((s, x) => s + x, 0), w * top, seen + 1, seen - 1, seen + 2].filter((x) => x > 0 && x !== seen).map(num),
          explanation: `Spredu vidíme v každom stĺpci plánu toľko štvorčekov, koľko kociek má najvyššia veža v ňom: ${view.join(', ')}. Spolu ${view.join(' + ')} = ${seen}.`,
          commonMistake: 'Kocky za sebou sa prekrývajú: v jednom stĺpci vidíme len najvyššiu vežu, nie súčet všetkých kociek ani len predný rad.',
          difficulty: 2,
        },
        {
          prompt: 'Najmenej koľko kociek treba k stavbe pridať, aby vznikol kváder? Žiadnu kocku zo stavby neodoberáme.',
          correct: num(missing),
          distractors: [box, box - cells, top * cells - total, w * d - cells, missing + 1, missing - 1, missing + 2].filter((x) => x > 0 && x !== missing).map(num),
          explanation: `Najmenší kváder, ktorý stavbu obsiahne, má podstavu ako celý plán (${w} × ${d}) a výšku ako najvyššia veža (${top}): ${w} · ${d} · ${top} = ${box} kociek. Stavba ich už má ${total}, preto treba pridať ${box} − ${total} = ${missing}.`,
          commonMistake: 'Výsledný kváder musí byť vysoký ako najvyššia veža – kocky z nej neodoberáme. Od jeho počtu kociek odčítaj tie, ktoré už v stavbe sú.',
          difficulty: 3,
        },
      ],
    };
  },
};
