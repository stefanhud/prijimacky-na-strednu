/**
 * Generates every generator (math, math sets and SJL) for every seed the app can draw (0 … 999 999), both task types,
 * and reports seeds for which a generator throws or an MC task has fewer than four different
 * options. The unit tests only try 1 800 seeds per generator; a generator that fails for one seed
 * in ten thousand slips through them and then breaks a drill or a mock test for somebody.
 *
 * Run before publishing a new or changed generator:
 *   npm run check:seeds -- pytagoras-v-praxi pomer-v-praxi   (about half a minute each)
 *   npm run check:seeds -- zadanie-beh-1 zadanie-beh-2 zadanie-beh-3   (the tasks of a set)
 *   npm run check:seeds -- vybrane-slova koncovky             (SJL generators)
 *   npm run check:seeds                                       (all of them: 15–30 minutes)
 */
import { SJL_GENERATORS } from '../src/content';
import { SET_TEMPLATES } from '../src/content/math/sets';
import { MATH_TEMPLATES } from '../src/content/math/templates';
import { generateTask } from '../src/content/math/template';
import type { TaskType } from '../src/content/types';

const SEEDS = 1_000_000;
/** The math topic generators, the generators of set tasks („zadanie-cyklotrasa-2“) and the SJL generators. */
const ALL = [...MATH_TEMPLATES, ...SET_TEMPLATES, ...SJL_GENERATORS];
const ids = process.argv.slice(2);
const unknown = ids.filter((id) => !ALL.some((t) => t.id === id));
if (unknown.length) {
  console.error(`Neznámy generátor: ${unknown.join(', ')}`);
  process.exit(1);
}

let failed = 0;
for (const template of ALL.filter((t) => !ids.length || ids.includes(t.id))) {
  for (const type of (template.types ?? ['open', 'mc']) as TaskType[]) {
    let fails = 0;
    let first = '';
    for (let seed = 0; seed < SEEDS; seed++) {
      try {
        const task = generateTask(template, type, seed);
        if (task.type === 'mc' && new Set(task.options).size !== 4) throw new Error(`duplicate options: ${task.options.join(' | ')}`);
      } catch (e) {
        fails++;
        if (!first) first = `${template.id}:${type}:${seed} – ${(e as Error).message}`;
      }
    }
    failed += fails;
    console.log(fails ? `FAIL ${template.id}:${type} – ${fails} seeds, first: ${first}` : `ok   ${template.id}:${type}`);
  }
}
if (failed) process.exitCode = 1;
