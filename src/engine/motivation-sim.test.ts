/**
 * Long-run simulation of the motivation features: many simulated students practise (or skip)
 * day by day from September to the exam, through both daylight-saving changes and New Year.
 * After every session the results are checked against the rules, using independent reference
 * implementations where possible:
 *
 * - the streak (one free day in any 7) against a brute-force definition,
 * - the celebrations (goal, streak milestone, stars, badges) against before/after states,
 * - the badges (earned exactly when their condition first holds, never lost, date kept),
 * - the readiness score (0–100, never down while no topic loses a star),
 * - the daily count (blank mock answers are not practice).
 */
process.env.TZ = 'Europe/Bratislava';

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { topicsWithContent } from '../content';
import type { Subject } from '../content/types';
import {
  answeredToday,
  applyAnswers,
  applyMock,
  dayKey,
  emptyProgress,
  streakInfo,
  topicKey,
  type AnswerRecord,
  type Progress,
  dueMistakes,
} from '../storage/progress-model';
import { applyBadges, BADGES } from './badges';
import { celebrations, STREAK_MILESTONES } from './celebrate';
import { readiness } from './readiness';
import { topicStars } from './recommend';

// ── reference streak: brute force over all possible starts of the streak ──────────────

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/**
 * The streak is the longest window [start, end] that ends today (or yesterday, if today has no
 * practice yet), starts with a practised day, has no two missed days in a row and no two missed
 * days less than 7 days apart. Its length is the number of practised days in it.
 */
function referenceStreak(daily: Record<string, number>, now: Date): number {
  const practised = (d: Date) => (daily[dayKey(d)] ?? 0) > 0;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = practised(today) ? today : addDays(today, -1);
  let best = 0;
  for (let back = 0; back <= 450; back++) {
    const start = addDays(end, -back);
    if (!practised(start)) continue;
    let valid = true;
    let lastMiss: number | null = null;
    let count = 0;
    for (let i = 0; i <= back; i++) {
      const d = addDays(start, i);
      if (practised(d)) {
        count++;
        continue;
      }
      // a miss: the day before must be practised and the previous miss at least 7 days earlier
      if (!practised(addDays(d, -1)) || (lastMiss !== null && i - lastMiss < 7)) {
        valid = false;
        break;
      }
      lastMiss = i;
    }
    if (valid) best = Math.max(best, count);
  }
  return best;
}

// ── a small seeded random generator, so every run simulates the same students ──────────

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ALL_TOPICS = (['math', 'sjl'] as Subject[]).flatMap((subject) => topicsWithContent(subject).map(({ topic }) => ({ subject, topic: topic.id })));

const starsOf = (p: Progress) => Object.fromEntries(Object.entries(p.topics).map(([k, s]) => [k, topicStars(s)]));

// ── the checks after one session ─────────────────────────────────────────────────

interface Seen {
  freeDays: number;
  breaks: number;
  goal: number;
  milestones: Set<number>;
  starGains: number;
  badges: Set<string>;
  sessions: number;
}

