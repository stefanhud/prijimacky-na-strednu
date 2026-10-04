/** Helpers for writing math expressions in Slovak notation (·, :, −, superscripts). */
import { fmtNum, MINUS, NBSP } from '../format';

/** A number inside an expression: negative numbers go in parentheses, "(−4)". */
export function num(x: number): string {
  return x < 0 ? `(${fmtNum(x)})` : fmtNum(x);
}

const SUPERSCRIPTS: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

/** 4 → "⁴" */
export function sup(n: number): string {
  return String(n)
    .split('')
    .map((d) => SUPERSCRIPTS[d])
    .join('');
}

/** Minutes after midnight → "7.05" (Slovak notation: hours, dot, minutes). */
export function clock(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h}.${String(m).padStart(2, '0')}`;
}

/** Keeps a short expression on one line in the app. */
export function noWrap(text: string): string {
  return text.replace(/ /g, NBSP);
}

export interface Term {
  coef: number;
  /** true = term with x, false = constant */
  x?: boolean;
}

/** [{6, x}, {−15}, {−2, x}, {8}] → "6x − 15 − 2x + 8" (zero terms are skipped). */
export function renderTerms(terms: Term[]): string {
  const parts: string[] = [];
  for (const t of terms) {
    if (t.coef === 0) continue;
    const abs = Math.abs(t.coef);
    const body = t.x ? (abs === 1 ? 'x' : `${fmtNum(abs)}x`) : fmtNum(abs);
    if (parts.length === 0) parts.push(t.coef < 0 ? `${MINUS}${body}` : body);
    else parts.push(`${t.coef < 0 ? MINUS : '+'} ${body}`);
  }
  return parts.length ? parts.join(' ') : '0';
}
