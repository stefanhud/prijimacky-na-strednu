/**
 * Every template is generated for many seeds and both task types. Each task is then re-solved
 * independently from the numbers in its prompt, so a template can't show one thing and grade another.
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { checkAnswer, parseFraction, parseNumber } from '../../engine/check';
import { BAG_ITEMS, BEAD_COLOURS, MONTHS, POLYGONS_GEN, QUADRANTS, SPORTS, UNIT_IN, WEEKDAYS } from '../forms';
import { findTopic } from '../topics';
import type { Task, TaskType } from '../types';
import { createRng, gcd, lcm } from './rng';
import { MATH_SETS, SET_TEMPLATES, templatesOfSet } from './sets';
import { generateTask, type MathTemplate } from './template';
import { MATH_TEMPLATES } from './templates';
import { PLACES } from './templates/data-v-praxi';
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

/**
 * Seeds spread over everything the app can draw (0 … 999 999), not only the small ones above: a
 * generator must never throw. In November 2026 three generators failed for one seed in a few
 * thousand (too few different wrong options), which the 300 seeds above never met.
 */
const WIDE_SEEDS = Array.from({ length: 1500 }, (_, i) => (i * 666_667 + 12_345) % 1_000_000);

/** The topic generators and the generators of the set tasks („zadanie-cyklotrasa-2“). */
const ALL_TEMPLATES = [...MATH_TEMPLATES, ...SET_TEMPLATES];