function checkSession(stored: Progress, answers: AnswerRecord[], after: Progress, now: Date, seen: Seen) {
  // What the screen shows when the session starts: stored data with badges applied on load.
  const before = applyBadges(stored, now);
  const cel = celebrations(before, after, now);
  const kinds = cel.map((c) => c.kind);
  assert.equal(new Set(kinds).size, kinds.length, 'each kind of celebration at most once');

  // Daily count: only answers that are not blank.
  const practised = answers.filter((a) => !a.blank).length;
  assert.equal(answeredToday(after, now), answeredToday(before, now) + practised);

  // Goal: celebrated exactly when the count crosses the goal.
  const goal = after.profile.dailyGoal;
  const crossed = answeredToday(before, now) < goal && answeredToday(after, now) >= goal;
  assert.equal(kinds.includes('goal'), crossed, 'goal celebrated iff crossed');
  if (crossed) seen.goal++;

  // Streak milestone: the largest milestone passed in this session.
  const s0 = streakInfo(before, now).days;
  const s1 = streakInfo(after, now).days;
  const passed = STREAK_MILESTONES.filter((m) => s0 < m && m <= s1);
  const streakCel = cel.find((c) => c.kind === 'streak');
  assert.deepEqual(streakCel, passed.length ? { kind: 'streak', days: passed[passed.length - 1] } : undefined);
  if (passed.length) passed.forEach((m) => seen.milestones.add(m));

  // Stars: exactly the topics whose stars went up, with the right numbers; losses never.
  const was = starsOf(before);
  const is = starsOf(after);
  const expected = Object.keys(is)
    .filter((k) => is[k] > (was[k] ?? 0))
    .map((k) => `${k}:${was[k] ?? 0}→${is[k]}`)
    .sort();
  const starCel = cel.find((c) => c.kind === 'stars');
  const got = starCel?.kind === 'stars' ? starCel.gains.map((g) => `${g.subject}/${g.topic}:${g.from}→${g.to}`).sort() : [];
  assert.deepEqual(got, expected);
  seen.starGains += got.length;

  // Badges: kept with their day; present exactly when their condition holds or held before;
  // the celebration lists exactly the new ones.
  for (const [id, day] of Object.entries(before.badges)) assert.equal(after.badges[id], day, `badge ${id} kept`);
  for (const b of BADGES) {
    const holds = b.earned(after, now);
    if (holds) assert.ok(after.badges[b.id], `badge ${b.id} should be earned`);
    if (after.badges[b.id] && !before.badges[b.id]) {
      assert.ok(holds, `new badge ${b.id} only when its condition holds`);
      assert.equal(after.badges[b.id], dayKey(now));
      seen.badges.add(b.id);
    }
  }
  const newBadges = Object.keys(after.badges).filter((id) => !before.badges[id]).sort();
  const badgeCel = cel.find((c) => c.kind === 'badges');
  assert.deepEqual(badgeCel?.kind === 'badges' ? [...badgeCel.ids].sort() : [], newBadges);

  // Readiness: always 0–100; never down when no topic lost a star.
  const lost = Object.keys(was).some((k) => (is[k] ?? 0) < was[k]);
  for (const subject of ['math', 'sjl'] as Subject[]) {
    const r0 = readiness(before, subject).percent;
    const r1 = readiness(after, subject).percent;
    assert.ok(r1 >= 0 && r1 <= 100);
    if (!lost) assert.ok(r1 >= r0, `${subject} readiness went down without a lost star: ${r0} → ${r1}`);
  }
  seen.sessions++;
}

/** One simulated student from 1 September 2026 to the day after the exam. */
function simulate(seed: number, seen: Seen) {
  const random = mulberry32(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  const diligence = 0.55 + random() * 0.4; // chance to practise on a normal day
  const strong = seed % 4 === 0; // every fourth student starts strong
  const tidy = random() < 0.5; // half of them clear "Moje chyby" when it gets long
  let p: Progress = { ...emptyProgress(), profile: { ...emptyProgress().profile, dailyGoal: pick([5, 10, 20]) } };
  const skill: Record<string, number> = {};
  let breakLeft = 0;
  let taskNo = 0;
  let lastStreak = 0;

  for (let day = new Date(2026, 8, 1); day <= new Date(2027, 2, 18); day = addDays(day, 1)) {
    // The streak just after midnight and late in the evening must match the reference.
    for (const hour of [0, 23]) {
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 30);
      assert.equal(streakInfo(p, at).days, referenceStreak(p.daily, at), `seed ${seed}, ${dayKey(day)} ${hour}:30`);
    }

    if (breakLeft > 0) breakLeft--;
    else if (random() < 0.04) breakLeft = 1 + Math.floor(random() * 4); // ill or on a trip
    const practise = breakLeft === 0 && random() < diligence;

    if (practise) {
      const sessions = 1 + Math.floor(random() * 3);
      for (let s = 0; s < sessions; s++) {
        const now = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 15 + s, 10);
        const answer = (subject: Subject, topic: string, blank = false): AnswerRecord => {
          const key = topicKey(subject, topic);
          skill[key] = Math.min(0.97, (skill[key] ?? (strong ? 0.85 + random() * 0.1 : 0.25 + random() * 0.4)) + 0.01);
          return { subject, topic, taskId: `t${taskNo++}`, correct: !blank && random() < skill[key], blank };
        };
        let answers: AnswerRecord[];
        let next: Progress;
        const kind = random();
        if (kind < 0.12) {
          // a mock test, sometimes with blank answers (or handed in empty)
          const subject = pick(['math', 'sjl'] as Subject[]);
          const blankShare = random() < 0.1 ? 1 : random() * 0.3;
          answers = Array.from({ length: 30 }, () => {
            const t = pick(ALL_TOPICS.filter((x) => x.subject === subject));
            return answer(subject, t.topic, random() < blankShare);
          });
          const score = answers.filter((a) => a.correct).length;
          next = applyMock(applyAnswers(p, answers, now), { subject, finishedAt: now.toISOString(), score, total: 30, durationSec: 3000 });
        } else if ((kind < 0.2 || (tidy && dueMistakes(p, now).length > 0)) && p.mistakes.length) {
          // "Moje chyby" like the app's drill: the due mistakes (or, when none is due, the newest as
          // practice), up to 10, most of them right this time
          const due = dueMistakes(p, now);
          answers = (due.length ? due : p.mistakes).slice(0, 10).map((id) => {
            const t = pick(ALL_TOPICS);
            return { ...answer(t.subject, t.topic), taskId: id, correct: random() < 0.9 };
          });
          next = applyAnswers(p, answers, now);
        } else {
          // a topic drill: 10 tasks of one topic
          const t = pick(ALL_TOPICS);
          answers = Array.from({ length: 10 }, () => answer(t.subject, t.topic));
          next = applyAnswers(p, answers, now);
        }
        const after = applyBadges(next, now); // as the storage does after every change
        checkSession(p, answers, after, now, seen);
        p = after;
      }
    }

    const evening = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 30);
    const info = streakInfo(p, evening);
    if (info.freeDay === dayKey(addDays(day, -1)) && info.days > 0) seen.freeDays++;
    if (lastStreak > 0 && info.days === 0) seen.breaks++;
    lastStreak = info.days;
  }
}

