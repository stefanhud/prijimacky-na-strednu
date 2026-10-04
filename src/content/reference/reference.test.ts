import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { parseFraction, parseNumber } from '../../engine/check';
import { READING_TEXTS } from '../sjl/texts';
import { MATH_REFERENCE } from './math';
import { SJL_REFERENCE } from './sjl';

/** "2 + 3 · (4 − 1)", "2⁵", "√144", "0,75 · 1 000", "1/2 + 1/3" → number */
function evaluate(expr: string): number {
  const SUP: Record<string, string> = { '²': '2', '³': '3', '⁴': '4', '⁵': '5' };
  const js = expr
    .replace(/(\d)[  ](?=\d{3}\b)/g, '$1')
    .replace(/(\d+)\/(\d+)/g, '($1/$2)')
    .replace(/−/g, '-')
    .replace(/·/g, '*')
    .replace(/:/g, '/')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/√(\d+)/g, 'Math.sqrt($1)')
    .replace(/[²³⁴⁵]/g, (m) => `**${SUP[m]}`);
  return new Function(`return ${js};`)() as number;
}

const resultValue = (r: string) => {
  const f = parseFraction(r);
  return f ? f.num / f.den : parseNumber(r)!;
};

describe('reference sheets', () => {
  for (const [name, sections] of [
    ['math', MATH_REFERENCE],
    ['sjl', SJL_REFERENCE],
  ] as const) {
    test(`${name}: unique ids, every item has a text and an example`, () => {
      const ids = sections.flatMap((s) => s.items.map((i) => `${s.id}/${i.id}`));
      assert.equal(new Set(ids).size, ids.length);
      assert.equal(new Set(sections.map((s) => s.id)).size, sections.length);
      for (const s of sections) {
        for (const i of s.items) {
          assert.ok(i.title && i.text.length > 10 && i.example.length > 3, i.id);
          assert.equal((i.example.match(/\*\*/g) ?? []).length % 2, 0, `${i.id}: unbalanced **`);
          assert.doesNotMatch(`${i.text} ${i.example}`, /oficiáln/i, i.id);
        }
      }
    });
  }

  test('math: every item has a formula, and the arithmetic in the examples is right', () => {
    for (const s of MATH_REFERENCE) {
      for (const i of s.items) {
        assert.ok(i.formula, i.id);
        for (const [expr, result] of i.checks ?? []) {
          const v = evaluate(expr);
          assert.ok(Math.abs(v - resultValue(result)) < 1e-9, `${i.id}: ${expr} = ${v}, not ${result}`);
          assert.ok(i.example.replace(/ /g, ' ').includes(result.replace(/ /g, ' ')), `${i.id}: result ${result} not shown in the example`);
        }
      }
    }
  });

  test('sjl: quotes are literally in the app texts they come from', () => {
    for (const s of SJL_REFERENCE) {
      for (const i of s.items) {
        if (!i.quoteOf) continue;
        const text = READING_TEXTS.find((t) => t.id === i.quoteOf);
        assert.ok(text, `${i.id}: unknown text ${i.quoteOf}`);
        const body = text.body.join('\n');
        const quote = i.example.replace(/\*\*/g, '').replace(/…$/, '');
        for (const part of quote.split('…').map((p) => p.trim()).filter(Boolean)) {
          assert.ok(body.includes(part), `${i.id}: "${part}" is not in ${i.quoteOf}`);
        }
      }
    }
  });
});