describe('all templates', () => {
  for (const template of ALL_TEMPLATES) {
    test(`${template.id}: generates for seeds from the whole range, without long decimals`, () => {
      for (const type of TYPES) {
        for (const seed of WIDE_SEEDS) {
          const task = generateTask(template, type, seed);
          if (task.type === 'mc') assert.equal(new Set(task.options).size, 4, `${task.id}: ${task.options.join(' | ')}`);
          // 0,833333333 h in an explanation: the number should have been rounded or written another way.
          for (const text of [task.prompt, task.correct, task.explanation, task.commonMistake ?? '']) {
            assert.doesNotMatch(text, /,\d{5,}/, `${task.id}: "${text}"`);
          }
        }
      }
    });
  }

  test('unique ids, 3–6 wording variants each, every generated topic exists in the plan', () => {
    assert.equal(new Set(MATH_TEMPLATES.map((t) => t.id)).size, MATH_TEMPLATES.length);
    assert.ok(new Set(MATH_TEMPLATES.map((t) => t.topic)).size >= 24);
    for (const t of MATH_TEMPLATES) {
      assert.ok(findTopic('math', t.topic), `${t.id}: unknown topic ${t.topic}`);
      assert.ok(t.variants.length >= 3 && t.variants.length <= 6, `${t.id} has ${t.variants.length} variants`);
    }
  });

  for (const template of ALL_TEMPLATES) {
    test(`${template.id}: well-formed tasks`, () => {
      for (const task of allTasks(template)) {
        const texts = [task.prompt, task.correct, task.explanation, task.commonMistake ?? '', ...(task.stimulus ? [task.stimulus.title, ...task.stimulus.body] : [])];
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
        // Expressions like "4x − 7", points like "[3; −2]" and statements (ending in a full stop) are not
        // numbers; they are compared as text above.
        // Options in different units (which of 45 m², 450 dm² … is the largest) may share their number.
        const unitOf = (o: string) => plain(o).replace(/^[−-]?[\d ,]+/, '').trim();
        const mixedUnits = task.type === 'mc' && new Set(task.options.map(unitOf)).size > 1;
        if (task.type === 'mc' && !mixedUnits && !/x|\[|=|·/.test(task.correct) && !/\.$/.test(task.correct)) {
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

/**
 * „Súčet troch po sebe idúcich párnych čísel je 90. Ktoré z týchto čísel je najväčšie?“ had 32 as the
 * largest option in every task – it could be answered without solving (a pupil's report,
 * 2026-11-29). A question for the largest or smallest value must have wrong options on both sides
 * of the answer most of the time. Comparing the numbers in the prompt („Ktoré z čísel −14, 8, −9 a −4
 * je najmenšie?“) is the task itself and is left out, as are options in different units.
 */
describe('a question for the largest or smallest value', () => {
  const UP = /najväčš|najviac|najdlhš|najvyšš|najďalej|najdrahš|najstarš/i;
  const DOWN = /najmenš|najmenej|najkratš|najnižš|najbližš|najlacnejš|najmladš/i;
  const unitOf = (o: string) => plain(o).replace(/^[−-]?[\d ,/]+/, '').trim();
  for (const template of ALL_TEMPLATES) {
    test(`${template.id}: the answer is not simply the largest or smallest option`, () => {
      const counts = new Map<string, { asked: number; extreme: number; example: string }>();
      for (const seed of SEEDS) {
        const task = generateTask(template, 'mc', seed);
        if (task.type !== 'mc') continue;
        const question = task.prompt.split(/(?<=[.?!])\s+/).filter((s) => s.endsWith('?')).pop();
        if (!question || UP.test(question) === DOWN.test(question)) continue;
        if (task.options.every((o) => task.prompt.includes(o)) || new Set(task.options.map(unitOf)).size > 1) continue;
        const values = task.options.map((o) => (o.includes('/') ? fractionValue(o) : parseNumber(o)));
        if (values.some((v) => v === null)) continue;
        const answer = values[task.options.indexOf(task.correct)]!;
        const others = values.filter((v) => v !== answer) as number[];
        const up = UP.test(question);
        const key = up ? 'najväčšie' : 'najmenšie';
        const c = counts.get(key) ?? { asked: 0, extreme: 0, example: '' };
        c.asked++;
        if (others.every((v) => (up ? v < answer : v > answer))) {
          c.extreme++;
          c.example ||= `${task.id}: ${question} [${task.options.join(' | ')}]`;
        }
        counts.set(key, c);
      }
      for (const [key, c] of counts) {
        assert.ok(c.asked < 10 || c.extreme <= 0.4 * c.asked, `${key}: the answer is the extreme option in ${c.extreme} of ${c.asked}, e.g. ${c.example}`);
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

/** "3 · (x − 4)", "5² + 2³ − √49", "3,2 · 10⁴", "18 : 2" → (x) => value */
function toJs(side: string): (x: number) => number {
  const SUP: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const js = side
    .replace(/\u00a0/g, ' ')
    .replace(/−/g, '-')
    .replace(/·/g, '*')
    .replace(/:/g, '/')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/√(\d+)/g, 'Math.sqrt($1)')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `**${[...m].map((c) => SUP[c]).join('')}`)
    .replace(/(\d)x/g, '$1*x');
  return new Function('x', `return ${js};`) as (x: number) => number;
}

/** The part of the prompt after `after` up to the final "." or "?". */
function exprAfter(prompt: string, after: RegExp): string {
  const m = new RegExp(`${after.source}(.+?)[.?]?$`).exec(prompt.replace(/\u00a0/g, ' '));
  assert.ok(m, `no expression in "${prompt}"`);
  return m[1].replace(/ pre x = .*$/, '').replace(/ a vypočítaj.*$/, '');
}

describe('answers re-solved from the prompt – second batch', () => {
  test('poradie-operacii', () => {
    for (const task of allTasks(byId('poradie-operacii'))) {
      const expr = exprAfter(task.prompt, /(?:výrazu|výpočtu|Koľko je) /);
      assert.equal(toJs(expr)(0), value(task), `${task.id}: ${expr}`);
    }
  });

  test('zaokruhlovanie', () => {
    const STEP: Record<string, number> = { tisícky: 1000, stovky: 100, desiatky: 10, jednotky: 1, desatiny: 0.1, stotiny: 0.01 };
    for (const task of allTasks(byId('zaokruhlovanie'))) {
      const x = numbersIn(task.prompt)[0];
      const place = /na (tisícky|stovky|desiatky|jednotky|desatiny|stotiny)/.exec(task.prompt)![1];
      const step = STEP[place];
      const expected = Math.round(Math.floor(x / step + 0.5 + 1e-9) * step * 1000) / 1000;
      assert.ok(close(value(task), expected), `${task.id}: ${x} → ${place}: ${task.correct} ≠ ${expected}`);
    }
  });

  test('zlomky', () => {
    for (const task of allTasks(byId('zlomky'))) {
      const op = /(\d+)\/(\d+) ([+−·:]) (\d+)\/(\d+)/.exec(task.prompt.replace(/\u00a0/g, ' '));
      if (op) {
        const [a, b, , c, d] = [op[1], op[2], op[3], op[4], op[5]].map(Number);
        const sign = op[3];
        const exact = sign === '+' ? a / b + c / d : sign === '−' ? a / b - c / d : sign === '·' ? (a / b) * (c / d) : a / b / (c / d);
        const f = parseFraction(task.correct)!;
        assert.equal(gcd(f.num, f.den), 1, `${task.id}: not in lowest terms`);
        assert.ok(close(f.num / f.den, exact), `${task.id}: ${task.prompt} → ${task.correct}`);
      } else {
        const frac = /(\d+)\/(\d+)/.exec(task.prompt)!;
        const n = numbersIn(task.prompt.replace(frac[0], ''))[0];
        assert.equal(value(task), (n * Number(frac[1])) / Number(frac[2]), `${task.id}: ${task.prompt}`);
      }
    }
  });

  test('mocniny', () => {
    for (const task of allTasks(byId('mocniny'))) {
      const expr = exprAfter(task.prompt, /(?:Vypočítaj: |výrazu |Zapíš číslo |rovná )/).replace(/ bez použitia mocniny$/, '');
      assert.ok(close(toJs(expr)(0), value(task)), `${task.id}: ${expr} → ${task.correct}`);
    }
  });

  test('vyrazy', () => {
    for (const task of allTasks(byId('vyrazy'))) {
      const expr = exprAfter(task.prompt, /(?:výrazu |Uprav výraz )/);
      const f = toJs(expr);
      if (task.type === 'mc') {
        const same = (o: string) => [-3, -1, 0, 2, 5].every((x) => close(toJs(o)(x), f(x)));
        assert.ok(same(task.correct), `${task.id}: ${task.correct} is not ${expr}`);
        for (const o of task.options.filter((o) => o !== task.correct)) assert.ok(!same(o), `${task.id}: distractor ${o} is equivalent`);
      } else {
        const v = Number(/x = ([−-]?\d+)/.exec(task.prompt)![1].replace('−', '-'));
        assert.equal(value(task), f(v), `${task.id}: ${expr} at ${v}`);
      }
    }
  });

  test('slovne-ulohy', () => {
    const TIMES: Record<string, number> = { dvakrát: 2, trikrát: 3, štyrikrát: 4, päťkrát: 5 };
    for (const task of allTasks(byId('slovne-ulohy'))) {
      const n = numbersIn(task.prompt);
      let expected: number;
      if (/Mama/.test(task.prompt)) expected = (n[1] - n[0]) / 2;
      else if (/Peter a Jana/.test(task.prompt)) expected = (n[0] - n[1]) / 2;
      else if (/knižnici/.test(task.prompt)) expected = n[0] / (TIMES[/(\S+krát)/.exec(task.prompt)![1]] + 1);
      else expected = (n[0] / 2 - n[1]) / 2;
      assert.ok(Number.isInteger(expected) && expected > 0, task.id);
      assert.equal(value(task), expected, `${task.id}: ${task.prompt}`);
    }
  });

  test('premena-jednotiek', () => {
    const TO_BASE: Record<string, number> = {
      km: 1000, m: 1, dm: 0.1, cm: 0.01, mm: 0.001, t: 1000, kg: 1, g: 0.001, h: 3600, min: 60, s: 1,
      ha: 10000, 'm²': 1, 'dm²': 0.01, 'cm²': 0.0001, 'm³': 1000, l: 1, 'dm³': 1, ml: 0.001, 'cm³': 0.001,
    };
    const UNIT_OF_PHRASE = Object.fromEntries(Object.entries(UNIT_IN).map(([unit, phrase]) => [phrase, unit]));
    for (const task of allTasks(byId('premena-jednotiek'))) {
      const m = /(\d[\d\u00a0,]*)\u00a0(\S+?)(?: na (\S+?)\.| = \? (\S+)| (v [^.]+)\.)$/.exec(task.prompt);
      assert.ok(m, task.prompt);
      const v = parseNumber(m[1])!;
      const to = m[3] ?? m[4] ?? UNIT_OF_PHRASE[m[5]];
      assert.ok(to, `${task.id}: unknown unit in "${task.prompt}"`);
      const expected = (v * TO_BASE[m[2]]) / TO_BASE[to];
      assert.ok(close(value(task), expected), `${task.id}: ${task.prompt} → ${task.correct} ≠ ${expected}`);
      // Times stay realistic: at most 12 h, at most 30 min.
      const hours = m[2] === 'h' ? v : to === 'h' ? value(task) : null;
      const minutes = m[2] === 'min' && to === 's' ? v : m[2] === 's' ? value(task) : null;
      if (hours !== null) assert.ok(hours <= 12, `${task.id}: ${task.prompt}`);
      if (minutes !== null) assert.ok(minutes <= 30, `${task.id}: ${task.prompt}`);
    }
  });

  test('kruh', () => {
    for (const task of allTasks(byId('kruh'))) {
      const size = numbersIn(task.prompt.replace('3,14', ''))[0];
      const r = /polomer/.test(task.prompt) ? size : size / 2;
      const expected = /obvod|dráhu/.test(task.prompt) ? 2 * 3.14 * r : 3.14 * r * r;
      assert.ok(close(value(task), expected), `${task.id}: ${task.prompt} → ${task.correct}`);
    }
  });

  test('uhly', () => {
    for (const task of allTasks(byId('uhly'))) {
      const n = numbersIn(task.prompt);
      let expected: number;
      if (/trojuholníku ABC/.test(task.prompt)) expected = 180 - n[0] - n[1];
      else if (/vedľajšie/.test(task.prompt)) expected = 180 - n[0];
      else if (/vrcholový/.test(task.prompt)) expected = n[0];
      else expected = (180 - n[0]) / 2;
      assert.equal(value(task), expected, `${task.id}: ${task.prompt}`);
      assert.ok(expected > 0 && expected < 180);
    }
  });

  test('obvod-obsah', () => {
    for (const task of allTasks(byId('obvod-obsah'))) {
      const n = numbersIn(task.prompt);
      let expected: number;
      if (/oplotenie/.test(task.prompt)) expected = 2 * (n[0] + n[1]);
      else if (/Podlaha/.test(task.prompt)) expected = n[0] * n[1];
      else if (/štvorca/.test(task.prompt)) expected = (n[0] / 4) ** 2;
      else if (/Trojuholník/.test(task.prompt)) expected = (n[0] * n[1]) / 2;
      else expected = ((n[0] + n[1]) * n[2]) / 2;
      assert.ok(close(value(task), expected), `${task.id}: ${task.prompt} → ${task.correct}`);
    }
  });
});

/** "7.48" → minutes after midnight */
const minutesOf = (clockText: string) => {
  const [h, m] = clockText.split('.').map(Number);
  return h * 60 + m;
};
const plain = (text: string) => text.replace(/ /g, ' ');

describe('answers re-solved from the prompt and its table or chart', () => {
  test('tabulky-diagramy', () => {
    for (const task of allTasks(byId('tabulky-diagramy'))) {
      const prompt = plain(task.prompt);
      let expected: number;
      if (task.chart) {
        const values = task.chart.bars.map((b) => b.value);
        const of = (phrase: string) => task.chart!.bars.find((b) => b.label === MONTHS.find((m) => m.in === phrase)!.nom)!.value;
        const diff = /si požičali (.+) ako (.+)\?$/.exec(prompt);
        const sum = values.reduce((a, b) => a + b, 0);
        if (/spolu/.test(prompt)) expected = sum;
        else if (/v priemere/.test(prompt)) expected = sum / values.length;
        else expected = of(diff![1]) - of(diff![2]);
        assert.ok(Number.isInteger(expected) && expected > 0, `${task.id}: ${expected}`);
      } else {
        const rows = task.table!.rows;
        const cell = (label: string) => parseNumber(rows.find((r) => r[0] === label)![1])!;
        if (/teploty/.test(prompt)) {
          const m = /ráno (.+) teplejšie ako (.+)\?$/.exec(prompt)!;
          const day = (phrase: string) => WEEKDAYS.find((d) => d.in === phrase)!.nom;
          expected = cell(day(m[1])) - cell(day(m[2]));
          assert.ok(cell(day(m[1])) > 0 && cell(day(m[2])) < 0, task.id);
        } else {
          const sport = (acc: string) => SPORTS.find((s) => s.acc === acc)!.nom;
          const total = rows.reduce((a, r) => a + Number(r[1]), 0);
          const pct = /si vybralo (.+)\?$/.exec(prompt);
          const rest = /ani (.+), ani (.+)\?$/.exec(prompt);
          expected = rest ? total - cell(sport(rest[1])) - cell(sport(rest[2])) : (cell(sport(pct![1])) / total) * 100;
          assert.ok(Number.isInteger(expected), `${task.id}: ${expected}`);
        }
      }
      assert.equal(value(task), expected, `${task.id}: ${task.prompt} → ${task.correct}`);
    }
  });

  test('zavislosti', () => {
    for (const task of allTasks(byId('zavislosti'))) {
      const prompt = plain(task.prompt);
      const t = task.table!;
      if (/tarif/.test(prompt)) {
        const [feeA, feeB] = t.rows[0].slice(1).map((c) => parseNumber(c)!);
        const [perA, perB] = t.rows[1].slice(1).map((c) => parseNumber(c)!);
        const cost = (tarif: string, m: number) => (tarif === 'A' ? feeA + perA * m : feeB + perB * m);
        const used = /v tarife ([AB]), ak prevolá (\d+)/.exec(prompt);
        if (used) {
          assert.ok(close(value(task), cost(used[1], Number(used[2]))), `${task.id}: ${task.correct}`);
        } else {
          const x = value(task);
          assert.ok(close(cost('A', x), cost('B', x)), `${task.id}: ${x} minút`);
          assert.ok(!close(cost('A', x + 1), cost('B', x + 1)), task.id);
        }
      } else if (/Taxislužba/.test(prompt)) {
        const [start, per] = t.rows.map((r) => parseNumber(r[1])!);
        const km = /dlhá (\d+) km/.exec(prompt);
        if (km) assert.ok(close(value(task), start + per * Number(km[1])), `${task.id}: ${task.correct}`);
        else assert.ok(close(start + per * value(task), parseNumber(/stála (.+?) €/.exec(prompt)![1])!), task.id);
      } else {
        const at = (stop: string, column: number) => minutesOf(t.rows.find((r) => r[0] === stop)![column]);
        const duration = /(\d)\. spojom zo zastávky (.+) na zastávku (.+)\?$/.exec(prompt);
        if (duration) {
          const k = Number(duration[1]);
          assert.equal(value(task), at(duration[3], k) - at(duration[2], k), `${task.id}: ${task.correct}`);
        } else {
          const m = /na zastávke (.+) najneskôr o (\d+\.\d+)\. .* zo zastávky (.+)\?$/.exec(prompt)!;
          const columns = [1, 2, 3].filter((k) => at(m[1], k) <= minutesOf(m[2]));
          const latest = Math.max(...columns);
          assert.ok(latest < 3, `${task.id}: the last bus should be too late`);
          assert.equal(task.correct, t.rows.find((r) => r[0] === m[3])![latest], task.id);
        }
      }
    }
  });

  test('suradnice', () => {
    for (const task of allTasks(byId('suradnice'))) {
      const prompt = plain(task.prompt);
      const points = [...prompt.matchAll(/([AB])\[(−?\d+); (−?\d+)\]/g)].map((m) => [parseNumber(m[2])!, parseNumber(m[3])!]);
      const [x, y] = points[0];
      let image: number[] | null = null;
      if (/kvadrante/.test(prompt)) {
        const q = x > 0 ? (y > 0 ? 0 : 3) : y > 0 ? 1 : 2;
        assert.equal(task.correct, QUADRANTS[q], task.id);
        continue;
      }
      if (/podľa osi x/.test(prompt)) image = [x, -y];
      else if (/podľa osi y/.test(prompt)) image = [-x, y];
      else if (/stredovej/.test(prompt)) image = [-x, -y];
      else if (/posunieme/.test(prompt)) {
        const m = /o (\d+) jednot\S* (doprava|doľava) a o (\d+) jednot\S* (nahor|nadol)/.exec(prompt)!;
        image = [x + (m[2] === 'doprava' ? 1 : -1) * Number(m[1]), y + (m[4] === 'nahor' ? 1 : -1) * Number(m[3])];
      }
      if (image) {
        if (task.type === 'mc') {
          assert.equal(plain(task.correct), `[${image[0]}; ${image[1]}]`.replace(/-/g, '−'), `${task.id}: ${prompt}`);
        } else {
          const asked = /Akú (x|y)-ovú/.exec(prompt)![1];
          assert.equal(value(task), image[asked === 'x' ? 0 : 1], `${task.id}: ${prompt}`);
        }
      } else {
        const [bx, by] = points[1];
        assert.equal(value(task), Math.hypot(bx - x, by - y), `${task.id}: ${prompt}`);
      }
    }
  });
});

describe('súmernosť: answers re-computed from the drawn grid', () => {
  // Independent check: normalise a cell set (shift to 0,0, sort) and compare with its transforms.
  const norm = (cells: [number, number][]) => {
    const mx = Math.min(...cells.map(([x]) => x));
    const my = Math.min(...cells.map(([, y]) => y));
    return cells.map(([x, y]) => `${x - mx}:${y - my}`).sort().join(' ');
  };
  const transforms: Record<string, (c: [number, number]) => [number, number]> = {
    v: ([x, y]) => [-x, y],
    h: ([x, y]) => [x, -y],
    d1: ([x, y]) => [y, x],
    d2: ([x, y]) => [-y, -x],
    r180: ([x, y]) => [-x, -y],
  };
  const has = (cells: [number, number][], t: string) => norm(cells) === norm(cells.map(transforms[t]));
  // A polygon's textbook facts, written independently of the vertex computation.
  const AXES: Record<string, number> = {
    štvorec: 4,
    'obdĺžnik, ktorý nie je štvorcom': 2,
    'kosoštvorec, ktorý nie je štvorcom': 2,
    'rovnobežník, ktorý nie je obdĺžnikom ani kosoštvorcom': 0,
    'rovnoramenný lichobežník': 1,
    'pravouhlý lichobežník': 0,
    'rovnostranný trojuholník': 3,
    'rovnoramenný trojuholník, ktorý nie je rovnostranný': 1,
    'rôznostranný trojuholník': 0,
    'pravidelný šesťuholník': 6,
  };
  const CENTRAL = ['štvorec', 'obdĺžnik, ktorý nie je štvorcom', 'kosoštvorec, ktorý nie je štvorcom', 'rovnobežník, ktorý nie je obdĺžnikom ani kosoštvorcom', 'pravidelný šesťuholník'];

  test('every task', () => {
    for (const task of allTasks(byId('sumernost'))) {
      const g = task.grid;
      if (/vyfarbiť/.test(task.prompt)) {
        assert.ok(g && g.solution, task.id);
        const image = ([x, y]: [number, number]): [number, number] =>
          g.center ? [2 * g.center[0] - 1 - x, 2 * g.center[1] - 1 - y] : g.axis!.dir === 'v' ? [2 * g.axis!.at - 1 - x, y] : [x, 2 * g.axis!.at - 1 - y];
        const all = [...g.cells, ...g.solution];
        const keys = new Set(all.map(([x, y]) => `${x},${y}`));
        assert.ok(all.every((c) => keys.has(image(c).join(','))), `${task.id}: completed figure is not symmetric`);
        assert.ok(g.solution.every((c) => !g.cells.some((d) => d[0] === c[0] && d[1] === c[1])), task.id);
        // Nothing extra was added: every added cell is the image of a drawn one.
        assert.ok(g.solution.every((c) => g.cells.some((d) => image(d).join(',') === c.join(','))), task.id);
        assert.equal(value(task), g.solution.length, task.id);
        for (const [x, y] of all) assert.ok(x >= 0 && y >= 0 && x < g.cols && y < g.rows, `${task.id}: outside the grid`);
      } else if (g) {
        const axes = ['v', 'h', 'd1', 'd2'].filter((t) => has(g.cells, t)).length;
        // No pinwheel figures (quarter-turn symmetric without an axis): they can look like a swastika.
        const r90 = (c: [number, number]): [number, number] => [-c[1], c[0]];
        assert.ok(axes > 0 || norm(g.cells) !== norm(g.cells.map(r90)), `${task.id}: pinwheel figure`);
        const central = has(g.cells, 'r180');
        if (/Koľko osí/.test(task.prompt)) assert.equal(value(task), axes, task.id);
        else {
          const expected = axes && central ? 'aj stredovo' : axes ? 'ale nie je stredovo' : central ? 'ale nie je osovo' : 'ani';
          assert.ok(task.correct.includes(expected), `${task.id}: ${task.correct}`);
        }
      } else if (/stredovo súmerný\?$/.test(task.prompt)) {
        assert.ok(CENTRAL.includes(task.correct), task.id);
        for (const o of (task as { options: string[] }).options.filter((o) => o !== task.correct)) assert.ok(!CENTRAL.includes(o), o);
      } else {
        const name = /má (.+)\?$/.exec(task.prompt)![1];
        assert.equal(value(task), AXES[name], task.id);
      }
    }
  });
});

describe('second generators per topic – answers re-solved from the prompt', () => {
  test('percenta-zaklad', () => {
    for (const task of allTasks(byId('percenta-zaklad'))) {
      const n = numbersIn(task.prompt);
      const x = value(task);
      if (/na bicykli\?$/.test(task.prompt)) assert.equal(x, (n[0] * n[1]) / 100, task.id);
      else if (/Koľko percent/.test(task.prompt)) assert.ok(close(x, (n[1] / n[0]) * 100), task.id);
      else if (/stojí bicykel/.test(task.prompt)) assert.ok(close((x * n[1]) / 100, n[0]), `${task.id}: ${n} → ${x}`);
      else assert.ok(close(x, (n[0] * n[1]) / 100), `${task.id}: interest`);
      assert.ok(Number.isInteger(Math.round(x * 100)) && close(x * 100, Math.round(x * 100)), task.id);
    }
  });

  test('nsd', () => {
    for (const task of allTasks(byId('nsd'))) {
      const [a, b] = numbersIn(task.prompt);
      const g = gcd(a, b);
      assert.ok(g > 1 && a !== b && Math.min(a, b) >= 10, task.id);
      assert.equal(value(task), /jabĺk bude v jednom/.test(task.prompt) ? a / g : g, task.id);
    }
  });

  test('desatinne-operacie', () => {
    for (const task of allTasks(byId('desatinne-operacie'))) {
      const n = numbersIn(task.prompt);
      const x = value(task);
      const cents = (v: number) => Math.round(v * 100);
      if (/vydali\?$/.test(task.prompt)) {
        const [count, roll, milk, paid] = n;
        assert.ok(count >= 5, task.id);
        assert.equal(cents(x), cents(paid) - count * cents(roll) - cents(milk), task.id);
        assert.ok(x > 0, task.id);
      } else if (/ďalej ako Lea/.test(task.prompt)) assert.equal(cents(x), cents(n[0]) - cents(n[1]), task.id);
      else assert.ok(close(x, Math.round(n[0] * n[1] * 100) / 100) && close(n[0] * n[1] * 100, Math.round(n[0] * n[1] * 100)), `${task.id}: ${n}`);
    }
  });

  test('modus-median', async () => {
    const { median, mode } = await import('./templates/modus-median');
    for (const task of allTasks(byId('modus-median'))) {
      const list = numbersIn(task.prompt.split(':')[1]);
      if (/medián/.test(task.prompt)) assert.equal(value(task), median(list), task.id);
      else {
        assert.equal(value(task), mode(list), task.id);
        assert.notEqual(mode(list), null, `${task.id}: no single mode`);
      }
    }
  });

  test('povrch-kvadra', () => {
    for (const task of allTasks(byId('povrch-kvadra'))) {
      const n = numbersIn(task.prompt);
      const x = value(task);
      if (n.length === 1) assert.equal(x, 6 * n[0] * n[0], task.id);
      else {
        const [a, b, c] = n;
        const open = /nemá veko|dna a stien/.test(task.prompt);
        assert.ok(close(x, open ? a * b + 2 * (a * c + b * c) : 2 * (a * b + a * c + b * c)), `${task.id}: ${n} → ${x}`);
      }
    }
  });
});

describe('second generators, batch 2 – answers re-solved from the prompt', () => {
  /** Whole-degree angles in a prompt: "α = 63°". */
  const degrees = (text: string) => [...text.matchAll(/(\d+)°/g)].map((m) => Number(m[1]));

  test('uhly-rovnobezky', () => {
    for (const task of allTasks(byId('uhly-rovnobezky'))) {
      const a = degrees(task.prompt);
      const x = value(task);
      if (/striedavý\?$/.test(task.prompt)) assert.equal(x, a[0], task.id);
      else if (/vedľajší k uhlu β\?$/.test(task.prompt)) assert.equal(x, 180 - a[0], task.id);
      else if (/vonkajší uhol/.test(task.prompt)) assert.equal(x, a[0] + a[1], task.id);
      else if (/Štvoruholník/.test(task.prompt)) assert.equal(x, 360 - a[0] - a[1] - a[2], task.id);
      else {
        const n = Number(Object.entries(POLYGONS_GEN).find(([, name]) => task.prompt.includes(name))![0]);
        assert.equal(x, ((n - 2) * 180) / n, task.id);
      }
      assert.ok(Number.isInteger(x) && x > 0 && x < 180, task.id);
    }
  });

  test('stvoruholniky', () => {
    for (const task of allTasks(byId('stvoruholniky'))) {
      const n = numbersIn(task.prompt.replace(/vₐ/g, ''));
      const x = value(task);
      if (/rovnobežníka/.test(task.prompt)) assert.equal(x, n[0] * n[1], task.id);
      else if (/kosoštvorca/.test(task.prompt) || /Pravouhlý/.test(task.prompt)) assert.ok(close(x, (n[0] * n[1]) / 2), task.id);
      else if (/druhá strana/.test(task.prompt)) assert.equal(x * n[1], n[0], task.id);
      else {
        const [a, c, b] = n;
        assert.ok(c < a && 2 * b > a - c, `${task.id}: not a trapezoid`);
        assert.equal(x, a + c + 2 * b, task.id);
      }
    }
  });

  test('kruh-ulohy', () => {
    for (const task of allTasks(byId('kruh-ulohy'))) {
      const n = numbersIn(task.prompt.replace('π = 3,14', ''));
      const x = value(task);
      if (/otočí/.test(task.prompt)) {
        const [d, s] = n;
        assert.ok(close(x * 3.14 * (d / 100), s), `${task.id}: ${d} cm, ${s} m → ${x}`);
        assert.ok(Number.isInteger(x), task.id);
      } else if (/polomer\?/.test(task.prompt)) assert.ok(close(2 * 3.14 * x, n[0]), task.id);
      else if (/chodníka\?/.test(task.prompt)) {
        const [r, w] = n;
        assert.ok(close(x, 3.14 * ((r + w) ** 2 - r * r)), task.id);
      } else assert.ok(close(x, (3.14 * (n[0] / 2) ** 2) / 2), task.id);
      assert.ok(close(x * 100, Math.round(x * 100)), `${task.id}: more than 2 decimals`);
    }
  });

  test('zaporne-cisla', () => {
    for (const task of allTasks(byId('zaporne-cisla'))) {
      const n = numbersIn(task.prompt);
      const x = value(task);
      if (/oteplilo/.test(task.prompt)) assert.equal(x, n[1] - n[0], task.id);
      else if (/ráno\?$/.test(task.prompt)) assert.ok(x === n[0] - n[1] && x < 0, task.id);
      else if (/potápačom/.test(task.prompt)) assert.equal(x, n[0] + n[1], task.id);
      else {
        assert.equal(x, Math.min(...n), task.id);
        assert.equal(task.type, 'mc', task.id);
      }
    }
  });
});

describe('batch 5 – answers re-solved from the prompt', () => {
  test('mierka', () => {
    for (const task of allTasks(byId('mierka'))) {
      const scaleMatch = /1 : ([\d\s\u00a0]+)/.exec(task.prompt)!;
      const m = parseNumber(scaleMatch[1])!;
      const rest = task.prompt.replace(scaleMatch[0], '');
      const n = numbersIn(rest);
      const x = value(task);
      if (/skutočná vzdialenosť obcí/.test(task.prompt)) assert.ok(close(x, (n[0] * m) / 100_000), task.id);
      else if (/Koľko centimetrov/.test(task.prompt)) assert.ok(close(x, (n[0] * 100_000) / m), task.id);
      else if (/obývačka/.test(task.prompt)) assert.ok(close(x, (n[0] * m) / 100), task.id);
      else {
        const [d, v] = n;
        assert.ok(close(x, (d * m) / 100_000 / v), `${task.id}: ${d} cm, ${v} km/h → ${x}`);
        assert.ok(close(x * 2, Math.round(x * 2)), task.id);
      }
    }
  });

  test('priama-umernost', () => {
    for (const task of allTasks(byId('priama-umernost'))) {
      const [a1, b1, a2] = numbersIn(task.prompt);
      assert.notEqual(a1, a2, task.id);
      // Printer: "15 strán za 3 min … za 11 min" – the known pair is written the other way round.
      const expected = /Tlačiareň/.test(task.prompt) ? (a1 * a2) / b1 : (b1 * a2) / a1;
      assert.ok(close(value(task), expected), `${task.id}: ${a1}, ${b1}, ${a2} → ${task.correct}`);
    }
  });

  test('pohyb', () => {
    /** "2 hodiny 30 minút" / "45 minút" in a prompt → minutes. */
    const minutesIn = (text: string) => {
      const h = /(\d+)[\s\u00a0]hod/.exec(text);
      const m = /(\d+)[\s\u00a0]min/.exec(text);
      return (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0);
    };
    for (const task of allTasks(byId('pohyb'))) {
      const x = value(task);
      if (/Cyklista išiel/.test(task.prompt)) {
        const v = numbersIn(task.prompt.split('rýchlosťou')[1])[0];
        assert.ok(close(x, (v * minutesIn(task.prompt)) / 60), task.id);
      } else if (/Vlak/.test(task.prompt)) {
        const [s, v] = numbersIn(task.prompt);
        assert.ok(close(x, (s / v) * 60) && Number.isInteger(x), task.id);
      } else if (/Bežkyňa/.test(task.prompt)) {
        const s = numbersIn(task.prompt)[0];
        assert.ok(close(x, s / (minutesIn(task.prompt.split(' za ')[1]) / 60)), task.id);
      } else {
        const [s, v1, v2] = numbersIn(task.prompt);
        assert.ok(close(x, (s / (v1 + v2)) * 60) && Number.isInteger(x), task.id);
      }
    }
  });

  test('vzorec: every option checked by substituting numbers', async () => {
    const { FORMULAS } = await import('./templates/vzorec');
    const js = (expr: string) => expr.replace(/:/g, '/').replace(/·/g, '*').replace(/−/g, '-');
    const letters = (s: string) => [...new Set(s.match(/[A-Za-z]/g) ?? [])];
    /** Does "t = s : v" make "v = s : t" true for these values of the other letters? */
    const satisfies = (formula: string, option: string, vals: Record<string, number>) => {
      const [target, rhs] = option.split(' = ');
      const names = Object.keys(vals);
      const all = { ...vals, [target]: new Function(...names, `return ${js(rhs)};`)(...names.map((n) => vals[n])) };
      const [l, r] = formula.split(' = ');
      const keys = Object.keys(all);
      const f = (e: string) => new Function(...keys, `return ${js(e)};`)(...keys.map((k) => all[k]));
      return Math.abs(f(l) - f(r)) < 1e-9;
    };
    const rng = createRng(7);
    for (const f of FORMULAS) {
      const others = letters(f.formula).filter((l) => l !== f.target);
      const trials = Array.from({ length: 40 }, () => Object.fromEntries(others.map((l) => [l, rng.int(1, 30)])));
      assert.ok(trials.every((v) => satisfies(f.formula, f.correct, v)), `${f.formula}: ${f.correct} is wrong`);
      for (const w of f.wrong) assert.ok(trials.some((v) => !satisfies(f.formula, w, v)), `${f.formula}: ${w} is never wrong`);
      for (let i = 0; i < 100; i++) {
        const vals = f.values(rng);
        if (!vals) continue;
        const [l, r] = f.formula.split(' = ');
        const keys = Object.keys(vals);
        const ev = (e: string) => new Function(...keys, `return ${js(e)};`)(...keys.map((k) => vals[k]));
        assert.ok(Math.abs(ev(l) - ev(r)) < 1e-9 && Number.isInteger(vals[f.target]), `${f.formula}: ${JSON.stringify(vals)}`);
      }
    }
    for (const task of allTasks(byId('vzorec')).filter((t) => t.type === 'open')) {
      const f = FORMULAS.find((x) => task.prompt.replace(/ /g, ' ').includes(x.formula))!;
      const given = Object.fromEntries([...task.prompt.replace(/ /g, ' ').matchAll(/([A-Za-z]) = (−?\d+)/g)].filter((m) => m[1] !== f.formula.split(' = ')[0] || !f.formula.startsWith(`${m[1]} = ${m[2]}`)).map((m) => [m[1], parseNumber(m[2])!]));
      delete given[f.target];
      for (const l of letters(f.formula)) if (l !== f.target) assert.ok(l in given, `${task.id}: ${l} missing`);
      const rhs = f.correct.split(' = ')[1];
      const names = Object.keys(given);
      const expected = new Function(...names, `return ${js(rhs)};`)(...names.map((n) => given[n]));
      assert.ok(close(value(task), expected), `${task.id}: ${task.correct} ≠ ${expected}`);
    }
  });

  test('percenta-v-praxi', () => {
    for (const task of allTasks(byId('percenta-v-praxi'))) {
      const nums = numbersIn(task.prompt);
      const x = value(task);
      if (/obsaden/.test(task.prompt)) {
        const [p1, n, p2] = nums;
        assert.ok(close(x, (n * 100) / (p2 - p1)) && Number.isInteger(x), task.id);
        assert.ok(Number.isInteger((x * p1) / 100) && n >= 5, task.id);
      } else if (/Lyže/.test(task.prompt)) {
        const [price, p] = nums;
        const sale = (price * (100 - p)) / 100;
        assert.ok(close(sale * (1 + x / 100), price), task.id);
      } else if (/sledovateľov/.test(task.prompt)) {
        const [a, p] = nums;
        const steps = { 'v januári v marci': 2, 'v januári v apríli': 3, 'v septembri v novembri': 2, 'v septembri v decembri': 3, 'v marci v máji': 2 }[
          [...task.prompt.matchAll(/v (januári|marci|apríli|máji|septembri|novembri|decembri)/g)].map((m) => m[0]).join(' ')
        ]!;
        assert.ok(steps, task.id);
        assert.ok(close(x, a * (1 + p / 100) ** steps) && Number.isInteger(x), task.id);
      } else if (/Babka/.test(task.prompt)) {
        const [deposit, p] = nums;
        assert.ok(close(x, Math.round(deposit * (1 + p / 100) ** 2 * 100) / 100), task.id);
        assert.ok(close(x * 100, Math.round(x * 100)), task.id);
      } else {
        const [old, fresh] = nums;
        assert.ok(close(x, ((fresh - old) / old) * 100), task.id);
      }
    }
  });

  test('zlomky-celok', () => {
    const fracs = (text: string) => [...text.matchAll(/(\d+)\/(\d+)/g)].map((m) => Number(m[1]) / Number(m[2]));
    for (const task of allTasks(byId('zlomky-celok'))) {
      const f = fracs(task.prompt);
      const nums = numbersIn(task.prompt.replace(/\d+\/\d+/g, ''));
      if (/útulok/.test(task.prompt)) {
        assert.ok(close(value(task), nums[0] / f[0]), task.id);
      } else if (/súboru/.test(task.prompt)) {
        assert.ok(close(value(task), nums[0] / (1 - f[0])) && Number.isInteger(value(task)), task.id);
      } else if (/Turisti/.test(task.prompt)) {
        const expected = (1 - f[0]) * (1 - f[1]);
        assert.ok(close(fractionValue(task.correct)!, expected), task.id);
        assert.equal(gcd(...(task.correct.split('/').map(Number) as [number, number])), 1, `${task.id}: not in lowest terms`);
      } else if (/Záhrada/.test(task.prompt)) {
        const area = nums[0];
        assert.ok(close(value(task), area * (1 - f[0]) * f[1]) && Number.isInteger(value(task)), task.id);
      } else {
        const rest = nums[0];
        assert.ok(close(value(task), rest / (1 - f[0] - f[1])) && Number.isInteger(value(task)), task.id);
      }
    }
  });

  test('rovnice-zlomky', () => {
    for (const task of allTasks(byId('rovnice-zlomky'))) {
      const eq = /(?:rovnic[ue]|platí) (.+?)[.?]$/.exec(task.prompt.replace(/ /g, ' '))?.[1];
      assert.ok(eq, task.id);
      const [lhs, rhs] = eq!.split(' = ').map(toJs);
      const x = value(task);
      assert.ok(Number.isInteger(x), task.id);
      assert.ok(close(lhs(x), rhs(x)), `${task.id}: x = ${x} does not solve ${eq}`);
      assert.ok(!close(lhs(x + 1), rhs(x + 1)), `${task.id}: ${eq} is not a single-solution equation`);
    }
  });

  test('vedecky-zapis', () => {
    const SUP: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
    /** "1,018 · 10⁷" → 10 180 000 */
    const sciValue = (s: string) => {
      const m = /(\d+(?:,\d+)?) · 10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/.exec(s);
      return m ? parseNumber(m[1])! * 10 ** Number([...m[2]].map((c) => SUP[c]).join('')) : null;
    };
    for (const task of allTasks(byId('vedecky-zapis'))) {
      if (/bez mocniny/.test(task.prompt)) {
        assert.ok(close(value(task), sciValue(task.prompt)!), task.id);
      } else if (/väčšie ako/.test(task.prompt)) {
        const v = sciValue(task.correct)!;
        const words: Record<string, number> = { tisíc: 1e3, '10 tisíc': 1e4, '100 tisíc': 1e5, '1 milión': 1e6, '10 miliónov': 1e7, '100 miliónov': 1e8 };
        const [, low, high] = /väčšie ako (.+?) a zároveň menšie ako (.+?)\?/.exec(task.prompt.replace(/ /g, ' '))!;
        assert.ok(v > words[low] && v < words[high], task.id);
        for (const o of task.type === 'mc' ? task.options.filter((o) => o !== task.correct) : []) {
          const ov = sciValue(o)!;
          assert.ok(!(ov > words[low] && ov < words[high]), `${task.id}: ${o} also fits`);
        }
      } else {
        const big = numbersIn(task.prompt)[0];
        const [mant, n] = task.type === 'open' ? [big / 10 ** value(task), value(task)] : [parseNumber(task.correct)!, 0];
        if (task.type === 'open') assert.ok(mant >= 1 && mant < 10, task.id);
        else {
          assert.ok(close(sciValue(task.correct)!, big), task.id);
          for (const o of task.options.filter((o) => o !== task.correct)) assert.ok(!close(sciValue(o)!, big), `${task.id}: ${o}`);
        }
        void n;
      }
    }
  });

  test('delitelnost-pravidla', () => {
    const WORDS: Record<string, number> = { dvomi: 2, tromi: 3, štyrmi: 4, piatimi: 5, deviatimi: 9 };
    for (const task of allTasks(byId('delitelnost-pravidla'))) {
      if (/\*/.test(task.prompt)) {
        const pattern = /(\d*\*\d*)/.exec(task.prompt)![1];
        const divs = [...task.prompt.matchAll(/(dvomi|tromi|štyrmi|piatimi|deviatimi)/g)].map((m) => WORDS[m[1]]);
        const fits = Array.from({ length: 10 }, (_, d) => d).filter((d) => divs.every((k) => Number(pattern.replace('*', String(d))) % k === 0));
        assert.deepEqual(fits, [value(task)], `${task.id}: ${pattern} / ${divs}`);
      } else {
        const [a, b, c] = numbersIn(task.prompt.replace(/6\.00/, ''));
        assert.equal(value(task), lcm(lcm(a, b), c), task.id);
        assert.ok(a >= 5, task.id);
      }
    }
  });

  test('priemer-v-praxi', () => {
    for (const task of allTasks(byId('priemer-v-praxi'))) {
      const nums = numbersIn(task.prompt);
      const x = value(task);
      if (/tábore/.test(task.prompt)) {
        const [kids, all, avgAll, leader] = nums;
        assert.equal(all, kids + 1, task.id);
        assert.ok(close(x, (all * avgAll - leader) / kids), task.id);
      } else if (/Mária/.test(task.prompt)) {
        const [k, avg, target] = nums;
        assert.ok(close((k * avg + x) / (k + 1), target) && x <= 50, task.id);
      } else {
        const [avg, a, b, c] = nums;
        const times = /dvakrát/.test(task.prompt) ? 2 : 3;
        assert.ok(close(a + b + c + x + times * x, 5 * avg) && Number.isInteger(x), task.id);
      }
    }
  });
});

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** Whether a statement about the teams' points (data-v-praxi, „sutaz“) is true. */
function claimTrue(statement: string, points: Record<string, number>): boolean {
  const s = plain(statement);
  const values = Object.values(points);
  const total = sum(values);
  let m: RegExpExecArray | null;
  if ((m = /^Najviac bodov získali (\S+)\.$/.exec(s))) return points[m[1]] === Math.max(...values);
  if ((m = /^(\S+) získali o (\d+) \S+ viac ako (\S+)\.$/.exec(s))) return points[m[1]] - points[m[3]] === Number(m[2]);
  if ((m = /^Všetky družstvá spolu získali (\d+) \S+\.$/.exec(s))) return total === Number(m[1]);
  if ((m = /^(\S+) získali viac ako dvakrát toľko bodov ako (\S+)\.$/.exec(s))) return points[m[1]] > 2 * points[m[2]];
  if ((m = /^Priemerný počet bodov na jedno družstvo je (.+)\.$/.exec(s))) return close(total / 5, parseNumber(m[1])!);
  if ((m = /^Rozdiel medzi najvyšším a najnižším počtom bodov je (\d+)\.$/.exec(s))) return Math.max(...values) - Math.min(...values) === Number(m[1]);
  throw new Error(`Unknown statement: ${s}`);
}

/** All orders of 0 … n − 1. */
function permutations(n: number): number[][] {
  if (n === 0) return [[]];
  return permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}

describe('batch 2 (data, relations, probability, counting) – answers re-solved from the prompt', () => {
  test('data-v-praxi', () => {
    for (const task of allTasks(byId('data-v-praxi'))) {
      const prompt = plain(task.prompt);
      if (/kníh/.test(prompt)) {
        const k = Number(/aspoň (\d)/.exec(prompt)![1]);
        const bars = task.chart!.bars;
        bars.slice(0, 4).forEach((b, i) => assert.ok(plain(b.label).startsWith(`${i} `), `${task.id}: ${b.label}`));
        const share = (sum(bars.slice(k).map((b) => b.value)) / sum(bars.map((b) => b.value))) * 100;
        assert.ok(Math.abs((share % 1) - 0.5) > 0.05, `${task.id}: ${share} is too close to x,5`);
        assert.equal(value(task), Math.round(share), task.id);
      } else if (/krúžok/.test(prompt)) {
        const n = numbersIn(prompt)[0];
        const club = /chodí na (\S+) krúžok\?$/.exec(prompt)![1];
        const rows = task.table!.rows;
        assert.equal(rows.filter((r) => r[1] === '?').length, 1, task.id);
        assert.equal(rows.find((r) => r[1] === '?')![0].toLowerCase(), club, task.id);
        const known = sum(rows.filter((r) => r[1] !== '?').map((r) => parseNumber(r[1])!));
        assert.equal(value(task), (n * (100 - known)) / 100, task.id);
        assert.ok(Number.isInteger(value(task)) && value(task) > 0, task.id);
      } else if (/návštevníkov/.test(prompt)) {
        const rows = task.table!.rows;
        const growth = (r: string[]) => ((parseNumber(r[2])! - parseNumber(r[1])!) / parseNumber(r[1])!) * 100;
        if (task.type === 'open') {
          const gen = /stúpol počet návštevníkov (.+?) v roku 2025/.exec(prompt)![1];
          const row = rows.find((r) => r[0] === PLACES.find((pl) => pl.gen === gen)!.nom)!;
          assert.ok(Math.abs((growth(row) % 1) - 0.5) > 0.05, task.id);
          assert.equal(value(task), Math.round(growth(row)), task.id);
        } else {
          const p = numbersIn(prompt.split('o viac ako')[1])[0];
          assert.deepEqual(rows.filter((r) => growth(r) > p).map((r) => r[0]), [task.correct], task.id);
          const rise = (r: string[]) => parseNumber(r[2])! - parseNumber(r[1])!;
          const biggest = rows.reduce((a, r) => (rise(r) > rise(a) ? r : a));
          assert.notEqual(biggest[0], task.correct, `${task.id}: the biggest rise in people gives the answer away`);
        }
      } else {
        assert.equal(task.type, 'mc', task.id);
        const points = Object.fromEntries(task.chart!.bars.map((b) => [b.label, b.value]));
        if (task.type === 'mc') {
          for (const o of task.options) assert.equal(claimTrue(o, points), o !== task.correct, `${task.id}: ${o}`);
        }
      }
    }
  });

  test('umernost-dve', () => {
    for (const task of allTasks(byId('umernost-dve'))) {
      const prompt = plain(task.prompt);
      const nums = numbersIn(prompt);
      const x = value(task);
      assert.ok(Number.isInteger(x) && x > 0, task.id);
      if (/tlačiarní/.test(prompt)) {
        const [t1, m1, p1, t2, m2] = nums;
        assert.ok(close(x, (p1 / (m1 * t1)) * m2 * t2), task.id);
      } else if (/robotníkov/.test(prompt)) {
        const [n1, h1, t1, n2, h2] = nums;
        assert.ok(close(x * n2 * h2, n1 * h1 * t1), task.id);
      } else if (/maliarov/.test(prompt)) {
        const [t1, n1, d, n2] = nums;
        assert.equal(/zvýšil/.test(prompt), n2 > n1, task.id);
        // The work done before and after the change adds up to the whole job.
        assert.ok(close(n1 * d + n2 * (x - d), n1 * t1) && x > d, task.id);
      } else {
        const [n1, t1, t2] = nums;
        assert.ok(x * t2 >= n1 * t1 && (x - 1) * t2 < n1 * t1, `${task.id}: ${x}`);
      }
    }
  });

  test('pravdepodobnost-viac', () => {
    const isPrime = (n: number) => n > 1 && upTo(n - 1).every((d) => d === 1 || n % d !== 0);
    const CARDS: Record<string, (x: number) => boolean> = {
      'číslo deliteľné tromi': (x) => x % 3 === 0,
      'číslo deliteľné štyrmi': (x) => x % 4 === 0,
      'číslo deliteľné šiestimi': (x) => x % 6 === 0,
      'číslo deliteľné siedmimi': (x) => x % 7 === 0,
      'číslo deliteľné deviatimi': (x) => x % 9 === 0,
      prvočíslo: isPrime,
      'číslo deliteľné tromi alebo piatimi': (x) => x % 3 === 0 || x % 5 === 0,
      'dvojciferné číslo s rovnakými ciframi': (x) => x >= 10 && x <= 99 && x % 11 === 0,
    };
    const fractionIs = (task: Task, num: number, den: number) => {
      const f = parseFraction(task.correct)!;
      assert.equal(gcd(f.num, f.den), 1, `${task.id}: ${task.correct} not in lowest terms`);
      assert.equal(f.num * den, num * f.den, `${task.id}: ${task.correct} ≠ ${num}/${den}`);
    };
    for (const task of allTasks(byId('pravdepodobnost-viac'))) {
      const prompt = plain(task.prompt);
      if (/tombol/.test(prompt)) {
        const [n, w, p] = numbersIn(prompt);
        const x = value(task);
        const chance = /výherných lístkov treba/.test(prompt) ? (w + x) / (n + x) : w / (n + x);
        assert.ok(Number.isInteger(x) && x > 0 && close(chance * 100, p), `${task.id}: ${x}`);
        assert.ok(!close((w / n) * 100, p), task.id);
      } else if (/kartičiek/.test(prompt)) {
        const n = numbersIn(prompt)[0];
        const fits = CARDS[/bude (.+)\? Výsledok/.exec(prompt)![1]];
        assert.ok(close(value(task), (upTo(n).filter(fits).length / n) * 100), task.id);
      } else if (/kockami/.test(prompt)) {
        const greater = /väčší ako (\d+)/.exec(prompt);
        const s = Number(greater ? greater[1] : /súčet bude (\d+)\?/.exec(prompt)![1]);
        const pairs = upTo(6).flatMap((a) => upTo(6).map((b) => a + b));
        fractionIs(task, pairs.filter((t) => (greater ? t > s : t === s)).length, 36);
      } else {
        const [list, rest] = prompt.split('. Bez pozerania');
        const set = /cukrík/.test(prompt) ? BAG_ITEMS.cukrik : BAG_ITEMS.zeton;
        const kinds = Object.values(set.kinds) as { one: string; few: string; many: string }[];
        const counts = new Map<string, number>();
        for (const k of kinds) {
          const m = new RegExp(`(\\d+) (${k.few}|${k.many}|${k.one})(,| a|$)`).exec(list);
          if (m) counts.set(k.one, Number(m[1]));
        }
        const first = /(?:vzal|vytiahol) (.+?) a /.exec(rest)![1];
        const target = /(?:vezme|vytiahne) (.+?)\?/.exec(rest)![1];
        assert.ok(counts.has(first) && counts.has(target), `${task.id}: ${prompt}`);
        const total = sum([...counts.values()]);
        fractionIs(task, counts.get(target)! - (first === target ? 1 : 0), total - 1);
      }
    }
  });

  test('kombinatorika-podmienky: counted by listing every arrangement', () => {
    for (const task of allTasks(byId('kombinatorika-podmienky'))) {
      const prompt = plain(task.prompt);
      const nums = numbersIn(prompt);
      let count: number;
      if (/atlasy/.test(prompt)) {
        const n = nums[0];
        count = permutations(n).filter((p) => [p[0], p[n - 1]].sort().join() === '0,1').length;
      } else if (/encyklopédie/.test(prompt)) {
        count = permutations(nums[0]).filter((p) => Math.abs(p.indexOf(0) - p.indexOf(1)) === 1).length;
      } else if (/vlajku/.test(prompt)) {
        const k = nums[0];
        const flags = upTo(k).flatMap((a) => upTo(k).flatMap((b) => upTo(k).map((c) => [a, b, c])));
        if (/susedné/.test(prompt)) count = flags.filter(([a, b, c]) => a !== b && b !== c).length;
        else if (/inú farbu/.test(prompt)) count = flags.filter(([a, b, c]) => new Set([a, b, c]).size === 3).length;
        else count = flags.length;
      } else if (/obed/.test(prompt)) {
        const [a, b, c] = nums;
        // Dessert 0 = none.
        count = upTo(a).flatMap(() => upTo(b).flatMap(() => [0, ...upTo(c)])).length;
      } else {
        const n = nums[0];
        count = upTo(n).flatMap((i) => upTo(n).filter((j) => i < j)).length;
      }
      assert.equal(value(task), count, `${task.id}: ${prompt}`);
    }
  });

  test('automat: the machine is run from its description', () => {
    const OPS: [RegExp, (a: number, b: number) => (x: number) => number][] = [
      [/^vynásobí ho číslom (\d+) a od výsledku odčíta (\d+)$/, (a, b) => (x) => a * x - b],
      [/^pripočíta k nemu (\d+) a súčet vydelí číslom (\d+)$/, (a, b) => (x) => (x + a) / b],
      [/^odčíta od neho (\d+) a rozdiel vynásobí číslom (\d+)$/, (a, b) => (x) => (x - a) * b],
      [/^vydelí ho dvomi a k výsledku pripočíta (\d+)$/, (a) => (x) => x / 2 + a],
    ];
    const op = (text: string) => {
      for (const [re, make] of OPS) {
        const m = re.exec(text);
        if (m) return make(Number(m[1]), Number(m[2]));
      }
      throw new Error(`Unknown step: ${text}`);
    };
    const CONDITIONS: Record<string, (x: number) => boolean> = {
      párne: (x) => x % 2 === 0,
      'deliteľné tromi': (x) => x % 3 === 0,
      'väčšie ako 10': (x) => x > 10,
      záporné: (x) => x < 0,
    };
    for (const task of allTasks(byId('automat'))) {
      const prompt = plain(task.prompt);
      const [, cond, yes, no] = /ak je číslo (.+?), (.+?); ak nie je, (.+?)\./.exec(prompt)!;
      const run = (x: number) => (CONDITIONS[cond](x) ? op(yes)(x) : op(no)(x));
      const after = (phrase: string) => parseNumber(new RegExp(`${phrase} ([−-]?\\d+)`).exec(prompt)![1])!;
      if (/ešte raz/.test(prompt)) {
        const x = after('Do automatu vložíme');
        assert.equal(value(task), run(run(x)), task.id);
        assert.notEqual(CONDITIONS[cond](x), CONDITIONS[cond](run(x)), `${task.id}: both passes take the same branch`);
      } else if (/vyšlo číslo/.test(prompt)) {
        const y = after('vyšlo číslo');
        const inputs = Array.from({ length: 4001 }, (_, i) => i - 2000).filter((v) => run(v) === y);
        assert.deepEqual(inputs, [value(task)], task.id);
      } else {
        assert.equal(value(task), run(after('ak doň vložíme')), task.id);
      }
      assert.ok(Number.isInteger(value(task)), task.id);
    }
  });
});

describe('batch 3 (geometry) – answers re-solved from the prompt and the drawing', () => {
  test('obsah-v-sieti: area from the drawn vertices', () => {
    const NAMES: Record<string, number> = { trojuholník: 3, štvoruholník: 4, päťuholník: 5, šesťuholník: 6, štvorec: 4 };
    for (const task of allTasks(byId('obsah-v-sieti'))) {
      const pts = task.grid!.polygon!;
      const n = pts.length;
      const shape = /nakreslený (\S+?)[,.]/.exec(task.prompt)![1];
      assert.equal(n, NAMES[shape], `${task.id}: ${shape} with ${n} vertices`);
      assert.ok(pts.every(([x, y]) => x >= 0 && x <= task.grid!.cols && y >= 0 && y <= task.grid!.rows), task.id);
      // Convex and without repeated or collinear vertices: every turn goes the same way.
      const turns = pts.map(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % n];
        const [x3, y3] = pts[(i + 2) % n];
        return Math.sign((x2 - x1) * (y3 - y2) - (y2 - y1) * (x3 - x2));
      });
      assert.ok(turns.every((t) => t === turns[0] && t !== 0), `${task.id}: not convex`);
      if (shape === 'štvorec') {
        const sides = pts.map(([x1, y1], i) => (pts[(i + 1) % n][0] - x1) ** 2 + (pts[(i + 1) % n][1] - y1) ** 2);
        assert.ok(sides.every((s) => s === sides[0]), task.id);
        assert.ok(!pts.some(([x], i) => x === pts[(i + 1) % n][0]), `${task.id}: a side lies on a grid line`);
      }
      const twice = Math.abs(pts.reduce((s, [x1, y1], i) => s + x1 * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * y1, 0));
      const side = numbersIn(task.prompt.split('meria')[1])[0];
      assert.ok(close(value(task), (twice / 2) * side * side), `${task.id}: ${task.correct}`);
    }
  });

  test('uhly-v-praxi', () => {
    for (const task of allTasks(byId('uhly-v-praxi'))) {
      const prompt = plain(task.prompt);
      const x = value(task);
      if (/zvierajú/.test(prompt)) {
        const [h, m] = /o (\d+)\.(\d+)\?/.exec(prompt)!.slice(1).map(Number);
        const raw = Math.abs((h % 12) * 30 + m / 2 - m * 6);
        assert.ok(close(x, Math.min(raw, 360 - raw)), `${task.id}: ${prompt}`);
      } else if (/otočí/.test(prompt)) {
        const [h1, m1, h2, m2] = /od (\d+)\.(\d+) do (\d+)\.(\d+)/.exec(prompt)!.slice(1).map(Number);
        const minutes = h2 * 60 + m2 - (h1 * 60 + m1);
        assert.ok(minutes > 0, task.id);
        assert.ok(close(x, minutes * (/hodinová/.test(prompt) ? 0.5 : 6)), `${task.id}: ${prompt}`);
      } else if (/lichobežníku/.test(prompt)) {
        const a = numbersIn(prompt)[0];
        const ask = /pri vrchole ([BCD])\?/.exec(prompt)![1];
        assert.equal(x, ask === 'B' ? a : 180 - a, task.id);
      } else {
        const [, at, e, ask] = /vonkajší uhol pri vrchole ([AC]) veľkosť (\d+)°.*pri vrchole ([ABC])\?/.exec(prompt)!.map((s, i) => (i === 2 ? Number(s) : s)) as [string, string, number, string];
        const gamma = at === 'C' ? 180 - e : 180 - 2 * (180 - e);
        const base = (180 - gamma) / 2;
        assert.ok(gamma > 0 && base > 0, task.id);
        assert.ok(close(x, ask === 'C' ? gamma : base), `${task.id}: ${prompt}`);
      }
    }
  });

  test('telesa-v-praxi', () => {
    for (const task of allTasks(byId('telesa-v-praxi'))) {
      const prompt = plain(task.prompt);
      const nums = numbersIn(prompt);
      const x = value(task);
      if (/krabice/.test(prompt)) {
        const [a, b, c, k] = nums;
        assert.equal(x, Math.floor(a / k) * Math.floor(b / k) * Math.floor(c / k), task.id);
        assert.notEqual(x, Math.floor((a * b * c) / k ** 3), `${task.id}: dividing volumes would also work`);
      } else if (/do radu/.test(prompt)) {
        const [n, a] = nums;
        assert.equal(x, 2 * (a * a + 2 * a * n * a), task.id);
      } else if (/rozrežeme/.test(prompt)) {
        const [a, b] = nums;
        assert.equal(a % b, 0, task.id);
        assert.equal(x, (a / b) ** 3 * 6 * b * b - 6 * a * a, task.id);
      } else if (/Aký objem/.test(prompt)) {
        const [a, b, h] = nums;
        assert.ok(close(x, a * b * h), task.id);
      } else {
        const [a, b, v] = nums;
        assert.ok(close(x * a * b, v), task.id);
      }
    }
  });

  test('jednotky-v-praxi', () => {
    const SIZE: Record<string, number> = { 'mm²': 1, 'cm²': 100, 'dm²': 10_000, 'm²': 1_000_000, 'cm³': 1, ml: 1, 'dm³': 1000, l: 1000, 'm³': 1_000_000 };
    const minutesOf = (t: string) => Number(t.split('.')[0]) * 60 + Number(t.split('.')[1]);
    for (const task of allTasks(byId('jednotky-v-praxi'))) {
      const prompt = plain(task.prompt);
      if (/Ktorá z hodnôt/.test(prompt)) {
        assert.equal(task.type, 'mc', task.id);
        if (task.type !== 'mc') continue;
        const amount = (o: string) => parseNumber(o)! * SIZE[plain(o).split(' ').pop()!];
        const values = task.options.map(amount);
        const target = /najväčšia/.test(prompt) ? Math.max(...values) : Math.min(...values);
        assert.equal(values.filter((v) => close(v, target)).length, 1, task.id);
        assert.ok(close(amount(task.correct), target), `${task.id}: ${task.options.join(' | ')}`);
        assert.equal(new Set(task.options.map((o) => plain(o).split(' ').pop())).size, 4, `${task.id}: units repeat`);
      } else if (/obkladačkami/.test(prompt)) {
        const [w, h, p, q, n] = numbersIn(prompt);
        const tiles = ((w * 100) / p) * ((h * 100) / q);
        assert.ok(Number.isInteger((w * 100) / p) && Number.isInteger((h * 100) / q), task.id);
        assert.equal(value(task), Math.ceil(tiles / n), task.id);
        assert.notEqual(tiles % n, 0, task.id);
      } else if (/odišiel/.test(prompt)) {
        const start = minutesOf(/o (\d+\.\d+)\./.exec(prompt)![1]);
        const m = /trvala (\d+) h(?: (\d+) min)?/.exec(prompt)!;
        const end = (start + Number(m[1]) * 60 + Number(m[2] ?? 0)) % 1440;
        assert.equal(task.correct, `${Math.floor(end / 60)}.${String(end % 60).padStart(2, '0')}`, `${task.id}: ${prompt}`);
      } else {
        const [start, end] = [...prompt.matchAll(/(\d+\.\d+)/g)].map((m) => minutesOf(m[1]));
        assert.equal(value(task), (end - start + 1440) % 1440, `${task.id}: ${prompt}`);
      }
    }
  });

  test('mierka-obsah', () => {
    for (const task of allTasks(byId('mierka-obsah'))) {
      const prompt = plain(task.prompt);
      const x = value(task);
      const scales = [...prompt.matchAll(/1 : ([\d ]+\d)/g)].map((m) => parseNumber(m[1])!);
      if (/ihrisko/.test(prompt)) {
        const [a, b] = numbersIn(prompt.split('rozmermi')[1]);
        assert.ok(close(x, ((a * scales[0]) / 100) * ((b * scales[0]) / 100)), task.id);
      } else if (/lesa/.test(prompt)) {
        const [a, b] = numbersIn(prompt.split('rozmermi')[1]);
        assert.ok(close(x, ((a * scales[0]) / 100_000) * ((b * scales[0]) / 100_000)), task.id);
      } else if (/Záhrada/.test(prompt)) {
        const [a, b] = numbersIn(prompt.split('rozmery')[1]);
        assert.ok(close(x, ((a * 100) / scales[0]) * ((b * 100) / scales[0])), task.id);
      } else {
        const s = numbersIn(prompt.split('obsah')[1])[0];
        assert.ok(close(x, s * (scales[0] / scales[1]) ** 2), `${task.id}: ${prompt}`);
      }
      assert.ok(isIntHundredths(x), `${task.id}: ${task.correct}`);
    }
  });
});

const isIntHundredths = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;

describe('batch 4 (reasoning) – answers re-solved from the prompt, table or number line', () => {
  test('ciselna-os', () => {
    const claimFn = (text: string) => {
      const js = plain(text).replace(/a²/g, '(a*a)').replace(/a³/g, '(a*a*a)').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/');
      return new Function('a', `return ${js};`) as (a: number) => boolean;
    };
    for (const task of allTasks(byId('ciselna-os'))) {
      const line = task.numberLine;
      if (/bodu A/.test(task.prompt)) {
        assert.ok(line, task.id);
        const tick = (v: number) => (v - line!.min) / line!.step;
        const isTick = (v: number) => close(tick(v), Math.round(tick(v)));
        const [l1, l2] = line!.labels;
        const a = line!.points[0].at;
        assert.ok(isTick(l1) && isTick(l2) && isTick(a) && isTick(line!.max), task.id);
        assert.ok(Math.round(tick(l2) - tick(l1)) >= 2, `${task.id}: numbered ticks too close`);
        assert.ok(!close(a, l1) && !close(a, l2), `${task.id}: A is on a numbered tick`);
        assert.ok(close(value(task), a), `${task.id}: ${task.correct} ≠ ${a}`);
      } else if (/obraz čísla a/.test(task.prompt)) {
        assert.equal(task.type, 'mc', task.id);
        if (task.type !== 'mc') continue;
        const a = line!.points[0].at;
        const lo = Math.floor(a / line!.step) * line!.step;
        // The answer must not depend on where exactly in its gap between two ticks a lies.
        const wantTrue = /je pravdivé/.test(task.prompt);
        for (const x of Array.from({ length: 19 }, (_, i) => lo + ((i + 1) * line!.step) / 20)) {
          const odd: string[] = task.options.filter((o) => claimFn(o)(x) === wantTrue);
          assert.deepEqual(odd, [task.correct], `${task.id}: a = ${x}`);
        }
      } else {
        assert.equal(task.type, 'mc', task.id);
        if (task.type !== 'mc') continue;
        const valueOf = (s: string) => (s.includes('/') ? fractionValue(s)! : s.includes('%') ? parseNumber(s)! / 100 : parseNumber(s)!);
        const increasing = (o: string) => {
          const v = plain(o).split(' < ').map(valueOf);
          return v.every((x, i) => i === 0 || x > v[i - 1]);
        };
        assert.deepEqual(task.options.filter(increasing), [task.correct], task.id);
      }
    }
  });

  test('postupnosti', () => {
    for (const task of allTasks(byId('postupnosti'))) {
      const prompt = plain(task.prompt);
      if (/korálky/.test(prompt)) {
        const pattern = /poradí: (.+?), potom znova/.exec(prompt)![1].split(', ');
        const n = Number(/(\d+)\. korálka|prvými (\d+)/.exec(prompt)!.slice(1).find(Boolean));
        const beads = Array.from({ length: n }, (_, i) => pattern[i % pattern.length]);
        if (/Akej farby/.test(prompt)) assert.equal(task.correct, beads[n - 1], task.id);
        else {
          const colour = BEAD_COLOURS.find((c) => prompt.includes(`Koľko ${c.genPl} korálok`))!.nom;
          assert.equal(value(task), beads.filter((b) => b === colour).length, task.id);
        }
        continue;
      }
      const counts = task.table!.rows[0].slice(1).map(Number);
      if (/schody/.test(prompt)) {
        assert.deepEqual(counts, [1, 3, 6, 10], task.id);
        const n = numbersIn(prompt.split('Koľko kartičiek treba na schody s')[1])[0];
        assert.equal(value(task), (n * (n + 1)) / 2, task.id);
        continue;
      }
      const [a, b, c] = counts;
      const d = b - a;
      assert.equal(c - b, d, task.id);
      const term = (n: number) => a + (n - 1) * d;
      const question = prompt.split('v tabuľke. ')[1];
      const x = numbersIn(question)[0];
      const terms = Array.from({ length: 200 }, (_, i) => term(i + 1));
      if (/Najviac/.test(question)) assert.equal(value(task), terms.filter((t) => t <= x).length, `${task.id}: ${question}`);
      else if (/Najmenej/.test(question)) assert.equal(value(task), terms.findIndex((t) => t >= x) + 1, `${task.id}: ${question}`);
      else if (/presne/.test(question)) assert.equal(term(value(task)), x, task.id);
      else assert.equal(value(task), term(x), `${task.id}: ${question}`);
    }
  });

  test('najmenej-najviac', () => {
    const TEACHERS: Record<string, number> = { dvaja: 2, traja: 3, štyria: 4 };
    for (const task of allTasks(byId('najmenej-najviac'))) {
      const prompt = plain(task.prompt);
      const x = value(task);
      if (/V triede/.test(prompt)) {
        const [n, a, b, c] = numbersIn(prompt);
        // Every overlap o that the numbers allow: on at least one activity a + b − o pupils.
        const outside = /nechodí/.test(prompt) ? c : null;
        const possible = Array.from({ length: Math.min(a, b) + 1 }, (_, o) => o).filter((o) =>
          outside === null ? a + b - o <= n : a + b - o === n - outside,
        );
        if (/Najmenej/.test(prompt)) assert.equal(x, Math.min(...possible), task.id);
        else if (/Najviac/.test(prompt)) assert.equal(x, Math.max(...possible), task.id);
        else assert.deepEqual(possible, [x], task.id);
      } else if (/chatk/.test(prompt)) {
        const k = numbersIn(prompt)[0];
        const t = TEACHERS[/sprevádzajú ich (\S+)/.exec(prompt)![1]];
        const m = numbersIn(prompt.split('chatka má')[1])[0];
        assert.ok(x * m >= k + t && (x - 1) * m < k + t, task.id);
      } else {
        const set = Object.values(BAG_ITEMS.gulicka.kinds) as { one: string; few: string; many: string }[];
        const list = prompt.split('vrecka ')[1].split('. Najmenej')[0];
        const counts = new Map<string, number>();
        for (const k of set) {
          const m = new RegExp(`(\\d+) (${k.few}|${k.many})(,| a|$)`).exec(list);
          if (m) counts.set(k.one, Number(m[1]));
        }
        const values = [...counts.values()];
        const total = values.reduce((p, q) => p + q, 0);
        // The most balls one can draw without reaching the goal, plus one.
        let worst: number;
        if (/rovnakej farby/.test(prompt)) worst = counts.size;
        else if (/každej farby/.test(prompt)) worst = Math.max(...values.map((v) => total - v));
        else worst = total - counts.get(/aspoň jednu (.+?)\?/.exec(prompt)![1])!;
        assert.equal(x, worst + 1, `${task.id}: ${prompt}`);
      }
    }
  });
});

/**
 * Folds a cube net by rolling a cube over it, independently of the generator: the cube stands on the
 * first face and tips over each shared edge. Returns each face's four cube corners and the corner
 * that lands on every grid point of the net.
 */
function rollNet(cells: [number, number][]): { faces: Map<string, string>; corners: Map<string, number> } {
  const key = ([x, y]: [number, number]) => `${x},${y}`;
  const has = new Set(cells.map(key));
  // Corner i of the cube at [x, y, z] relative to the square it stands on (z = 0 touches the net).
  type Corners = [number, number, number][];
  const start: Corners = Array.from({ length: 8 }, (_, i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1]);
  const rolls: [number, number, (p: [number, number, number]) => [number, number, number]][] = [
    [1, 0, ([x, y, z]) => [z, y, 1 - x]],
    [-1, 0, ([x, y, z]) => [1 - z, y, x]],
    [0, 1, ([x, y, z]) => [x, z, 1 - y]],
    [0, -1, ([x, y, z]) => [x, 1 - z, y]],
  ];
  const placed = new Map<string, Corners>([[key(cells[0]), start]]);
  const queue = [cells[0]];
  while (queue.length) {
    const [cx, cy] = queue.shift()!;
    for (const [dx, dy, roll] of rolls) {
      const next: [number, number] = [cx + dx, cy + dy];
      if (has.has(key(next)) && !placed.has(key(next))) {
        placed.set(key(next), placed.get(key([cx, cy]))!.map(roll));
        queue.push(next);
      }
    }
  }
  const faces = new Map<string, string>();
  const corners = new Map<string, number>();
  for (const c of cells) {
    const down = placed.get(key(c))!.flatMap((p, i) => (p[2] === 0 ? [i] : []));
    faces.set(key(c), down.join(','));
    placed.get(key(c))!.forEach(([x, y, z], i) => {
      if (z !== 0) return;
      const at = key([c[0] + x, c[1] + y]);
      assert.ok(!corners.has(at) || corners.get(at) === i, `grid point ${at} folds into two corners`);
      corners.set(at, i);
    });
  }
  return { faces, corners };
}

describe('solids and spatial imagination – answers re-computed from the drawing and the prompt', () => {
  test('siet-kocky: every net folds into a cube, answers checked by rolling a cube over it', () => {
    for (const task of allTasks(byId('siet-kocky'))) {
      const grid = task.grid!;
      assert.equal(grid.cells.length, 6, task.id);
      const { faces, corners } = rollNet(grid.cells);
      assert.equal(new Set(faces.values()).size, 6, `${task.id}: the net doesn't fold into a cube`);
      const faceOf = (cell: [number, number]) => faces.get(`${cell[0]},${cell[1]}`)!;
      const apart = (a: string, b: string) => !a.split(',').some((v) => b.split(',').includes(v));
      const answer = task.correct.replace(/^(stena|bod) /, '');
      if (grid.points) {
        const corner = (label: string) => {
          const [x, y] = grid.points!.find((p) => p.label === label)!.at;
          return corners.get(`${x},${y}`);
        };
        const meeting = grid.points.filter((p) => p.label !== 'P' && corner(p.label) === corner('P')).map((p) => p.label);
        assert.deepEqual(meeting, [answer], `${task.id}: points meeting P`);
      } else if (/hracej kocky/.test(task.prompt)) {
        const labels = grid.labels!;
        const ask = labels.find((l) => l.text === '?')!;
        const across = labels.find((l) => l !== ask && apart(faceOf(l.cell), faceOf(ask.cell)))!;
        assert.ok(across, `${task.id}: the face opposite the question mark isn't shown`);
        assert.equal(value(task), 7 - Number(across.text), task.id);
        for (const a of labels.filter((l) => l.text !== '?')) {
          for (const b of labels.filter((l) => l.text !== '?' && l !== a)) {
            if (apart(faceOf(a.cell), faceOf(b.cell))) assert.equal(Number(a.text) + Number(b.text), 7, `${task.id}: shown opposite faces`);
          }
        }
      } else {
        const cellOf = (letter: string) => grid.labels!.find((l) => l.text === letter)!.cell;
        if (/oproti sebe\?/.test(task.prompt)) {
          const [a, b] = task.correct.split(' a ');
          assert.ok(apart(faceOf(cellOf(a)), faceOf(cellOf(b))), `${task.id}: ${task.correct} not opposite`);
          if (task.type === 'mc') {
            for (const o of task.options.filter((o) => o !== task.correct)) {
              const [x, y] = o.split(' a ');
              assert.ok(!apart(faceOf(cellOf(x)), faceOf(cellOf(y))), `${task.id}: wrong pair ${o} is opposite too`);
            }
          }
        } else {
          const given = /stene (\w)\?|stenou (\w)\./.exec(task.prompt)!.slice(1).find(Boolean)!;
          assert.ok(apart(faceOf(cellOf(given)), faceOf(cellOf(answer))), `${task.id}: ${answer} not opposite ${given}`);
        }
      }
    }
  });

  test('stavby-z-kociek: counts and views re-computed from the plan', () => {
    for (const task of allTasks(byId('stavby-z-kociek'))) {
      const prompt = plain(task.prompt);
      if (!task.grid) {
        const nums = numbersIn(prompt);
        const expected = /zvyšných/.test(prompt)
          ? nums[0] * nums[1] ** 3 - nums[2] * nums[3] ** 3 - nums[4] * nums[5] ** 3
          : nums[0] * (nums[1] / nums[2]) ** 3;
        assert.ok(expected > 0 && Number.isInteger(expected), task.id);
        assert.equal(value(task), expected, `${task.id}: ${prompt}`);
        continue;
      }
      // The plan's squares (the arrow beside it is a label on an empty square).
      const { cells, labels } = task.grid;
      const x0 = Math.min(...cells.map(([x]) => x));
      const y0 = Math.min(...cells.map(([, y]) => y));
      const cols = Math.max(...cells.map(([x]) => x)) - x0 + 1;
      const rows = Math.max(...cells.map(([, y]) => y)) - y0 + 1;
      const onPlan = (x: number, y: number) => cells.some(([a, b]) => a === x && b === y);
      const h = Array.from({ length: rows }, (_, y) =>
        Array.from({ length: cols }, (_, x) => (onPlan(x + x0, y + y0) ? Number(labels!.find((l) => l.cell[0] === x + x0 && l.cell[1] === y + y0)!.text) : 0)),
      );
      const arrow = labels!.find((l) => !onPlan(...l.cell));
      if (/spredu|sprava/.test(prompt) && !/Z koľkých|pridať/.test(prompt)) {
        const want = /na stavbu sprava/.test(prompt) ? '←' : '↑';
        assert.equal(arrow?.text, want, `${task.id}: arrow`);
        if (want === '↑') assert.equal(arrow!.cell[1], y0 + rows, `${task.id}: the arrow is below the plan`);
        else assert.equal(arrow!.cell[0], x0 + cols, `${task.id}: the arrow is right of the plan`);
      }
      const all = h.flat();
      const total = all.reduce((s, x) => s + x, 0);
      const front = h[0].map((_, x) => Math.max(...h.map((r) => r[x])));
      if (/Z koľkých/.test(prompt)) assert.equal(value(task), total, task.id);
      else if (/zľava doprava/.test(prompt)) assert.equal(task.correct, front.join(', '), task.id);
      else if (/pridať/.test(prompt)) assert.equal(value(task), cols * rows * Math.max(...all) - total, task.id);
      else {
        const side = /na stavbu (\S+)\?/.exec(prompt)![1];
        const expected = side === 'zhora' ? all.filter((x) => x > 0).length : (side === 'spredu' ? front : h.map((r) => Math.max(...r))).reduce((s, x) => s + x, 0);
        assert.equal(value(task), expected, `${task.id}: ${side}`);
      }
    }
  });

  test('hranol: volumes, surface and height re-solved from the prompt', () => {
    for (const task of allTasks(byId('hranol'))) {
      const prompt = plain(task.prompt);
      const n = numbersIn(prompt);
      const x = value(task);
      if (/Stan/.test(prompt)) assert.ok(close(x, (n[0] * n[1] * n[2]) / 2), `${task.id}: ${prompt}`);
      else if (/Priekopa/.test(prompt)) assert.ok(close(x, ((n[1] + n[2]) / 2) * n[3] * n[0]), `${task.id}: ${prompt}`);
      else if (/rovnobežník/.test(prompt)) {
        const [a, b, a2, va, h] = n;
        assert.ok(a === a2 && va < b, task.id);
        assert.ok(close(x, (a * va * h) / 1000), `${task.id}: ${prompt}`);
      } else if (/povrch/.test(prompt)) {
        const [a, b, c, h] = n;
        assert.ok(close(a * a + b * b, c * c), `${task.id}: not a right triangle`);
        assert.ok(close(x, a * b + (a + b + c) * h), `${task.id}: ${prompt}`);
      } else {
        const [a, b, vol] = n;
        assert.ok(close(x, vol / ((a * b) / 2)), `${task.id}: ${prompt}`);
      }
    }
  });

  test('zlozene-telesa: surfaces re-solved from the prompt', () => {
    const surface = (a: number, b: number, c: number) => 2 * (a * b + b * c + a * c);
    for (const task of allTasks(byId('zlozene-telesa'))) {
      const prompt = plain(task.prompt);
      const n = numbersIn(prompt);
      const x = value(task);
      if (/Dva rovnaké/.test(prompt)) {
        const [a, b, c, p, q] = n;
        assert.ok([a * b, b * c, a * c].some((f) => close(f, p * q)), task.id);
        assert.ok(close(x, 2 * surface(a, b, c) - 2 * p * q), `${task.id}: ${prompt}`);
      } else if (/prilepíme kocku/.test(prompt)) {
        const [a, b, c, k] = n;
        assert.ok(k < Math.min(a, b), task.id);
        assert.ok(close(x, surface(a, b, c) + 4 * k * k), `${task.id}: ${prompt}`);
      } else if (/rozrežeme/.test(prompt)) {
        assert.ok(close(x, 2 * n[3] * n[4]), `${task.id}: ${prompt}`);
      } else {
        const [a, b, c, c2] = n;
        assert.ok(close(x, 2 * (a + b) * (c - c2)), `${task.id}: ${prompt}`);
      }
    }
  });
});

describe('batch 6 (2026-11-10, harder tasks for one-step topics) – answers re-solved from the prompt', () => {
  test('pytagoras-v-praxi: every length re-computed with the Pythagorean theorem', () => {
    const kinds = new Set<string>();
    for (const task of allTasks(byId('pytagoras-v-praxi'))) {
      const prompt = plain(task.prompt);
      const n = numbersIn(prompt);
      const x = value(task);
      if (/kosoštvorca/.test(prompt)) {
        kinds.add('kosostvorec');
        assert.ok(close(x, 4 * Math.hypot(n[0] / 2, n[1] / 2)), `${task.id}: ${prompt}`);
      } else if (/Štít/.test(prompt)) {
        kinds.add('stit');
        const [z, r] = n;
        const v = Math.sqrt(r * r - (z / 2) ** 2);
        assert.ok(v >= 2.5 && v <= 0.8 * z, `${task.id}: a gable ${z} m wide and ${v} m high`);
        assert.ok(close(x, (z * v) / 2), `${task.id}: ${prompt}`);
      } else if (/Rebrík/.test(prompt)) {
        kinds.add('rebrik');
        const [l, a1, a2] = n;
        const [h1, h2] = [Math.sqrt(l * l - a1 * a1), Math.sqrt(l * l - a2 * a2)];
        assert.ok(a1 < a2 && a2 < h2, `${task.id}: the foot must stay closer to the wall than the top is high`);
        assert.ok(close(x, (h1 - h2) * 100) && x > 0, `${task.id}: ${prompt}`);
      } else if (/lichobežník/.test(prompt)) {
        kinds.add('lichobeznik');
        const [a, c, v] = n;
        assert.ok(a > c, task.id);
        assert.ok(close(x, a + c + 2 * Math.hypot((a - c) / 2, v)), `${task.id}: ${prompt}`);
      } else if (/cyklisti/.test(prompt)) {
        kinds.add('cyklisti');
        const [v1, v2, t] = n;
        assert.ok(close(x, Math.hypot(v1 * t, v2 * t)), `${task.id}: ${prompt}`);
      } else {
        kinds.add('skratka');
        const [a, b] = n;
        assert.ok(close(x, a + b - Math.hypot(a, b)), `${task.id}: ${prompt}`);
      }
      // Whole triples: every root in the explanation is exact.
      for (const [, radicand] of plain(task.explanation).matchAll(/√(\d+(?: \d{3})*(?:,\d+)?)/g)) {
        const r = Math.sqrt(parseNumber(radicand)!);
        assert.ok(close(r * 10, Math.round(r * 10)), `${task.id}: √${radicand} is not exact`);
      }
    }
    assert.equal(kinds.size, 6);
  });

  test('pomer-v-praxi: parts re-computed from the ratio', () => {
    const kinds = new Set<string>();
    for (const task of allTasks(byId('pomer-v-praxi'))) {
      const prompt = plain(task.prompt);
      const n = numbersIn(prompt);
      const x = value(task);
      if (/Betón/.test(prompt)) {
        kinds.add('beton');
        const [a, b, c, total] = n;
        const i = ['cementu', 'piesku', 'štrku'].findIndex((w) => prompt.includes(`kilogramov ${w}`));
        assert.ok(i >= 0 && close(x, (total / (a + b + c)) * [a, b, c][i]), `${task.id}: ${prompt}`);
      } else if (/Sestry/.test(prompt)) {
        kinds.add('brigada');
        const [a, b, diff] = n;
        assert.ok(b - a >= 2, `${task.id}: the difference must not be one part`);
        assert.ok(close(x, (diff / (b - a)) * (a + b)), `${task.id}: ${prompt}`);
      } else if (/orieškov/.test(prompt)) {
        kinds.add('oriesky');
        const [a, b, almonds] = n;
        assert.ok(close(x, (almonds / b) * (a + b)), `${task.id}: ${prompt}`);
      } else if (/sirup/.test(prompt)) {
        kinds.add('sirup');
        const [one, b1, total, , b2] = n;
        const syrup = total / (one + b1);
        assert.ok(b2 > b1 && Number.isInteger(syrup), task.id);
        // After adding the answer the ratio of syrup to water is 1 : b2.
        assert.ok(close((b1 * syrup + x) / syrup, b2), `${task.id}: ${prompt}`);
      } else if (/Obdĺžnik/.test(prompt)) {
        kinds.add('obdlznik');
        const [o, a, b] = n;
        const k = o / 2 / (a + b);
        assert.ok(close(x, a * k * b * k) && close(2 * (a * k + b * k), o), `${task.id}: ${prompt}`);
      } else {
        kinds.add('uhly');
        const [a, b, c] = n;
        const unit = 180 / (a + b + c);
        assert.ok(Number.isInteger(unit), task.id);
        assert.ok(close(x, unit * (/najväčší/.test(prompt) ? Math.max(a, b, c) : Math.min(a, b, c))), `${task.id}: ${prompt}`);
      }
    }
    assert.equal(kinds.size, 6);
  });

  test('slovne-ulohy-viac: the answer satisfies the conditions of the text', () => {
    const kinds = new Set<string>();
    const times = (text: string) => (/dvakrát/.test(text) ? 2 : /trikrát/.test(text) ? 3 : NaN);
    for (const task of allTasks(byId('slovne-ulohy-viac'))) {
      const prompt = plain(task.prompt);
      const n = numbersIn(prompt);
      const x = value(task);
      assert.ok(Number.isInteger(x) && x > 0, `${task.id}: ${task.correct}`);
      if (/vstupeniek/.test(prompt)) {
        kinds.add('vstupenky');
        const [count, total, p1, p2] = n;
        assert.ok(p2 < p1 && x >= 20 && count - x >= 20, task.id);
        assert.equal(x * p2 + (count - x) * p1, total, `${task.id}: ${prompt}`);
      } else if (/skupiny/.test(prompt)) {
        kinds.add('skupiny');
        const [total, d] = n;
        const m = times(prompt);
        const first = (total - d) / (m + 2);
        const i = ['prvá', 'druhá', 'tretia'].findIndex((w) => prompt.includes(`nazbierala ${w} skupina`));
        assert.ok(Number.isInteger(first) && i >= 0, task.id);
        assert.equal(x, [first, first + d, m * first][i], `${task.id}: ${prompt}`);
      } else if (/Myslím/.test(prompt)) {
        kinds.add('myslene');
        const [a, b, c, r] = n;
        assert.equal((a * x + (/pripočítam/.test(prompt) ? b : -b)) / c, r, `${task.id}: ${prompt}`);
      } else if (/po sebe idúcich/.test(prompt)) {
        kinds.add('po-sebe');
        const sum = n[n.length - 1];
        const step = /prirodzených/.test(prompt) ? 1 : 2;
        const middle = sum / 3;
        assert.ok(Number.isInteger(middle), task.id);
        if (/ párnych/.test(prompt)) assert.equal(middle % 2, 0, task.id);
        if (/nepárnych/.test(prompt)) assert.equal(middle % 2, 1, task.id);
        assert.equal(x, /najväčšie/.test(prompt) ? middle + step : middle - step, `${task.id}: ${prompt}`);
      } else if (/traktor/.test(prompt)) {
        kinds.add('praca');
        const [a, b] = n;
        assert.ok(a > b, `${task.id}: the older tractor is the slower one`);
        assert.ok(close(1 / a + 1 / b, 1 / x), `${task.id}: ${prompt}`);
      } else {
        kinds.add('vek');
        const [a, b] = n;
        const m = times(prompt);
        assert.ok(x >= 2 && a - b >= 20, task.id);
        assert.equal(a + x, m * (b + x), `${task.id}: ${prompt}`);
      }
    }
    assert.equal(kinds.size, 6);
  });

  test('suradnice-utvary: lengths, areas and points re-computed from the coordinates', () => {
    type P = [number, number];
    const pointsIn = (text: string): P[] => [...text.matchAll(/\[(−?\d+); (−?\d+)\]/g)].map((m) => [parseNumber(m[1])!, parseNumber(m[2])!]);
    /** A point answer: the whole point in an MC task, the asked coordinate in an open one. */
    const assertPoint = (task: Task, prompt: string, expected: P) => {
      if (task.type === 'mc') assert.deepEqual(pointsIn(plain(task.correct))[0], expected, `${task.id}: ${prompt}`);
      else assert.equal(value(task), expected[/x-ovú/.test(prompt) ? 0 : 1], `${task.id}: ${prompt}`);
    };
    const kinds = new Set<string>();
    for (const task of allTasks(byId('suradnice-utvary'))) {
      const prompt = plain(task.prompt);
      const pts = pointsIn(prompt);
      for (const [px, py] of pts) assert.ok(Math.abs(px) <= 9 && Math.abs(py) <= 9, `${task.id}: point outside the grid`);
      if (/vrcholy obdĺžnika ABCD\./.test(prompt)) {
        kinds.add('obdlznik');
        const [a, b, c, d] = pts;
        assert.ok(a[1] === b[1] && b[0] === c[0] && c[1] === d[1] && d[0] === a[0], `${task.id}: not a rectangle`);
        const [w, h] = [Math.abs(b[0] - a[0]), Math.abs(c[1] - b[1])];
        assert.ok(a[0] * b[0] < 0 || b[1] * c[1] < 0, `${task.id}: the rectangle should cross an axis`);
        assert.equal(value(task), /obsah/.test(prompt) ? w * h : 2 * (w + h), `${task.id}: ${prompt}`);
      } else if (/tri vrcholy obdĺžnika/.test(prompt)) {
        kinds.add('vrchol');
        const [a, b, c] = pts;
        // B is the corner between A and C: the sides AB and BC are parallel to the axes.
        assert.ok((a[0] === b[0] && b[1] === c[1]) || (a[1] === b[1] && b[0] === c[0]), `${task.id}: ${prompt}`);
        assertPoint(task, prompt, [a[0] + c[0] - b[0], a[1] + c[1] - b[1]]);
      } else if (/Aký obsah má trojuholník/.test(prompt)) {
        kinds.add('trojuholnik');
        const [a, b, c] = pts;
        assert.equal(a[1], b[1], task.id);
        // The shoelace formula – independent of „base times height“.
        const shoelace = Math.abs(a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])) / 2;
        assert.ok(Number.isInteger(shoelace) && shoelace > 0, task.id);
        assert.equal(value(task), shoelace, `${task.id}: ${prompt}`);
      } else if (/stred úsečky/.test(prompt)) {
        kinds.add(/Bod S je stred/.test(prompt) ? 'stred' : 'stred-spat');
        if (/Bod S je stred/.test(prompt)) {
          const [a, b] = pts;
          assertPoint(task, prompt, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
        } else {
          const [s, a] = pts;
          assertPoint(task, prompt, [2 * s[0] - a[0], 2 * s[1] - a[1]]);
        }
      } else {
        kinds.add('obvod');
        const [a, b, c] = pts;
        assert.ok(a[1] === b[1] && a[0] === c[0], `${task.id}: the right angle must be at A`);
        const [p, q] = [Math.abs(b[0] - a[0]), Math.abs(c[1] - a[1])];
        assert.ok(close(value(task), p + q + Math.hypot(p, q)), `${task.id}: ${prompt}`);
      }
      if (task.type === 'mc' && task.correct.startsWith('[')) {
        // No wrong option is a point the task itself names.
        const named = pts.map((q) => q.join(';'));
        for (const o of task.options.filter((o) => o !== task.correct)) assert.ok(!named.includes(pointsIn(plain(o))[0].join(';')), `${task.id}: option ${o} is a given point`);
      }
    }
    assert.equal(kinds.size, 6);
  });

  test('cele-cisla-uvahy: expressions evaluated again, numbers found by brute force', async () => {
    const { PAYMENTS } = await import('./templates/cele-cisla-uvahy');
    /** The value of „(−3)²“, „−3²“, „−(−3)“, „−3 · (−2)“, „−3 − 2“, „−3 + 2“ or „3 · (−2)“ – written here once more, independently. */
    const evaluate = (text: string): number => {
      const shapes: [RegExp, (n: number, m: number) => number][] = [
        [/^\(−(\d)\)²$/, (n) => n * n],
        [/^\(−(\d)\)³$/, (n) => -n * n * n],
        [/^−(\d)²$/, (n) => -(n * n)],
        [/^−\(−(\d)\)$/, (n) => n],
        [/^−(\d) · \(−(\d)\)$/, (n, m) => n * m],
        [/^−(\d) − (\d)$/, (n, m) => -n - m],
        [/^−(\d) \+ (\d)$/, (n, m) => -n + m],
        [/^(\d) · \(−(\d)\)$/, (n, m) => -(n * m)],
      ];
      for (const [shape, f] of shapes) {
        const m = shape.exec(text);
        if (m) return f(Number(m[1]), Number(m[2]));
      }
      throw new Error(`unknown expression "${text}"`);
    };
    const kinds = new Set<string>();
    for (const task of allTasks(byId('cele-cisla-uvahy'))) {
      const prompt = plain(task.prompt);
      const n = numbersIn(prompt);
      if (/Ktorý z výrazov/.test(prompt)) {
        kinds.add('najvacsi');
        assert.equal(task.type, 'mc');
        if (task.type !== 'mc') continue;
        const values = task.options.map((o) => evaluate(plain(o)));
        assert.equal(new Set(values).size, 4, `${task.id}: two expressions with the same value`);
        assert.ok(task.options.some((o) => /^\(−\d\)²$/.test(plain(o))) && task.options.some((o) => /^−\d²$/.test(plain(o))), `${task.id}: the pair (−n)² and −n² is missing`);
        const wanted = /najväčšiu/.test(prompt) ? Math.max(...values) : Math.min(...values);
        assert.equal(evaluate(plain(task.correct)), wanted, `${task.id}: ${task.options.join(' | ')}`);
        // The explanation gives the value of every option.
        for (const [i, o] of task.options.entries()) assert.ok(plain(task.explanation).includes(`${plain(o)} = ${values[i] < 0 ? '−' : ''}${Math.abs(values[i])}`), `${task.id}: ${o}`);
      } else if (/teplota/.test(prompt)) {
        kinds.add('zmeny');
        const [t0, up, d1, d2] = n;
        const night = t0 + up - d1 - d2;
        assert.ok(t0 < 0 && night < t0, task.id);
        assert.equal(value(task), /Aká bola teplota v noci/.test(prompt) ? night : t0 - night, `${task.id}: ${prompt}`);
      } else if (/Súčin dvoch/.test(prompt)) {
        kinds.add('sucin-sucet');
        const [product, sum] = n;
        const pairs: [number, number][] = [];
        for (let a = -200; a <= 200; a++) for (let b = a; b <= 200; b++) if (a * b === product && a + b === sum) pairs.push([a, b]);
        assert.equal(pairs.length, 1, `${task.id}: ${pairs.length} pairs with product ${product} and sum ${sum}`);
        assert.ok(pairs[0][0] < 0, `${task.id}: at least one number should be negative`);
        assert.equal(value(task), /menšie/.test(prompt) ? pairs[0][0] : pairs[0][1], `${task.id}: ${prompt}`);
      } else {
        kinds.add('ucet');
        const [start, pay, end] = n;
        const k = Number(Object.entries(PAYMENTS).find(([, words]) => prompt.includes(words))![0]);
        assert.ok(start < 0 && end !== 0, task.id);
        assert.equal(start + pay - k * value(task), end, `${task.id}: ${prompt}`);
      }
    }
    assert.equal(kinds.size, 4);
  });

  test('delitelnost-v-praxi: meetings counted one by one, the club size found by trying every number', async () => {
    const { LEFT_OVER } = await import('./templates/delitelnost-v-praxi');
    const kinds = new Set<string>();
    for (const task of allTasks(byId('delitelnost-v-praxi'))) {
      const prompt = plain(task.prompt);
      const x = value(task);
      /** Moments (after the start, up to `total`) when both periods meet – counted by walking through the time. */
      const meetings = (a: number, b: number, total: number) => {
        let count = 0;
        for (let t = 1; t <= total; t++) if (t % a === 0 && t % b === 0) count++;
        return count;
      };
      if (/svetlá/.test(prompt)) {
        kinds.add('svetla');
        const [a, b, m] = numbersIn(prompt);
        assert.ok(b % a !== 0 && lcm(a, b) !== a * b && (m * 60) % lcm(a, b) !== 0, `${task.id}: ${prompt}`);
        assert.equal(x, meetings(a, b, m * 60), `${task.id}: ${prompt}`);
      } else if (/autobus/.test(prompt)) {
        kinds.add('linky');
        const [, a, b] = /každých (\d+) minút a autobus linky 2 každých (\d+) minút/.exec(prompt)!.map(Number);
        const total = (Number(/do (\d+)\.00\?/.exec(prompt)![1]) - 6) * 60;
        assert.ok(b % a !== 0 && lcm(a, b) !== a * b && total % lcm(a, b) !== 0, `${task.id}: ${prompt}`);
        assert.equal(x, meetings(a, b, total), `${task.id}: ${prompt}`);
      } else {
        kinds.add('kruzok');
        const [lo, hi, a, b] = numbersIn(prompt);
        const r = Number(Object.entries(LEFT_OVER).find(([, words]) => prompt.includes(words))![0]);
        const fits: number[] = [];
        for (let n = lo + 1; n < hi; n++) if (n % a === r && n % b === r) fits.push(n);
        assert.deepEqual(fits, [x], `${task.id}: ${prompt}`);
        assert.ok(x > a && x > b && r < a && r < b, task.id);
      }
    }
    assert.equal(kinds.size, 3);
  });
});

describe('sets: a „zadanie“ with three tasks', () => {
  /** The tasks of a set for one seed, with the given types. */
  const setTasks = (setId: string, seed: number, types: TaskType[]) => templatesOfSet(setId).map((t, i) => generateTask(t, types[i % types.length], seed));
  /** „1 h 12 min“, „48 min“, „2 h“ → minutes. */
  const minutesOf = (text: string) => Number(/(\d+) h/.exec(text)?.[1] ?? 0) * 60 + Number(/(\d+) min/.exec(text)?.[1] ?? 0);
  const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

  test('six sets of three tasks, ids like zadanie-…-2, topics from the plan', () => {
    assert.ok(MATH_SETS.length >= 6);
    assert.equal(new Set(ALL_TEMPLATES.map((t) => t.id)).size, ALL_TEMPLATES.length, 'a set task has the id of another generator');
    for (const set of MATH_SETS) {
      assert.match(set.id, /^zadanie-[a-z]+$/);
      assert.equal(set.tasks.length, 3, set.id);
      assert.deepEqual(templatesOfSet(set.id).map((t) => t.id), [1, 2, 3].map((n) => `${set.id}-${n}`));
      for (const task of set.tasks) assert.ok(findTopic('math', task.topic), `${set.id}: unknown topic ${task.topic}`);
      assert.ok(set.about.length > 10 && set.params && set.constraints && set.mistakes, set.id);
    }
  });

  test('one seed gives one „zadanie“: the same for all tasks of the set and for both task types', () => {
    for (const set of MATH_SETS) {
      for (const seed of SEEDS.slice(0, 150)) {
        const tasks = [...setTasks(set.id, seed, ['open']), ...setTasks(set.id, seed, ['mc'])];
        const first = tasks[0].stimulus!;
        assert.equal(first.key, `${set.id}:${seed}`);
        assert.equal(first.title, set.title);
        assert.ok(first.body.length >= 1 && (first.table || first.chart || first.grid), `${set.id}: a „zadanie“ needs a text and a table, chart or figure`);
        for (const task of tasks) assert.deepEqual(task.stimulus, first, `${task.id}: another „zadanie“ than ${tasks[0].id}`);
        // The open and the MC version of a task ask the same and have the same answer.
        for (let i = 0; i < 3; i++) assert.equal(tasks[i].correct, tasks[i + 3].correct, tasks[i].id);
        assert.deepEqual(tasks.slice(0, 3).map((t) => t.topic), set.tasks.map((t) => t.topic));
      }
    }
  });

  test('zadanie-cyklotrasa: speed, share and time re-computed from the table', () => {
    const routes = new Set<string>();
    for (const seed of SEEDS) {
      const [speed, share, time] = setTasks('zadanie-cyklotrasa', seed, ['open', 'mc']);
      const rows = speed.stimulus!.table!.rows.map((r) => ({ km: parseNumber(r[1])!, min: minutesOf(r[2]) }));
      routes.add(speed.stimulus!.table!.rows[0][0]);
      assert.equal(rows.length, 3);
      const asked = Number(/na (\d)\. úseku/.exec(speed.prompt)![1]) - 1;
      assert.ok(rows[asked].min % 60 !== 0, `${speed.id}: whole hours make the speed one division`);
      assert.ok(close(value(speed), rows[asked].km / (rows[asked].min / 60)), speed.id);
      const longest = Math.max(...rows.map((r) => r.km));
      const exact = (longest / total(rows.map((r) => r.km))) * 100;
      assert.ok(!Number.isInteger(exact) && Math.abs((exact % 1) - 0.5) > 0.1, `${share.id}: ${exact} % does not round clearly`);
      assert.equal(value(share), Math.round(exact), share.id);
      const pause = numbersIn(plain(time.prompt))[0];
      assert.equal(value(time), total(rows.map((r) => r.min)) + 2 * pause, time.id);
    }
    assert.equal(routes.size, 3, 'all three routes appear');
  });

  test('zadanie-beh: kilometres, mean and missing laps re-computed from the chart', () => {
    for (const seed of SEEDS) {
      const [km, mean, missing] = setTasks('zadanie-beh', seed, ['mc', 'open']);
      const st = km.stimulus!;
      const bars = st.chart!.bars;
      const lap = numbersIn(plain(st.body[0]))[1];
      const rate = parseNumber(/kolo (\d+,\d+)/.exec(plain(st.body[1]))![1])!;
      const cls = /trieda (9\. [A-D])\?/.exec(plain(km.prompt))![1];
      assert.ok(close(value(km), (bars.find((b) => plain(b.label) === cls)!.value * lap) / 1000), km.id);
      const sum = total(bars.map((b) => b.value));
      assert.ok(close(value(mean), sum / 4) && Number.isInteger(sum / 4), mean.id);
      const target = numbersIn(plain(missing.prompt))[0];
      assert.ok(value(missing) > 0 && close((sum + value(missing)) * rate, target), `${missing.id}: ${sum} + ${missing.correct} laps at ${rate} € ≠ ${target} €`);
    }
  });

  test('zadanie-klubovna: area, perimeter and price re-computed from the polygon', () => {
    for (const seed of SEEDS) {
      const [area, strip, carpet] = setTasks('zadanie-klubovna', seed, ['open', 'mc']);
      const grid = area.stimulus!.grid!;
      const points = grid.polygon!;
      assert.equal(points.length, 6, area.id);
      // Shoelace formula and the sum of the edges; every edge follows a grid line.
      let twice = 0;
      let around = 0;
      points.forEach(([x1, y1], i) => {
        const [x2, y2] = points[(i + 1) % points.length];
        assert.ok(x1 === x2 || y1 === y2, `${area.id}: a slanted wall`);
        assert.ok([x1, x2].every((x) => x >= 1 && x <= grid.cols - 1) && [y1, y2].every((y) => y >= 1 && y <= grid.rows - 1), `${area.id}: the plan touches the edge of the grid`);
        twice += x1 * y2 - x2 * y1;
        around += Math.abs(x2 - x1) + Math.abs(y2 - y1);
      });
      const floor = Math.abs(twice) / 2;
      assert.equal(value(area), floor, area.id);
      assert.equal(value(strip), around, strip.id);
      const [price, , , discount] = numbersIn(plain(carpet.prompt));
      assert.ok(floor * price > 200, `${carpet.id}: the discount must apply`);
      assert.ok(close(value(carpet), (floor * price * (100 - discount)) / 100), `${carpet.id}: ${carpet.prompt}`);
    }
  });

  test('zadanie-stavba: volume, front view and missing cubes re-computed from the plan', () => {
    for (const seed of SEEDS) {
      const [volume, view, missing] = setTasks('zadanie-stavba', seed, ['mc', 'open']);
      const grid = volume.stimulus!.grid!;
      const [cols, rows] = [grid.cols - 2, grid.rows - 2];
      const h = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0));
      for (const { cell, text } of grid.labels!) if (/^\d+$/.test(text)) h[cell[1] - 1][cell[0] - 1] = Number(text);
      assert.ok(grid.labels!.some((l) => l.text === '↑'), `${volume.id}: the arrow of the front view is missing`);
      const all = h.flat();
      const edge = numbersIn(plain(volume.stimulus!.body[0]))[0];
      assert.equal(value(volume), total(all) * edge ** 3, volume.id);
      assert.equal(value(view), total(h[0].map((_, x) => Math.max(...h.map((r) => r[x])))), view.id);
      assert.equal(value(missing), cols * rows * Math.max(...all) - total(all), missing.id);
      assert.ok(value(missing) > 0, `${missing.id}: the building is already a cuboid`);
    }
  });

  test('zadanie-klzisko: prices re-computed from the price list', async () => {
    const { ADULTS, CHILDREN } = await import('./sets/klzisko');
    const count = (words: Record<number, string>, text: string) => Number(Object.entries(words).find(([, w]) => text.includes(w))![0]);
    for (const seed of SEEDS) {
      const [group, saving, school] = setTasks('zadanie-klzisko', seed, ['open', 'mc']);
      const st = group.stimulus!;
      // First row: weekend prices, second row: weekday prices.
      const [[, A, K], [, a, k]] = st.table!.rows.map((r) => r.map((cell) => parseNumber(cell)!));
      const family = parseNumber(/stojí (\d+,\d+)/.exec(plain(st.body[0]))![1])!;
      const discount = numbersIn(plain(st.body[1]))[1];
      assert.ok(a < A && k < K && K < A && k < a && k > 0, `${group.id}: prices out of order`);
      const prompt = plain(group.prompt);
      assert.ok(count(ADULTS, prompt) + count(CHILDREN, prompt) <= 20, `${group.id}: the group discount would apply`);
      assert.ok(close(value(group), count(ADULTS, prompt) * a + count(CHILDREN, prompt) * k), group.id);
      assert.ok(value(saving) > 0 && close(value(saving), 2 * A + 2 * K - family), saving.id);
      const pupils = numbersIn(plain(school.prompt)).find((x) => x > 20 && x < 40)!;
      assert.ok(close(value(school), ((pupils * k + 2 * a) * (100 - discount)) / 100), `${school.id}: ${school.prompt}`);
    }
  });

  test('zadanie-volby: share, lead and chance re-computed from the table', async () => {
    const { CANDIDATES } = await import('./sets/volby');
    for (const seed of SEEDS) {
      const [share, lead, chance] = setTasks('zadanie-volby', seed, ['mc', 'open']);
      const table = share.stimulus!.table!;
      const votes = table.rows.map((r) => r.slice(1).map(Number));
      assert.equal(votes.length, 4);
      const sums = votes.map(total).sort((x, y) => y - x);
      assert.equal(new Set(sums).size, 4, `${share.id}: two candidates with the same number of votes`);
      for (let c = 0; c < 3; c++) assert.ok([20, 25].includes(total(votes.map((r) => r[c]))), `${share.id}: a class of ${total(votes.map((r) => r[c]))}`);
      const exact = (sums[0] / total(sums)) * 100;
      assert.ok(!Number.isInteger(exact) && Math.abs((exact % 1) - 0.5) > 0.1, `${share.id}: ${exact} %`);
      assert.equal(value(share), Math.round(exact), share.id);
      assert.equal(value(lead), sums[0] - sums[1], lead.id);
      const prompt = plain(chance.prompt);
      const cls = table.header.findIndex((head) => prompt.includes(`triedy ${plain(head)}`)) - 1;
      const who = table.rows.findIndex((r) => prompt.includes(`hlas pre ${CANDIDATES.find((c) => c.nom === r[0])!.acc}?`));
      assert.ok(cls >= 0 && who >= 0, chance.id);
      assert.ok(close(value(chance), (votes[who][cls] / total(votes.map((r) => r[cls]))) * 100) && Number.isInteger(value(chance)), chance.id);
    }
  });
});
