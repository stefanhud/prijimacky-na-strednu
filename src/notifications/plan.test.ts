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

  test('every text fits the lock screen and has no placeholders', () => {
    for (const r of planReminders(on(18), at(4, 9))) {
      assert.match(r.title, /^[\p{L}\d]/u);
      assert.match(r.body, /^\p{Lu}/u);
      for (const t of [r.title, r.body]) assert.doesNotMatch(t, /[{}]|undefined|NaN|null/);
    }
    for (let d = 0; d < 200; d++) {
      const { title, body } = reminderMessage(new Date(2026, 9, 1 + d, 18), on());
      assert.ok(title.length <= 28, title);
      assert.ok(body.length <= 100, body);
      // The same text for everyone: no gendered forms like „vyriešil/a“, „si bol“.
      assert.doesNotMatch(`${title} ${body}`, /\/a\b|\b\p{L}+l(a)? si\b|\bsi \p{L}+la?\b/u);
    }
  });

  test('no text comes back within 16 days before the exam', () => {
    const withMistakes = applyAnswers(on(), [{ subject: 'math', topic: 'pomer', taskId: 'x', correct: false }], at(1, 12));
    for (const progress of [on(), withMistakes]) {
      const days = Array.from({ length: 160 }, (_, i) => new Date(2026, 9, 1 + i, 18));
      const titles = days.map((d) => reminderMessage(d, progress).title);
      for (let i = 0; i < titles.length; i++) {
        const recent = titles.slice(Math.max(0, i - 15), i);
        assert.ok(!recent.includes(titles[i]), `${titles[i]} again on ${days[i].toDateString()}`);
      }
    }
  });

  test('all 24 texts come up', () => {
    const titles = new Set<string>();
    const withMistakes = applyAnswers(on(), [{ subject: 'math', topic: 'pomer', taskId: 'x', correct: false }], at(1, 12));
    for (let i = 0; i < 200; i++) {
      const date = new Date(2026, 9, 2 + i, 18);
      for (const progress of [on(), withMistakes]) titles.add(reminderMessage(date, progress).title);
    }
    titles.add(reminderMessage(new Date(2027, 3, 1, 18), on()).title);
    for (const plan of streakPlans()) titles.add(plan[0].title.replace(/^Séria \d+\s(dni|dní)!$/, 'Séria'));
    assert.deepEqual([...titles].sort(), [
      'Byť, či nebyť?', 'Chyby nikto neuvidí', 'Chyby sa vrátili', 'Čiarka hľadá miesto', 'Ešte 100\u00A0dní',
      'Hľadá sa x', 'Hviezdičky samy nenaskočia', 'Hviezdoslav by sa potešil', 'Kalkulačka nabitá', 'Kratšie ako video',
      'Piatok!', 'Polovica práce je hotová', 'Pondelok', 'Pravdepodobnosť dňa', 'Psst…', 'Rýchly test', 'Séria',
      'Slušná pripomienka', 'Testovanie 9 je o týždeň', 'Tvoj mozog volal', 'Víkend', 'Zajtra je to tu!',
      'Zľava 0\u00A0%, zábava 100\u00A0%', 'a² + b² = pohoda',
    ].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
  });

  test('the weekday texts only come on their days', () => {
    for (let i = 0; i < 200; i++) {
      const date = new Date(2026, 9, 1 + i, 18);
      const { title } = reminderMessage(date, on());
      if (title === 'Pondelok') assert.equal(date.getDay(), 1);
      if (title === 'Piatok!') assert.equal(date.getDay(), 5);
      if (title === 'Víkend') assert.ok([0, 6].includes(date.getDay()));
    }
  });

  test('the Moje chyby message only appears on days a mistake is due', () => {
    const none = on();
    // Wrong on the 1st: it comes back on the 2nd.
    const withMistakes = applyAnswers(on(), [{ subject: 'math', topic: 'pomer', taskId: 'x', correct: false }], at(1, 12));
    for (let d = 1; d <= 30; d++) {
      assert.doesNotMatch(reminderMessage(at(d, 18), none).body, /Moje chyby/);
    }
    assert.doesNotMatch(reminderMessage(at(1, 18), withMistakes).body, /Moje chyby/, 'not due on the day of the mistake');
    const all = Array.from({ length: 29 }, (_, i) => reminderMessage(at(i + 2, 18), withMistakes).body);
    assert.ok(all.some((m) => /Moje chyby/.test(m)));
  });

  test('the exam countdown uses the reviewed word forms, and the last days have their own texts', () => {
    const texts = Array.from({ length: 160 }, (_, i) => reminderMessage(new Date(2026, 9, 1 + i, 18), on()));
    const countdown = texts.filter((t) => t.title === 'Psst…');
    assert.ok(countdown.length > 0);
    for (const t of countdown) assert.match(t.body, /^Testovanie 9 je o \d+\s(deň|dni|dní)\./);
    assert.equal(reminderMessage(new Date(2026, 11, 7, 18), on()).title, 'Ešte 100\u00A0dní');
    assert.equal(reminderMessage(new Date(2027, 2, 10, 18), on()).title, 'Testovanie 9 je o týždeň');
    assert.equal(reminderMessage(new Date(2027, 2, 16, 18), on()).title, 'Zajtra je to tu!');
    // After the exam: no countdown, but still a reminder.
    for (let i = 0; i < 40; i++) assert.notEqual(reminderMessage(new Date(2027, 2, 17 + i, 18), on()).title, 'Psst…');
  });

  test('the streak text only for tomorrow, after practising today', () => {
    const plans = streakPlans();
    assert.ok(plans.some((plan) => /^Séria 7\sdní!$/.test(plan[0].title)), 'comes up within 16 days');
    for (const plan of plans) {
      for (const r of plan.slice(1)) assert.doesNotMatch(r.title, /^Séria/, 'not for later days');
    }
    // Planned on a day without practice: never.
    for (let d = 1; d <= 20; d++) {
      for (const r of planReminders(on(18), new Date(2026, 10, d, 9))) assert.doesNotMatch(r.title, /^Séria/);
    }
  });
});

/** Plans made on 16 evenings in a row by a student who practised the last 7 days, today included. */
function streakPlans() {
  return Array.from({ length: 16 }, (_, i) => {
    const today = new Date(2026, 10, 10 + i, 19);
    let progress = on(18);
    for (let back = 6; back >= 0; back--) {
      const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back, 17);
      progress = applyAnswers(progress, [{ subject: 'math', topic: 'pomer', taskId: `t${back}`, correct: true }], day);
    }
    return planReminders(progress, today);
  });
}
