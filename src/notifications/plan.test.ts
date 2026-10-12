import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { applyAnswers, applyProfile, emptyProgress } from '../storage/progress-model';
import { planReminders, REMINDER_DAYS, reminderMessage } from './plan';

const on = (hour = 18) => applyProfile(emptyProgress(), { reminders: { enabled: true, hour } });
const at = (d: number, h: number, m = 0) => new Date(2026, 9, d, h, m);

describe('reminder plan', () => {
  test('nothing is scheduled until the user turns reminders on', () => {
    assert.deepEqual(planReminders(emptyProgress(), at(4, 9)), []);
  });

  test('one reminder per day for the next 7 days, at the chosen hour, starting today', () => {
    const plan = planReminders(on(18), at(4, 9));
    assert.equal(plan.length, REMINDER_DAYS);
    assert.deepEqual(
      plan.map((r) => [r.date.getDate(), r.date.getHours(), r.date.getMinutes()]),
      [4, 5, 6, 7, 8, 9, 10].map((d) => [d, 18, 0]),
    );
  });

  test('no reminder today if the user already practised today', () => {
    const progress = applyAnswers(on(18), [{ subject: 'math', topic: 'pomer', taskId: 'x', correct: true }], at(4, 8));
    const plan = planReminders(progress, at(4, 9));
    assert.equal(plan[0].date.getDate(), 5);
    assert.equal(plan.length, REMINDER_DAYS);
  });

  test('no reminder today if the hour has already passed', () => {
    assert.equal(planReminders(on(16), at(4, 17)).at(0)?.date.getDate(), 5);
  });

  test('works across the end of the month', () => {
    const plan = planReminders(on(20), new Date(2026, 9, 30, 21));
    assert.deepEqual(
      plan.map((r) => `${r.date.getMonth() + 1}/${r.date.getDate()}`),
      ['10/31', '11/1', '11/2', '11/3', '11/4', '11/5', '11/6'],
    );
  });

  test('messages are Slovak sentences without placeholders, and vary day to day', () => {
    const plan = planReminders(on(18), at(4, 9));
    for (const r of plan) {
      assert.match(r.body, /^[A-ZÁČĎÉÍĽĹŇÓÔŔŠŤÚÝŽ].*[.?!]$/);
      assert.doesNotMatch(r.body, /[{}]|undefined|NaN/);
    }
    assert.ok(new Set(plan.map((r) => r.body)).size >= 4);
  });

  test('the Moje chyby message only appears on days a mistake is due', () => {
    const none = on();
    // Wrong on the 1st: it comes back on the 2nd.
    const withMistakes = applyAnswers(on(), [{ subject: 'math', topic: 'pomer', taskId: 'x', correct: false }], at(1, 12));
    for (let d = 1; d <= 30; d++) {
      assert.doesNotMatch(reminderMessage(at(d, 18), none), /Moje chyby/);
    }
    assert.doesNotMatch(reminderMessage(at(1, 18), withMistakes), /Moje chyby/, 'not due on the day of the mistake');
    const all = Array.from({ length: 29 }, (_, i) => reminderMessage(at(i + 2, 18), withMistakes));
    assert.ok(all.some((m) => /Moje chyby/.test(m)));
  });

  test('the exam countdown uses the reviewed word forms', () => {
    const texts = Array.from({ length: 60 }, (_, i) => reminderMessage(new Date(2027, 1, i + 1, 18), on()));
    const countdown = texts.filter((t) => t.startsWith('Testovanie 9 je o'));
    assert.ok(countdown.length > 0);
    for (const t of countdown) assert.match(t, /o \d+ (deň|dni|dní)\./);
    assert.ok(texts.every((t) => !t.startsWith('Testovanie 9 je o 0')));
  });
});
