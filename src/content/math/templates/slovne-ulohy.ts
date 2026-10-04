import { fill, fmtNum, fmtUnit } from '../../format';
import { NOUNS, TIMES_WORDS, withCount } from '../../forms';
import type { Difficulty } from '../../types';
import type { Rng } from '../rng';
import { retry, variantsFor, type MathTemplate, type Variant } from '../template';

interface SlovnaVariant extends Variant {
  scenario: 'vek' | 'peniaze' | 'knihy' | 'obdlznik';
}

const VARIANTS: SlovnaVariant[] = [
  {
    id: 'vek',
    text: 'Mama je o {diff} staršia ako jej syn Lukáš. Spolu majú {sum}. Koľko rokov má Lukáš?',
    scenario: 'vek',
  },
  {
    id: 'peniaze',
    text: 'Peter a Jana dostali spolu {sum}. Jana dostala o {diff} viac ako Peter. Koľko eur dostal Peter?',
    scenario: 'peniaze',
  },
  {
    id: 'knihy',
    text: 'V triednej knižnici je spolu {sum} – romány a encyklopédie. Románov je {times} viac ako encyklopédií. Koľko encyklopédií je v knižnici?',
    scenario: 'knihy',
  },
  {
    id: 'obdlznik',
    text: 'Obvod obdĺžnika je {perimeter}. Jeho dĺžka je o {diff} väčšia ako šírka. Aká je šírka obdĺžnika?',
    scenario: 'obdlznik',
  },
];

interface Problem {
  vars: Record<string, string>;
  answer: number;
  unit?: string;
  steps: string;
  mistakes: number[];
  mistakeNote: string;
  difficulty: Difficulty;
}

function vek(rng: Rng): Problem {
  const x = rng.int(8, 15);
  const d = rng.int(22, 35);
  const s = 2 * x + d;
  return {
    vars: { diff: withCount(d, NOUNS.rok), sum: withCount(s, NOUNS.rok) },
    answer: x,
    steps: `Ak má Lukáš x rokov, mama má x + ${d}. Spolu: x + (x + ${d}) = ${s}, teda 2x = ${s} − ${d} = ${s - d} a x = ${x}.`,
    mistakes: [x + d, s - d, (s + d) / 2, s / 2],
    mistakeNote: `${withCount(x + d, NOUNS.rok)} má mama, nie Lukáš. Odpovedz na to, na čo sa úloha pýta.`,
    difficulty: 2,
  };
}

function peniaze(rng: Rng): Problem {
  const x = rng.int(10, 60);
  const d = rng.int(4, 30);
  const s = 2 * x + d;
  return {
    vars: { sum: fmtUnit(s, '€'), diff: fmtUnit(d, '€') },
    answer: x,
    unit: '€',
    steps: `Ak dostal Peter x €, Jana dostala x + ${d}. Spolu: x + (x + ${d}) = ${s}, teda 2x = ${s - d} a x = ${x}.`,
    mistakes: [x + d, s - d, s / 2, (s + d) / 2],
    mistakeNote: `Nestačí odčítať rozdiel: ${s} − ${d} = ${s - d} sú peniaze oboch, keby dostali rovnako. Ešte treba deliť dvomi.`,
    difficulty: 2,
  };
}

function knihy(rng: Rng): Problem {
  const k = rng.pick([2, 3, 4]);
  const x = rng.int(8, 30);
  const s = (k + 1) * x;
  return {
    vars: { sum: withCount(s, NOUNS.kniha), times: TIMES_WORDS[k] },
    answer: x,
    steps: `Ak je encyklopédií x, románov je ${k}x. Spolu x + ${k}x = ${k + 1}x = ${s}, teda x = ${s} : ${k + 1} = ${x}.`,
    mistakes: [k * x, s / k, s / 2, s - k],
    mistakeNote: `Počet dielov: 1 (encyklopédie) + ${k} (romány) = ${k + 1}. Preto deľ číslom ${k + 1}, nie ${k}.`,
    difficulty: 2,
  };
}

function obdlznik(rng: Rng): Problem {
  const x = rng.int(4, 30);
  const d = rng.int(2, 15);
  const o = 4 * x + 2 * d;
  return {
    vars: { perimeter: fmtUnit(o, 'cm'), diff: fmtUnit(d, 'cm') },
    answer: x,
    unit: 'cm',
    steps: `Šírka je x, dĺžka x + ${d}. Obvod: 2 · (x + x + ${d}) = ${o}, teda 2x + ${d} = ${o / 2}, 2x = ${o / 2 - d} a x = ${x}.`,
    mistakes: [x + d, o / 4, (o - d) / 2, (o / 2 + d) / 2],
    mistakeNote: `Obvod obdĺžnika je 2 · (dĺžka + šírka). Najprv ho vydeľ dvomi: ${o} : 2 = ${o / 2}.`,
    difficulty: 3,
  };
}

const SCENARIOS = { vek, peniaze, knihy, obdlznik };

export const slovneUlohy: MathTemplate = {
  id: 'slovne-ulohy',
  title: 'Slovné úlohy riešené rovnicou',
  topic: 'slovne-ulohy',
  params: 'vek (syn 8–15 rokov, rozdiel 22–35 rokov), peniaze (10–60 €, rozdiel 4–30 €), knihy (2- až 4-krát viac), obdĺžnik (šírka 4–30 cm, rozdiel 2–15 cm)',
  constraints: 'hľadané číslo je celé; ručne napísané situácie, čísla generuje kód',
  mistakes: 'odpoveď na inú veličinu (vek mamy, dĺžka); zabudnuté delenie dvomi; delenie počtom násobkov namiesto počtu dielov',
  variants: VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(VARIANTS, type));
    const problem = retry(() => SCENARIOS[variant.scenario](rng));
    const u = (v: number) => (problem.unit ? fmtUnit(v, problem.unit) : fmtNum(v));
    return {
      prompt: fill(variant.text, problem.vars),
      correct: u(problem.answer),
      distractors: [...problem.mistakes, problem.answer + 1, problem.answer - 1, problem.answer + 2]
        .filter((v) => Number.isInteger(v) && v > 0)
        .map(u),
      explanation: problem.steps,
      commonMistake: problem.mistakeNote,
      difficulty: problem.difficulty,
      unit: problem.unit,
    };
  },
};
