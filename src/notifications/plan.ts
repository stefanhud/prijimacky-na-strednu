/**
 * Which reminders to schedule – pure logic, no phone APIs, so it can be tested.
 *
 * The gentle rules:
 * - off until the user turns them on,
 * - at most one per day, at the hour the user picked,
 * - none today if the user already practised today,
 * - only the next 7 days are scheduled, and the plan is renewed whenever the app opens –
 *   so after a week without opening the app, the reminders stop by themselves.
 */
import { NOUNS, withCount } from '../content/forms';
import { answeredToday, dueMistakes, streak, type Progress } from '../storage/progress-model';

export const REMINDER_HOURS = [16, 18, 20];
export const REMINDER_DAYS = 7;

const EXAM_DATE = new Date(2027, 2, 17);
const NBSP = '\u00A0';

export interface ReminderText {
  title: string;
  body: string;
}

export interface PlannedReminder extends ReminderText {
  date: Date;
}

interface Context {
  /** When the reminder goes off. */
  date: Date;
  /** When it is planned – the plan is renewed whenever the app opens. */
  now: Date;
  progress: Progress;
}

type Message = (ctx: Context) => ReminderText | null;

const text = (title: string, body: string): Message => () => ({ title, body });

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

const dayNumber = (date: Date) => Math.round(startOfDay(date).getTime() / 86_400_000);

function daysToExam(date: Date): number {
  return dayNumber(EXAM_DATE) - dayNumber(date);
}

// Light humour, never guilt-tripping, and no gendered forms (vyriešil/a): the same text for everyone.
const RYCHLY_TEST = text('Rýchly test', 'Máš 5 minút? A) áno B) jasné C) určite D) poďme na to');
const POLOVICA = text('Polovica práce je hotová', 'Mobil už držíš v ruke. Druhá polovica sú tri úlohy.');
const VIDEO = text('Kratšie ako video', 'Jedna úloha trvá menej ako krátke video. A v hlave ti zostane dlhšie.');
const HVIEZDICKY = text('Hviezdičky samy nenaskočia', 'Skúšali sme to. Fungujú len vyriešené úlohy.');
const SLUSNA = text('Slušná pripomienka', 'Dnes jediná, ako sme sľúbili. Tak čo, pár úloh?');
const MOZOG = text('Tvoj mozog volal', 'Vraj sa nudí. Máme pre neho pár úloh.');
const CHYBY_NIKTO = text('Chyby nikto neuvidí', 'Tvoj pokrok zostáva len v tvojom mobile. Pokojne sa pomýľ – z chýb sa učíš najviac.');
const HLADA_SA_X = text('Hľadá sa x', 'Neznáma x sa zase schovala v rovnici. Pomôžeš ju nájsť?');
const PRAVDEPODOBNOST = text('Pravdepodobnosť dňa', 'Že ťa dnešná úloha prekvapí: 1/2. Že ju zvládneš: oveľa väčšia.');
const KALKULACKA = text('Kalkulačka nabitá', 'Úlohy pripravené. Môžeme?');
const PYTAGORAS = text('a² + b² = pohoda', 'Pár úloh denne a Pytagorova veta ťa nezaskočí.');
const PERCENTA = text(`Zľava 0${NBSP}%, zábava 100${NBSP}%`, 'Percentá čakajú. Tri úlohy a máš to.');
const BYT = text('Byť, či nebyť?', 'Ypsilon tam je určite. Zopakuj si vybrané slová.');
const CIARKA = text('Čiarka hľadá miesto', 'Pred „že“? Pred „ktorý“? Dve minúty a budeš to vedieť.');
const HVIEZDOSLAV = text('Hviezdoslav by sa potešil', 'My tiež. Dáš si dnes pár úloh zo slovenčiny?');

const COUNTDOWN: Message = ({ date }) => {
  const days = daysToExam(date);
  return days > 0 ? { title: 'Psst…', body: `Testovanie 9 je o ${withCount(days, NOUNS.den)}. Žiadna panika – stačí pár úloh denne.` } : null;
};

