/** Number formatting in Slovak typography: decimal comma, space as thousands separator, "−" minus. */

export const NBSP = ' ';
export const MINUS = '−';

/** Removes floating-point noise such as 0.1 + 0.2 = 0.30000000000000004. */
export function clean(x: number): number {
  return Math.round(x * 1e9) / 1e9;
}

export function isInt(x: number): boolean {
  return Math.abs(x - Math.round(x)) < 1e-9;
}

/** Number of decimal places of a (cleaned) number, e.g. 4.8 → 1. */
export function decimalsOf(x: number): number {
  const s = String(clean(x));
  const dot = s.indexOf('.');
  return dot === -1 ? 0 : s.length - dot - 1;
}

export function fmtNum(x: number, decimals?: number): string {
  const abs = Math.abs(clean(x));
  const s = decimals === undefined ? String(abs) : abs.toFixed(decimals);
  const [int, frac] = s.split('.');
  const grouped = int.length >= 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) : int;
  const negative = x < 0 && Number(s) !== 0;
  return (negative ? MINUS : '') + grouped + (frac ? `,${frac}` : '');
}

export function fmtMoney(x: number): string {
  return `${fmtNum(x, 2)}${NBSP}€`;
}

export function fmtPercent(p: number): string {
  return `${fmtNum(p)}${NBSP}%`;
}

export function fmtUnit(x: number, unit: string, decimals?: number): string {
  return `${fmtNum(x, decimals)}${NBSP}${unit}`;
}

/** "1, 3, 5 a 8" (or "0 alebo 5" with conjunction "alebo") */
export function joinList(items: string[], conjunction: 'a' | 'alebo' = 'a'): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} ${conjunction} ${items[items.length - 1]}`;
}

/** Fills {name} placeholders; throws on a missing value so a typo can't reach the student. */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = vars[key];
    if (value === undefined) throw new Error(`Missing value for {${key}} in "${text}"`);
    return typeof value === 'number' ? fmtNum(value) : value;
  });
}
