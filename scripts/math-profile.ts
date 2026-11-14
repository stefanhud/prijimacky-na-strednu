/**
 * How hard the math content is, by the labels at `Difficulty` (1 one step, 2 two steps or a trap,
 * 3 three or more steps): the share of easy / medium / hard tasks of every generator, and what a
 * mock test is made of (difficulties, tasks per topic, how often each generator appears).
 *
 * For comparison, T9 2026 rated by the same scale: 3 easy, 10 medium and 17 hard tasks; pupils
 * solved 58 % of it on average (NIVaM's analysis of the test's tasks).
 *
 * Run after adding or relabelling generators: npm run profile:math
 */
import { staticTasks } from '../src/content';
import { SET_TEMPLATES } from '../src/content/math/sets';
import { generateTask } from '../src/content/math/template';
import { MATH_TEMPLATES } from '../src/content/math/templates';
import { createRng } from '../src/content/math/rng';
import { topicArea } from '../src/content/topics';
import type { TaskType } from '../src/content/types';
import { mathMockTest, MOCK_MIX } from '../src/engine/session';

const SAMPLES = 300;
const TESTS = 2000;
const pct = (part: number, whole: number) => String(Math.round((100 * part) / whole)).padStart(4);

console.log('# Generátory: podiel ľahkých / stredných / ťažkých úloh (%)\n');
console.log(`${'oblasť'.padEnd(14)}${'téma'.padEnd(18)}${'generátor'.padEnd(26)}   1   2   3`);
const rows: string[] = [];
// The topic generators and the tasks of the sets („zadanie-…“).
for (const g of [...MATH_TEMPLATES, ...SET_TEMPLATES]) {
  const counts = [0, 0, 0];
  let n = 0;
  for (const type of (g.types ?? ['open', 'mc']) as TaskType[]) {
    for (let s = 1; s <= SAMPLES; s++) {
      counts[generateTask(g, type, s * 7919 + 13).difficulty - 1]++;
      n++;
    }
  }
  rows.push(`${topicArea('math', g.topic).padEnd(14)}${g.topic.padEnd(18)}${g.id.padEnd(26)}${counts.map((c) => pct(c, n)).join('')}`);
}
console.log(rows.sort().join('\n'));

const fixed = staticTasks('math');
console.log(`\nRučne napísané úlohy: ${[1, 2, 3].map((d) => `${fixed.filter((t) => t.difficulty === d).length} × ${d}`).join(', ')}`);

console.log(`\n# Cvičný test (${TESTS} testov, cieľ ${MOCK_MIX.math.join(' / ')})\n`);
const random = createRng(20261110).next;
const mixes = new Map<string, number>();
const perTopic = new Map<string, number>();
const perGenerator = new Map<string, number[]>();
for (let i = 0; i < TESTS; i++) {
  const difficulty = [0, 0, 0];
  for (const { task } of mathMockTest(random)) {
    difficulty[task.difficulty - 1]++;
    perTopic.set(task.topic, (perTopic.get(task.topic) ?? 0) + 1);
    const key = task.templateId ?? `ručne: ${task.topic}`;
    const counts = perGenerator.get(key) ?? [0, 0, 0];
    counts[task.difficulty - 1]++;
    perGenerator.set(key, counts);
  }
  mixes.set(difficulty.join(' / '), (mixes.get(difficulty.join(' / ')) ?? 0) + 1);
}
const byCount = <T>(entries: Iterable<[string, T]>, count: (v: T) => number) => [...entries].sort((a, b) => count(b[1]) - count(a[1]));
console.log('Ľahké / stredné / ťažké v jednom teste:');
for (const [mix, count] of byCount(mixes, (c) => c).slice(0, 6)) console.log(`  ${mix.padEnd(14)}${pct(count, TESTS)} % testov`);
console.log('\nÚloh z témy na jeden test:');
console.log(byCount(perTopic, (c) => c).map(([topic, count]) => `  ${topic.padEnd(18)}${(count / TESTS).toFixed(2)}`).join('\n'));
console.log('\nGenerátor: úloh na 100 testov (z toho ľahké / stredné / ťažké):');
const sum = (a: number[]) => a[0] + a[1] + a[2];
console.log(
  byCount(perGenerator, sum)
    .map(([key, counts]) => `  ${key.padEnd(28)}${pct(sum(counts), TESTS)}   (${counts.map((c) => Math.round((100 * c) / TESTS)).join(' / ')})`)
    .join('\n'),
);
