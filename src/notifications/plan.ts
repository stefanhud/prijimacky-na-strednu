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
import { answeredToday, dueMistakes, type Progress } from '../storage/progress-model';

export const REMINDER_HOURS = [16, 18, 20];
export const REMINDER_DAYS = 7;
export const REMINDER_TITLE = 'Deviatak';

const EXAM_DATE = new Date(2027, 2, 17);

export interface PlannedReminder {
  date: Date;
  title: string;
  body: string;
}

interface Context {
  date: Date;
  progress: Progress;
}

/** Friendly, never guilt-tripping. A message returns null when it doesn't fit the day. */
const MESSAGES: ((ctx: Context) => string | null)[] = [
  () => 'Máš päť minút? Pár úloh ťa posunie bližšie k prijímačkám.',
  ({ date }) => {
    const days = Math.round((EXAM_DATE.getTime() - startOfDay(date).getTime()) / 86_400_000);
    return days > 0 ? `Testovanie 9 je o ${withCount(days, NOUNS.den)}. Dnes stačí pár úloh.` : null;
  },
  () => 'Nepreruš svoju sériu – stačí vyriešiť jednu úlohu.',
  ({ date, progress }) =>
    dueMistakes(progress, date).length > 0 ? 'Niektoré tvoje chyby sú dnes na zopakovanie. Nájdeš ich v časti Moje chyby.' : null,
  () => 'Matematika alebo slovenčina? Vyber si a vyrieš pár úloh.',
  () => 'Mozog sa trénuje ako svaly. Dáš si dnes krátky tréning?',
];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Rotates through the messages by calendar day, skipping ones that don't fit. */
export function reminderMessage(date: Date, progress: Progress): string {
  const dayNumber = Math.floor(startOfDay(date).getTime() / 86_400_000);
  for (let i = 0; i < MESSAGES.length; i++) {
    const text = MESSAGES[(dayNumber + i) % MESSAGES.length]({ date, progress });
    if (text) return text;
  }
  return MESSAGES[0]({ date, progress })!;
}

export function planReminders(progress: Progress, now = new Date()): PlannedReminder[] {
  const { enabled, hour } = progress.profile.reminders;
  if (!enabled) return [];
  const practisedToday = answeredToday(progress, now) > 0;
  const plan: PlannedReminder[] = [];
  for (let offset = 0; plan.length < REMINDER_DAYS; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, 0, 0, 0);
    if (offset === 0 && (practisedToday || date <= now)) continue;
    plan.push({ date, title: REMINDER_TITLE, body: reminderMessage(date, progress) });
  }
  return plan;
}

/** "18.00" */
export function formatHour(hour: number): string {
  return `${hour}.00`;
}

