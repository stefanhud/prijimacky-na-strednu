import { joinList } from '../../format';
import type { GridCell, GridFigure } from '../../types';
import type { Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

/**
 * Cube nets (T9 2024): which face lies opposite which, the number on a die's face, and which corner
 * points meet when the net is folded. The nets are the eleven shapes that fold into a cube, turned
 * and mirrored at random; where each face and corner ends up is found by folding the net in code.
 */
interface NetVariant extends Variant {
  kind: 'oproti' | 'par' | 'kocka' | 'body';
}

const INTRO = 'Na obrázku je sieť kocky.';

const VARIANTS: NetVariant[] = [
  { id: 'oproti', kind: 'oproti', text: `${INTRO} Keď z nej poskladáme kocku, ktorá stena bude oproti stene {face}?` },
  { id: 'oproti-dole', kind: 'oproti', text: `${INTRO} Kocku poskladáme a položíme na stôl stenou {face}. Ktorá stena bude hore?` },
  { id: 'par', kind: 'par', text: `${INTRO} Ktoré dve steny budú na poskladanej kocke oproti sebe?`, types: ['mc'] },
  {
    id: 'kocka',
    kind: 'kocka',
    text: `Na obrázku je sieť hracej kocky. Súčet bodiek na každých dvoch protiľahlých stenách je 7. Koľko bodiek patrí na stenu s otáznikom?`,
  },
  { id: 'body', kind: 'body', text: `${INTRO} Keď z nej poskladáme kocku, ktorý z bodov {others} sa stretne s bodom {point} v jednom vrchole kocky?` },
];

/** The eleven cube nets, '#' = a face. */
const NETS = [
  ['.#..', '####', '.#..'],
  ['#...', '####', '#...'],
  ['#...', '####', '.#..'],
  ['#...', '####', '..#.'],
  ['#...', '####', '...#'],
  ['.#..', '####', '..#.'],
  ['##..', '.###', '.#..'],
  ['##..', '.###', '..#.'],
  ['##..', '.###', '...#'],
  ['##..', '.##.', '..##'],
  ['###..', '..###'],
];

type Vec = [number, number, number];
const neg = (v: Vec): Vec => [-v[0], -v[1], -v[2]];
const vkey = (v: Vec) => v.map((x) => x + 0).join(',');

/**
 * Where a face of the net lies on the cube: its outward normal `n`, and the directions on the cube
 * of the net's right (`r`) and down (`d`). The first face is the bottom; a neighbour folds up over
 * the shared edge.
 */
interface Frame {
  n: Vec;
  r: Vec;
  d: Vec;
}

const ckey = ([x, y]: GridCell) => `${x},${y}`;

export function foldNet(cells: GridCell[]): Map<string, Frame> {
  const has = new Set(cells.map(ckey));
  const frames = new Map<string, Frame>([[ckey(cells[0]), { n: [0, 0, -1], r: [1, 0, 0], d: [0, 1, 0] }]]);
  const queue = [cells[0]];
  while (queue.length) {
    const [x, y] = queue.shift()!;
    const f = frames.get(ckey([x, y]))!;
    const next: [number, number, Frame][] = [
      [1, 0, { n: f.r, r: neg(f.n), d: f.d }],
      [-1, 0, { n: neg(f.r), r: f.n, d: f.d }],
      [0, 1, { n: f.d, r: f.r, d: neg(f.n) }],
      [0, -1, { n: neg(f.d), r: f.r, d: f.n }],
    ];
    for (const [dx, dy, frame] of next) {
      const c: GridCell = [x + dx, y + dy];
      if (has.has(ckey(c)) && !frames.has(ckey(c))) {
        frames.set(ckey(c), frame);
        queue.push(c);
      }
    }
  }
  return frames;
}

/** The cube vertex at corner [sx, sy] (0 or 1) of a face – coordinates ±0,5 around the centre. */
function corner(f: Frame, sx: number, sy: number): string {
  const v = [0, 1, 2].map((i) => 0.5 * f.n[i] + (sx - 0.5) * f.r[i] + (sy - 0.5) * f.d[i]) as Vec;
  return vkey(v);
}

/** A net from the list, turned by a quarter turn `turns` times and maybe mirrored, at [1, 1]. */
function placeNet(rows: string[], turns: number, mirror: boolean): GridCell[] {
  let cells: GridCell[] = rows.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === '#' ? [[x, y] as GridCell] : [])));
  if (mirror) cells = cells.map(([x, y]) => [-x, y]);
  for (let t = 0; t < turns; t++) cells = cells.map(([x, y]) => [-y, x]);
  const minX = Math.min(...cells.map(([x]) => x));
  const minY = Math.min(...cells.map(([, y]) => y));
  return cells.map(([x, y]) => [x - minX + 1, y - minY + 1] as GridCell).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

