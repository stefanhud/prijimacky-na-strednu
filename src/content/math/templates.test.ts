/**
 * Every template is generated for many seeds and both task types. Each task is then re-solved
 * independently from the numbers in its prompt, so a template can't show one thing and grade another.
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { checkAnswer, parseFraction, parseNumber } from '../../engine/check';
import { BAG_ITEMS } from '../forms';
import type { Task, TaskType } from '../types';
import { gcd, lcm } from './rng';
import { generateTask, type MathTemplate } from './template';
import { MATH_TEMPLATES } from './templates';
import { enumerate, explainCount, type CountRules } from './templates/sucinove-pravidlo';

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 1);
const TYPES: TaskType[] = ['open', 'mc'];

/** Numbers in a Slovak text: "−1,5", "4 500", "84". */
function numbersIn(text: string): number[] {
  const matches = text.match(/[−-]?\d+(?:[  ]\d{3})*(?:,\d+)?/g) ?? [];
  return matches.map((m) => parseNumber(m)!);
}

const close = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const value = (task: Task) => parseNumber(task.correct)!;

function allTasks(template: MathTemplate): Task[] {
  return TYPES.flatMap((type) => SEEDS.map((seed) => generateTask(template, type, seed)));
}

describe('all templates', () => {
  test('there are 10 templates with 3–5 wording variants each', () => {
    assert.equal(MATH_TEMPLATES.length, 10);
    for (const t of MATH_TEMPLATES) {
      assert.ok(t.variants.length >= 3 && t.variants.length <= 5, `${t.id} has ${t.variants.length} variants`);
    }
  });

  for (const template of MATH_TEMPLATES) {
    test(`${template.id}: well-formed tasks`, () => {
      for (const task of allTasks(template)) {
        const texts = [task.prompt, task.correct, task.explanation, task.commonMistake ?? ''];
        if (task.type === 'mc') texts.push(...task.options);
        for (const text of texts) {
          assert.doesNotMatch(text, /\{|\}|NaN|undefined|Infinity|null/, `${task.id}: "${text}"`);
          assert.doesNotMatch(text, /(^|[^\d])-\d/, `${task.id} uses "-" instead of "−": "${text}"`);
        }
        if (task.type === 'mc') {
          assert.equal(task.options.length, 4, task.id);
          assert.equal(new Set(task.options).size, 4, `${task.id}: duplicate options ${task.options.join(' | ')}`);
          assert.equal(task.options.filter((o) => o === task.correct).length, 1, task.id);
          for (const o of task.options) {
            assert.equal(checkAnswer(task, o).correct, o === task.correct, `${task.id}: option ${o}`);
          }
        } else {
          assert.ok(checkAnswer(task, task.correct).correct, `${task.id}: own answer "${task.correct}" rejected`);
        }
        // Distractors must not have the same value as the answer (e.g. 45 l vs 45,0 l, 2/4 vs 1/2).
        if (task.type === 'mc') {
          const v = task.correct.includes('/') ? fractionValue(task.correct) : parseNumber(task.correct);
          for (const o of task.options.filter((o) => o !== task.correct)) {
            const ov = o.includes('/') ? fractionValue(o) : parseNumber(o);
            if (v !== null && ov !== null) assert.ok(!close(v, ov), `${task.id}: "${o}" equals "${task.correct}"`);
          }
        }
      }
    });
  }
});

function fractionValue(s: string): number | null {
  const f = parseFraction(s);
  return f ? f.num / f.den : null;
}

const byId = (id: string) => MATH_TEMPLATES.find((t) => t.id === id)!;