const WEEKDAY: Message = ({ date }) => {
  const day = date.getDay();
  if (day === 1) return { title: 'Pondelok', body: 'Nikto ho nemá rád. Pár úloh ho ale vylepší.' };
  if (day === 5) return { title: 'Piatok!', body: 'Tri úlohy a víkend môže začať.' };
  if (day === 6 || day === 0) return { title: 'Víkend', body: 'Hlavne oddychuj. A medzitým jedna-dve úlohy?' };
  return null;
};

const MISTAKES: Message = ({ date, progress }) =>
  dueMistakes(progress, date).length > 0
    ? { title: 'Chyby sa vrátili', body: 'Nie sú urazené, chcú len druhú šancu. Nájdeš ich v časti Moje chyby.' }
    : null;

/**
 * Only for tomorrow's reminder, planned after practising today: then the streak is certainly still
 * alive when it goes off (a reminder only goes off on a day without practice so far).
 */
const STREAK: Message = ({ date, now, progress }) => {
  const tomorrow = dayNumber(date) === dayNumber(now) + 1;
  const days = streak(progress, now);
  return tomorrow && answeredToday(progress, now) > 0 && days >= 2 ? { title: `Séria ${withCount(days, NOUNS.den)}!`, body: 'Stačí jedna úloha a pokračuje.' } : null;
};

/**
 * One slot per day, in turn: no message comes back within 16 days. A slot whose message doesn't fit
 * the day (wrong weekday, no mistake due…) uses its own fallback, which appears nowhere else – so
 * two days never get the same text (after the exam MOZOG can come twice, in different weeks).
 */
const ROTATION: { message: Message; fallback?: Message }[] = [
  { message: RYCHLY_TEST },
  { message: HLADA_SA_X },
  { message: WEEKDAY, fallback: KALKULACKA },
  { message: POLOVICA },
  { message: BYT },
  { message: COUNTDOWN, fallback: MOZOG },
  { message: PRAVDEPODOBNOST },
  { message: MISTAKES, fallback: CHYBY_NIKTO },
  { message: VIDEO },
  { message: PYTAGORAS },
  { message: MOZOG },
  { message: STREAK, fallback: HVIEZDICKY },
  { message: CIARKA },
  { message: SLUSNA },
  { message: PERCENTA },
  { message: HVIEZDOSLAV },
];

/** Days before the exam that get their own message instead of the rotation. */
const MILESTONES: Record<number, ReminderText> = {
  100: { title: `Ešte 100${NBSP}dní`, body: 'Okrúhle číslo. Dobrý deň začať – alebo pokračovať.' },
  7: { title: 'Testovanie 9 je o týždeň', body: 'Teraz hlavne opakovať a dobre spať. Pár úloh na rozcvičku?' },
  1: { title: 'Zajtra je to tu!', body: 'Zopakuj si pár úloh, pribaľ modré pero a kalkulačku a choď skoro spať. Držíme palce!' },
};

/** The reminder for `date`, planned at `now`. */
export function reminderMessage(date: Date, progress: Progress, now = date): ReminderText {
  const milestone = MILESTONES[daysToExam(date)];
  if (milestone) return milestone;
  const slot = ROTATION[((dayNumber(date) % ROTATION.length) + ROTATION.length) % ROTATION.length];
  const ctx = { date, now, progress };
  return slot.message(ctx) ?? slot.fallback!(ctx)!;
}

export function planReminders(progress: Progress, now = new Date()): PlannedReminder[] {
  const { enabled, hour } = progress.profile.reminders;
  if (!enabled) return [];
  const practisedToday = answeredToday(progress, now) > 0;
  const plan: PlannedReminder[] = [];
  for (let offset = 0; plan.length < REMINDER_DAYS; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, 0, 0, 0);
    if (offset === 0 && (practisedToday || date <= now)) continue;
    plan.push({ date, ...reminderMessage(date, progress, now) });
  }
  return plan;
}

/** "18.00" */
export function formatHour(hour: number): string {
  return `${hour}.00`;
}