function randomNet(rng: Rng): { cells: GridCell[]; cols: number; rows: number } {
  return retry(() => {
    const cells = placeNet(rng.pick(NETS), rng.int(0, 3), rng.chance(0.5));
    const cols = Math.max(...cells.map(([x]) => x)) + 2;
    const rows = Math.max(...cells.map(([, y]) => y)) + 2;
    // Wider than tall, so the drawing stays small on a phone.
    return cols >= rows ? { cells, cols, rows } : null;
  });
}

const FACE_LETTERS = ['K', 'L', 'M', 'N', 'R', 'S'];
const POINT_LETTERS = ['K', 'L', 'M', 'N'];
const face = (letter: string) => `stena ${letter}`;

export const sietKocky: MathTemplate = {
  id: 'siet-kocky',
  title: 'Sieť kocky: protiľahlé steny, hracia kocka, vrcholy',
  topic: 'telesa',
  params: '11 sietí kocky, náhodne otočené a prevrátené; steny označené písmenami K, L, M, N, R, S alebo číslami hracej kocky; pri vrcholoch bod P a štyri ďalšie body',
  constraints:
    'čo bude kde, zistí kód poskladaním siete (každá stena dostane svoju polohu na kocke); pri hracej kocke je vždy vidno číslo na stene oproti otázniku; pri bodoch sa s bodom P stretne práve jeden z ponúknutých bodov',
  mistakes: 'stena susedná namiesto protiľahlej; pri hracej kocke číslo na susednej stene; bod, ktorý je blízko bodu P v sieti, ale po zložení leží v inom vrchole',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const { cells, cols, rows } = randomNet(rng);
    const frames = foldNet(cells);
    const normal = (c: GridCell) => vkey(frames.get(ckey(c))!.n);
    const opposite = (c: GridCell) => cells.find((o) => normal(o) === vkey(neg(frames.get(ckey(c))!.n)))!;
    const grid: GridFigure = { cols, rows, cells, outlined: true };

    if (variant.kind === 'body') {
      // Every grid point of the net and the cube vertex it becomes.
      const points = new Map<string, { at: [number, number]; vertex: string }>();
      for (const c of cells) {
        const f = frames.get(ckey(c))!;
        for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const at: [number, number] = [c[0] + sx, c[1] + sy];
          points.set(ckey(at), { at, vertex: corner(f, sx, sy) });
        }
      }
      const all = [...points.values()];
      const { p, q, others } = retry(() => {
        const p = rng.pick(all);
        const meet = all.filter((o) => o !== p && o.vertex === p.vertex);
        if (!meet.length) return null;
        const q = rng.pick(meet);
        const rest = rng.shuffle(all.filter((o) => o.vertex !== p.vertex));
        // Points apart from each other, so their letters don't overlap.
        const apart = (a: [number, number], list: { at: [number, number] }[]) => list.every((o) => Math.abs(o.at[0] - a[0]) + Math.abs(o.at[1] - a[1]) >= 2);
        const chosen: typeof rest = [];
        for (const o of rest) if (chosen.length < 3 && apart(o.at, [p, q, ...chosen])) chosen.push(o);
        return chosen.length === 3 && apart(q.at, [p]) ? { p, q, others: chosen } : null;
      });
      const named = rng.shuffle([q, ...others]).map((o, i) => ({ ...o, label: POINT_LETTERS[i] }));
      const answer = named.find((o) => o === q || o.vertex === q.vertex)!.label;
      grid.points = [{ at: p.at, label: 'P' }, ...named.map((o) => ({ at: o.at, label: o.label }))];
      const letters = named.map((o) => o.label);
      return {
        prompt: variant.text.replace('{others}', joinList(letters, 'alebo')).replace('{point}', 'P'),
        correct: type === 'mc' ? `bod ${answer}` : answer,
        distractors: letters.filter((l) => l !== answer).map((l) => `bod ${l}`),
        explanation: `Keď sieť zložíme, body P a ${answer} skončia v tom istom vrchole kocky – v každom vrchole sa stretnú tri steny a ich rohy sa spoja. Body ${joinList(letters.filter((l) => l !== answer))} ležia v iných vrcholoch.`,
        commonMistake: 'Body, ktoré sú v sieti blízko seba, sa nemusia stretnúť. Poskladaj kocku v duchu: zvoľ si jednu stenu ako dno a ostatné steny k nej postupne prihýbaj.',
        difficulty: 3,
        answerKind: 'text',
        acceptedAnswers: [`bod ${answer}`],
        grid,
      };
    }

    if (variant.kind === 'kocka') {
      // Numbers 1–6 so that opposite faces add up to 7; the question mark sits on one face.
      const pairs = rng.shuffle([[1, 6], [2, 5], [3, 4]].map((p) => rng.shuffle(p)));
      const number = new Map<string, number>();
      const done = new Set<string>();
      let i = 0;
      for (const c of cells) {
        if (done.has(ckey(c))) continue;
        const o = opposite(c);
        number.set(ckey(c), pairs[i][0]);
        number.set(ckey(o), pairs[i][1]);
        done.add(ckey(c)).add(ckey(o));
        i++;
      }
      const ask = rng.pick(cells);
      const across = opposite(ask);
      // Shown: the face opposite the question mark, and two more faces.
      const shown = [across, ...rng.shuffle(cells.filter((c) => c !== ask && c !== across)).slice(0, 2)];
      grid.labels = [{ cell: ask, text: '?' }, ...shown.map((c) => ({ cell: c, text: String(number.get(ckey(c))) }))];
      const answer = number.get(ckey(ask))!;
      const neighbours = shown.slice(1).map((c) => 7 - number.get(ckey(c))!);
      const seen = number.get(ckey(across))!;
      return {
        prompt: variant.text,
        correct: String(answer),
        distractors: [...neighbours, seen, ...rng.shuffle([1, 2, 3, 4, 5, 6])].filter((x) => x !== answer).map(String),
        explanation: `Po poskladaní bude oproti stene s otáznikom stena s číslom ${seen}. Spolu majú 7 bodiek, preto na stene s otáznikom je 7 − ${seen} = ${answer}.`,
        commonMistake: 'Číslo treba dopočítať od steny, ktorá bude oproti otázniku, nie od steny, ktorá s ním v sieti susedí.',
        difficulty: 2,
        grid,
      };
    }

    const letters = rng.shuffle(FACE_LETTERS);
    const letterOf = new Map(cells.map((c, i) => [ckey(c), letters[i]]));
    grid.labels = cells.map((c) => ({ cell: c, text: letterOf.get(ckey(c))! }));
    const pairs = cells.map((c) => [letterOf.get(ckey(c))!, letterOf.get(ckey(opposite(c)))!] as const);

    if (variant.kind === 'par') {
      const [a, b] = rng.pick(pairs);
      const pairText = (x: string, y: string) => `${x} a ${y}`;
      // Wrong pairs: two faces that meet at an edge.
      const wrong = rng.shuffle(cells.flatMap((c) => cells.filter((o) => o !== c && o !== opposite(c)).map((o) => [letterOf.get(ckey(c))!, letterOf.get(ckey(o))!])));
      const sorted = (x: string, y: string) => (x < y ? pairText(x, y) : pairText(y, x));
      return {
        prompt: variant.text,
        correct: sorted(a, b),
        distractors: wrong.map(([x, y]) => sorted(x, y)),
        explanation: `Oproti sebe budú tieto dvojice stien: ${pairs.filter(([x, y]) => x < y).map(([x, y]) => pairText(x, y)).join(', ')}. Ponúknutá dvojica ${sorted(a, b)} je jedna z nich; ostatné dvojice stien sa po poskladaní dotýkajú hranou.`,
        commonMistake: 'Steny, ktoré v sieti ležia v jednom rade s jednou stenou medzi sebou, budú oproti sebe. Steny, ktoré sa dotýkajú, oproti sebe byť nemôžu.',
        difficulty: 2,
        grid,
      };
    }

    const c = rng.pick(cells);
    const given = letterOf.get(ckey(c))!;
    const answer = letterOf.get(ckey(opposite(c)))!;
    const sides = cells.filter((o) => o !== c && o !== opposite(c)).map((o) => letterOf.get(ckey(o))!);
    return {
      prompt: variant.text.replace('{face}', given),
      correct: type === 'mc' ? face(answer) : answer,
      distractors: rng.shuffle(sides).map(face),
      explanation: `So stenou ${given} sa po poskladaní dotýkajú hranou štyri steny: ${joinList([...sides].sort())} – tie budú po bokoch. Zvyšná stena ${answer} bude oproti stene ${given}.`,
      commonMistake: 'Oproti sebe sú steny, ktoré sa nedotýkajú. V sieti to často sú steny v jednom rade s jednou stenou medzi sebou.',
      difficulty: 2,
      answerKind: 'text',
      acceptedAnswers: [face(answer)],
      grid,
    };
  },
};