describe('motivation features – 7-month simulation', () => {
  test('40 simulated students: streak, celebrations, badges and readiness follow the rules', () => {
    const seen: Seen = { freeDays: 0, breaks: 0, goal: 0, milestones: new Set(), starGains: 0, badges: new Set(), sessions: 0 };
    for (let seed = 1; seed <= 40; seed++) simulate(seed, seen);

    // The simulation must actually have exercised every path.
    assert.ok(seen.sessions > 3000, `sessions: ${seen.sessions}`);
    assert.ok(seen.freeDays > 20, `free days used: ${seen.freeDays}`);
    assert.ok(seen.breaks > 20, `streaks broken: ${seen.breaks}`);
    assert.ok(seen.goal > 1000, `goals reached: ${seen.goal}`);
    assert.ok(seen.starGains > 500, `star gains: ${seen.starGains}`);
    for (const m of [3, 7, 14, 30]) assert.ok(seen.milestones.has(m), `milestone ${m} never reached`);
    const missing = BADGES.map((b) => b.id).filter((id) => !seen.badges.has(id));
    assert.deepEqual(missing, [], 'every badge earned by someone');
  });
});

describe('streak edge cases (Europe/Bratislava)', () => {
  const run = (days: Date[]): Progress => ({ ...emptyProgress(), daily: Object.fromEntries(days.map((d) => [dayKey(d), 1])) });
  const range = (from: Date, n: number) => Array.from({ length: n }, (_, i) => addDays(from, i));

  test('daylight saving ends (25 Oct 2026) and starts (28 Mar 2027): every day counts once', () => {
    for (const start of [new Date(2026, 9, 22), new Date(2027, 2, 25)]) {
      const days = range(start, 7);
      assert.equal(new Set(days.map(dayKey)).size, 7);
      const p = run(days);
      for (const hour of [0, 1, 2, 3, 12, 23]) {
        const at = new Date(days[6].getFullYear(), days[6].getMonth(), days[6].getDate(), hour, 30);
        assert.equal(streakInfo(p, at).days, 7, `${dayKey(at)} ${hour}:30`);
      }
    }
  });

  test('a free day on New Year’s Eve and on the last day of a month', () => {
    const newYear = run([...range(new Date(2026, 11, 27), 4), ...range(new Date(2027, 0, 1), 3)]); // 31 Dec missed
    assert.deepEqual(streakInfo(newYear, new Date(2027, 0, 3, 20)), { days: 7, freeDay: '2026-12-31' });
    const month = run([...range(new Date(2026, 8, 26), 4), ...range(new Date(2026, 9, 1), 2)]); // 30 Sep missed
    assert.deepEqual(streakInfo(month, new Date(2026, 9, 2, 9)), { days: 6, freeDay: '2026-09-30' });
  });

  test('the reference implementation agrees on the hand-made cases', () => {
    const now = new Date(2026, 9, 5, 12);
    const back = (ns: number[]) => run(ns.map((n) => addDays(now, -n)));
    for (const days of [[0, 1, 2], [1, 2], [0, 1, 3, 4], [2, 3, 4], [0, 3, 4, 5], [0, 1, 3, 4, 6, 7], [0, 1, 3, 4, 5, 6, 7, 8, 10, 11]]) {
      const p = back(days);
      assert.equal(streakInfo(p, now).days, referenceStreak(p.daily, now), days.join(','));
    }
  });
});
