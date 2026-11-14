import { fmtMoney, fmtNum, fmtPercent, fmtUnit } from '../../format';
import { retry } from '../template';
import type { MathSet } from './set';

/**
 * The floor plan of a clubroom on a square grid: a rectangle with one rectangular corner cut out.
 * The tasks ask for the floor area, the length of a strip around all walls and the price of a
 * carpet with a discount.
 */
export const klubovna: MathSet = {
  id: 'zadanie-klubovna',
  title: 'Klubovňa',
  about: 'pôdorys miestnosti v štvorcovej sieti',
  params: 'miestnosť 5–8 × 4–6 m s vyrezaným rohom 1–3 × 1–3 m; koberec 12–24 € za m²; zľava 10–20 % pri nákupe nad 200 €',
  constraints: 'štvorček siete zodpovedá 1 m; cena koberca pred zľavou je vždy vyššia ako 200 € a po zľave vychádza v celých eurách',
  mistakes:
    'plocha: celý obdĺžnik bez odčítania rohu, obvod namiesto obsahu; páska: odčítané strany vyrezaného rohu, len obvod bez dvoch strán, obsah; koberec: cena bez zľavy, zľava z plochy celého obdĺžnika, len výška zľavy',
  tasks: [
    { topic: 'trojuholniky', title: 'plocha podlahy' },
    { topic: 'trojuholniky', title: 'dĺžka pásky okolo stien' },
    { topic: 'percenta', title: 'cena koberca so zľavou' },
  ],
  build(rng) {
    const { w, h, a, b, price, discount } = retry(() => {
      const [w, h] = [rng.int(5, 8), rng.int(4, 6)];
      const [a, b] = [rng.int(1, 3), rng.int(1, 3)];
      const price = rng.pick([12, 14, 15, 16, 18, 20, 24]);
      const discount = rng.pick([10, 15, 20]);
      const area = w * h - a * b;
      return a <= w - 3 && b <= h - 2 && area * price > 200 && (area * price * (100 - discount)) % 100 === 0 ? { w, h, a, b, price, discount } : null;
    });
    // Which corner is cut out; the polygon goes clockwise from the top left, one square in from the edge of the grid.
    const corner = rng.int(0, 3);
    const [l, t, r, d] = [1, 1, 1 + w, 1 + h];
    const outlines: [number, number][][] = [
      [[l + a, t], [r, t], [r, d], [l, d], [l, t + b], [l + a, t + b]],
      [[l, t], [r - a, t], [r - a, t + b], [r, t + b], [r, d], [l, d]],
      [[l, t], [r, t], [r, d - b], [r - a, d - b], [r - a, d], [l, d]],
      [[l, t], [r, t], [r, d], [l + a, d], [l + a, d - b], [l, d - b]],
    ];
    const area = w * h - a * b;
    const perimeter = 2 * (w + h);
    const full = area * price;
    const paid = (full * (100 - discount)) / 100;

    const m2 = (x: number) => fmtUnit(x, 'm²');
    const m = (x: number) => fmtUnit(x, 'm');
    const num = (x: number) => fmtNum(x);
    return {
      body: ['Na obrázku je pôdorys školskej klubovne nakreslený v štvorcovej sieti. Strana jedného štvorčeka zodpovedá v skutočnosti 1 m.'],
      grid: { cols: w + 2, rows: h + 2, cells: [], polygon: outlines[corner] },
      tasks: [
        {
          prompt: 'Akú plochu má podlaha klubovne?',
          correct: m2(area),
          distractors: [w * h, perimeter, w * h + a * b, area - a * b, area + 2, area - 1].filter((x) => x > 0 && x !== area).map(m2),
          explanation: `Klubovňu doplníme na obdĺžnik ${w} m × ${h} m s plochou ${w} · ${h} = ${w * h} m². Chýba z neho roh ${a} m × ${b} m, teda ${a} · ${b} = ${a * b} m². Plocha podlahy: ${w * h} − ${a * b} = ${area} m².`,
          commonMistake: `${w * h} m² je plocha celého obdĺžnika – vyrezaný roh (${a * b} m²) do klubovne nepatrí. Môžeš tiež spočítať štvorčeky vnútri pôdorysu.`,
          difficulty: 2,
          unit: 'm²',
        },
        {
          prompt: 'Pod stropom chcú po všetkých stenách klubovne nalepiť ozdobnú pásku. Koľko metrov pásky potrebujú?',
          correct: m(perimeter),
          distractors: [perimeter - a - b, perimeter - 2 * (a + b), area, w + h, perimeter + a + b, perimeter + 2].filter((x) => x > 0 && x !== perimeter).map(m),
          explanation:
            `Páska vedie po celom obvode. Sčítame všetkých šesť stien: vodorovné merajú spolu ${w} + ${w - a} + ${a} = ${2 * w} m, zvislé ${h} + ${h - b} + ${b} = ${2 * h} m. ` +
            `Obvod je ${2 * w} + ${2 * h} = ${perimeter} m – rovnako ako obvod celého obdĺžnika ${w} m × ${h} m, lebo steny vo vyrezanom rohu sú rovnako dlhé ako tie, ktoré nahradili.`,
          commonMistake: `Vyrezaný roh obvod neskracuje: namiesto dvoch úsekov ${a} m a ${b} m tam stoja dve steny s rovnakými dĺžkami. Spočítaj všetkých šesť stien.`,
          difficulty: 2,
          unit: 'm',
        },
        {
          prompt: `Na celú podlahu klubovne položia koberec, ktorý stojí ${fmtMoney(price)} za 1 m². Pri nákupe nad 200 € dá predajca zľavu ${fmtPercent(discount)} z celej sumy. Koľko eur zaplatia za koberec?`,
          correct: fmtMoney(paid),
          distractors: [full, (w * h * price * (100 - discount)) / 100, (full * discount) / 100, full - discount, paid + 10, paid - 20].filter((x) => x > 0 && x !== paid).map(fmtMoney),
          explanation:
            `Plocha podlahy je ${w} · ${h} − ${a} · ${b} = ${area} m². Koberec stojí ${area} · ${num(price)} = ${fmtMoney(full)}, čo je viac ako 200 €, preto platí zľava. ` +
            `Po zľave ${fmtPercent(discount)} zaplatia ${num(100 - discount)} % sumy: ${num(full)} · ${num((100 - discount) / 100)} = ${fmtMoney(paid)}.`,
          commonMistake: `${fmtMoney(full)} je cena bez zľavy. Najprv over, či nákup prekročil 200 €, a potom zo sumy odpočítaj ${fmtPercent(discount)}.`,
          difficulty: 3,
          unit: '€',
        },
      ],
    };
  },
};