describe('answers re-solved from the prompt', () => {
  test('zlava-zdrazenie', () => {
    for (const task of allTasks(byId('zlava-zdrazenie'))) {
      const [price, d, z] = numbersIn(task.prompt);
      const expected = price * (1 - d / 100) * (1 + z / 100);
      assert.ok(close(value(task), expected), `${task.id}: ${task.correct} ≠ ${expected}`);
      assert.ok(Number.isInteger(Math.round(expected * 100)) && close(expected * 100, Math.round(expected * 100)));
    }
  });

  test('pomer', () => {
    for (const task of allTasks(byId('pomer'))) {
      const [total, a, b] = numbersIn(task.prompt.replace(/9\. [AB]/g, ''));
      const shares = [(total * a) / (a + b), (total * b) / (a + b)];
      assert.equal(gcd(a, b), 1, task.id);
      assert.ok(shares.every(Number.isInteger), `${task.id}: shares ${shares}`);
      assert.ok(shares.includes(value(task)), `${task.id}: ${task.correct} not in ${shares}`);
    }
  });

  test('nepriama-umernost', () => {
    for (const task of allTasks(byId('nepriama-umernost'))) {
      const [n1, t1, n2] = numbersIn(task.prompt);
      assert.equal(value(task), (n1 * t1) / n2, task.id);
      assert.ok(Number.isInteger(value(task)), task.id);
    }
  });

  test('rovnica', () => {
    for (const task of allTasks(byId('rovnica'))) {
      const eq = /(?:rovnic[ue]|platí) (.+?)[.?]$/.exec(task.prompt.replace(/\u00a0/g, ' '))?.[1];
      assert.ok(eq, task.id);
      const [lhs, rhs] = eq!.split(' = ').map(toJs);
      const x = value(task);
      assert.ok(x >= -10 && x <= 10 && Number.isInteger(x), task.id);
      assert.ok(close(lhs(x), rhs(x)), `${task.id}: x = ${x} does not solve ${eq}`);
      assert.ok(!close(lhs(x + 1), rhs(x + 1)), `${task.id}: ${eq} is not a single-solution equation`);
    }
  });

  test('pytagorova-veta', () => {
    for (const task of allTasks(byId('pytagorova-veta'))) {
      const given = numbersIn(task.prompt);
      assert.equal(given.length, 2, task.id);
      const sides = [...given, value(task)].sort((p, q) => p - q);
      assert.ok(close(sides[0] ** 2 + sides[1] ** 2, sides[2] ** 2), `${task.id}: ${sides}`);
      const asksHypotenuse = /prepony c|uhlopriečke/.test(task.prompt);
      assert.equal(value(task) === sides[2], asksHypotenuse, task.id);
    }
  });

  test('kvader-litre', () => {
    for (const task of allTasks(byId('kvader-litre'))) {
      const dims = numbersIn(task.prompt);
      assert.equal(dims.length, 3, task.id);
      assert.ok(dims.every((d) => d >= 10 && d <= 100 && d % 5 === 0), task.id);
      assert.ok(close(value(task), (dims[0] * dims[1] * dims[2]) / 1000), task.id);
    }
  });

  test('priemer', () => {
    for (const task of allTasks(byId('priemer'))) {
      const [n, avg1, avg2] = numbersIn(task.prompt);
      const x = value(task);
      assert.ok(close((n * avg1 + x) / (n + 1), avg2), `${task.id}: ${n}, ${avg1}, ${avg2}, ${x}`);
      if (/známku/.test(task.prompt)) assert.ok(Number.isInteger(x) && x >= 1 && x <= 5, task.id);
      assert.ok(close(avg1 * 10, Math.round(avg1 * 10)) && close(avg2 * 10, Math.round(avg2 * 10)), task.id);
    }
  });

  test('pravdepodobnost', () => {
    for (const task of allTasks(byId('pravdepodobnost'))) {
      const [listPart, question] = task.prompt.split('Aká je pravdepodobnosť');
      const set = Object.values(BAG_ITEMS).find((s) => Object.values(s.kinds).some((k) => listPart.includes(k.many) || listPart.includes(k.few) || listPart.includes(k.one)))!;
      let total = 0;
      let target: number | undefined;
      for (const forms of Object.values(set.kinds)) {
        const m = new RegExp(`(\\d+)\\u00a0(${forms.one}|${forms.few}|${forms.many})(?=[,. ])`).exec(listPart);
        if (!m) continue;
        total += Number(m[1]);
        if (question.includes(forms.one)) target = Number(m[1]);
      }
      assert.ok(target !== undefined, `${task.id}: target not found in "${task.prompt}"`);
      const f = parseFraction(task.correct)!;
      assert.equal(gcd(f.num, f.den), 1, task.id);
      assert.ok(close(f.num / f.den, target! / total), `${task.id}: ${task.correct} ≠ ${target}/${total}`);
    }
  });

  test('sucinove-pravidlo (independent brute force over all integers)', () => {
    for (const task of allTasks(byId('sucinove-pravidlo'))) {
      const p = task.prompt;
      const digits = numbersIn(p);
      const isCode = /kód/.test(p);
      const length = isCode ? (/štvormiestny/.test(p) ? 4 : 3) : /dvojciferné/.test(p) ? 2 : 3;
      const repeat = /môžu opakovať/.test(p);
      const cond = /nepárnych/.test(p) ? 1 : /párnych/.test(p) ? 0 : /piatimi/.test(p) ? 5 : null;
      let count = 0;
      for (let n = isCode ? 0 : 10 ** (length - 1); n < 10 ** length; n++) {
        const s = String(n).padStart(length, '0');
        if (![...s].every((c) => digits.includes(Number(c)))) continue;
        if (!repeat && new Set(s).size !== s.length) continue;
        if (cond === 0 && n % 2 !== 0) continue;
        if (cond === 1 && n % 2 !== 1) continue;
        if (cond === 5 && n % 5 !== 0) continue;
        count++;
      }
      assert.equal(value(task), count, `${task.id}: "${p}"`);
    }
  });

  test('sucinove-pravidlo: the product-rule explanation matches enumeration for all rule combinations', () => {
    const digitSets = [[1, 3, 5], [0, 2, 7], [1, 3, 5, 8], [0, 1, 3, 8], [0, 2, 4, 6], [0, 5, 6, 7, 9], [1, 2, 4, 5, 9]];
    for (const digits of digitSets)
      for (const length of [2, 3, 4])
        for (const repeat of [true, false])
          for (const leadingZero of [true, false])
            for (const condition of ['none', 'parne', 'neparne', 'delitelne5'] as const) {
              const rules: CountRules = { digits, length, repeat, leadingZero, condition };
              if (!repeat && length > digits.length) continue;
              assert.equal(explainCount(rules).count, enumerate(rules).length, JSON.stringify(rules));
            }
  });

  test('spolocny-odchod', () => {
    for (const task of allTasks(byId('spolocny-odchod'))) {
      const clock = /O koľkej/.test(task.prompt) ? /O (\d+)\.(\d{2}) odišli/.exec(task.prompt) : null;
      const [a, b] = numbersIn(task.prompt.replace(/linky \d+/g, '').replace(/\d+\.\d{2}/g, ''));
      const n = lcm(a, b);
      assert.ok(n % a === 0 && n % b === 0, task.id);
      for (let m = 1; m < n; m++) assert.ok(m % a !== 0 || m % b !== 0, `${task.id}: ${m} is a smaller common multiple`);
      if (clock) {
        const start = Number(clock[1]) * 60 + Number(clock[2]);
        const end = start + n;
        assert.equal(task.correct, `${Math.floor(end / 60)}.${String(end % 60).padStart(2, '0')}`, task.id);
      } else {
        assert.equal(value(task), n, task.id);
      }
    }
  });
});

/** "3 · (x − 4)" → (x) => 3 * (x - 4) */
function toJs(side: string): (x: number) => number {
  const js = side
    .replace(/−/g, '-')
    .replace(/·/g, '*')
    .replace(/(\d)x/g, '$1*x');
  return new Function('x', `return ${js};`) as (x: number) => number;
}
