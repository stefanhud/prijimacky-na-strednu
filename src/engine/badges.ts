import { topicsWithContent } from '../content';
import { areasOf } from '../content/topics';
import type { Subject } from '../content/types';
import { dayKey, streakInfo, topicKey, type Progress } from '../storage/progress-model';

import { readiness, GOOD_STARS } from './readiness';
import { topicStars } from './recommend';

const SUBJECTS: Subject[] = ['math', 'sjl'];

export interface Badge {
  id: string;
  title: string;
  /** What earns it – shown on locked badges too, so the student knows what to aim for. */
  detail: string;
  earned: (p: Progress, now: Date) => boolean;
}

const totals = (p: Progress) =>
  Object.values(p.topics).reduce((acc, s) => ({ correct: acc.correct + s.correct, wrong: acc.wrong + s.attempts - s.correct }), {
    correct: 0,
    wrong: 0,
  });

const stars = (p: Progress, subject: Subject, topic: string) => topicStars(p.topics[topicKey(subject, topic)]);

/**
 * The badges, in the order they are shown. Each rewards practice or correct answers – never
 * taps, purchases or time spent in the app. Texts avoid gendered forms ("zvládnutá oblasť",
 * not "zvládol si").
 */
export const BADGES: Badge[] = [
  { id: 'prvy-test', title: 'Prvý test', detail: 'Dokončený cvičný test', earned: (p) => p.mocks.some((m) => m.score > 0) },
  {
    id: 'test-80',
    title: 'Na výbornú',
    detail: 'Cvičný test na 80\u00a0% a viac',
    earned: (p) => p.mocks.some((m) => m.total > 0 && m.score / m.total >= 0.8),
  },
  {
    id: 'oba-predmety',
    title: 'Oba predmety',
    detail: 'Cvičný test z matematiky aj zo slovenčiny',
    earned: (p) => SUBJECTS.every((s) => p.mocks.some((m) => m.subject === s && m.score > 0)),
  },
  { id: 'seria-7', title: 'Týždenná séria', detail: 'Séria 7 dní', earned: (p, now) => streakInfo(p, now).days >= 7 },
  { id: 'seria-30', title: 'Mesačná séria', detail: 'Séria 30 dní', earned: (p, now) => streakInfo(p, now).days >= 30 },
  { id: 'stovka', title: 'Stovka', detail: '100 správnych odpovedí', earned: (p) => totals(p).correct >= 100 },
  {
    id: 'tri-hviezdy',
    title: 'Tri hviezdy',
    detail: 'Prvá téma s plným počtom hviezd',
    earned: (p) => Object.values(p.topics).some((s) => topicStars(s) === 3),
  },
  {
    id: 'vsetky-temy',
    title: 'Všetky témy',
    detail: 'Vyskúšaná každá téma jedného predmetu',
    earned: (p) => SUBJECTS.some((s) => topicsWithContent(s).every(({ topic }) => (p.topics[topicKey(s, topic.id)]?.attempts ?? 0) > 0)),
  },
  {
    id: 'oblast',
    title: 'Zvládnutá oblasť',
    detail: 'Všetky témy jednej oblasti aspoň na dve hviezdy',
    earned: (p) =>
      SUBJECTS.some((s) => {
        const topics = topicsWithContent(s).map((t) => t.topic);
        return areasOf(s).some((a) => {
          const inArea = topics.filter((t) => t.area === a.id);
          return inArea.length > 0 && inArea.every((t) => stars(p, s, t.id) >= GOOD_STARS);
        });
      }),
  },
  {
    // A mistake is fixed for good when it leaves "Moje chyby" after its third right review (REVIEW_DAYS).
    id: 'chyby',
    title: 'Chyby opravené',
    detail: '10 chýb opravených natrvalo',
    earned: (p) => p.fixedMistakes >= 10,
  },
  {
    id: 'polovica',
    title: 'Polovica cesty',
    detail: 'Pripravenosť 50\u00a0% v jednom predmete',
    earned: (p) => SUBJECTS.some((s) => readiness(p, s).percent >= 50),
  },
  {
    id: 'v-cieli',
    title: 'Takmer v cieli',
    detail: 'Pripravenosť 80\u00a0% v jednom predmete',
    earned: (p) => SUBJECTS.some((s) => readiness(p, s).percent >= 80),
  },
];

export function findBadge(id: string): Badge | undefined {
  return BADGES.find((b) => b.id === id);
}

/** Adds the badges earned by now (with today's date). Returns the same object when nothing is new. */
export function applyBadges(progress: Progress, now = new Date()): Progress {
  const fresh = BADGES.filter((b) => !progress.badges[b.id] && b.earned(progress, now));
  if (!fresh.length) return progress;
  const day = dayKey(now);
  return { ...progress, badges: { ...progress.badges, ...Object.fromEntries(fresh.map((b) => [b.id, day])) } };
}
