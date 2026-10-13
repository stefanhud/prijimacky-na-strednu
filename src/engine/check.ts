import { gcd } from '../content/math/rng';
import type { Task } from '../content/types';

export interface CheckResult {
  correct: boolean;
  /** Extra hint, e.g. "the value is right but the fraction is not in lowest terms". */
  note?: string;
}

const MINUS_SIGNS = /[−–—]/g;
const SPACES = /[\s  ]/g;

/**
 * Letters with accents as one character (NFC), without invisible characters. Phone keyboards
 * sometimes send „š“ as s + a combining caron, which would not match the stored „š“.
 */
const canonical = (input: string) => (typeof input.normalize === 'function' ? input.normalize('NFC') : input).replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '');

/**
 * Reads the first number in the input: comma or dot as decimal separator, spaces between digit
 * groups allowed, anything after the number (a unit) ignored. "x = −3" → −3, "4 500 l" → 4500,
 * "4,8 m2" → 4.8. Returns null if there is no number. A fraction "27/2" is evaluated.
 */
export function parseNumber(input: string): number | null {
  const s = canonical(input).replace(MINUS_SIGNS, '-');
  const match = /-?\s*\d[\d\s  .,]*(\/\s*\d+)?/.exec(s);
  if (!match) return null;
  const token = match[0].replace(SPACES, '').replace(/[.,]+$/, '');
  if (token.includes('/')) {
    const fraction = parseFraction(token);
    return fraction ? fraction.num / fraction.den : null;
  }
  const normalized = token.replace(',', '.');
  if ((token.match(/[.,]/g) ?? []).length > 1) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** "3/8", " 3 / 8 ", "−1/2" → {num, den}; null for anything else. */
export function parseFraction(input: string): { num: number; den: number } | null {
  const m = /^\s*(-?)\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(input.replace(MINUS_SIGNS, '-'));
  if (!m) return null;
  const den = Number(m[3]);
  if (den === 0) return null;
  return { num: (m[1] ? -1 : 1) * Number(m[2]), den };
}

/** Trims, collapses spaces, strips quotes and final punctuation; lower-case unless caseSensitive. */
export function normalizeText(input: string, caseSensitive = false): string {
  const s = canonical(input)
    .replace(SPACES, ' ')
    .replace(/["„“”‚‘’'«»]/g, '')
    .trim()
    .replace(/[.,!?;:]+$/, '')
    .replace(/ +/g, ' ')
    .trim();
  return caseSensitive ? s : s.toLocaleLowerCase('sk');
}

const sameNumber = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

export function checkAnswer(task: Task, answer: string): CheckResult {
  if (task.type === 'mc') return { correct: answer === task.correct };
  if (!answer.trim()) return { correct: false };

  switch (task.answerKind) {
    case 'number': {
      const expected = parseNumber(task.correct);
      const given = parseNumber(answer);
      if (expected === null) throw new Error(`Task ${task.id} has a non-numeric answer "${task.correct}"`);
      if (given === null) return { correct: false, note: 'Odpoveď má byť číslo.' };
      return { correct: sameNumber(given, expected) };
    }
    case 'fraction': {
      const expected = parseFraction(task.correct);
      if (!expected) throw new Error(`Task ${task.id} has a non-fraction answer "${task.correct}"`);
      const given = parseFraction(answer);
      if (!given) {
        const value = parseNumber(answer);
        const equal = value !== null && sameNumber(value, expected.num / expected.den);
        return { correct: false, note: equal ? 'Hodnota sedí, ale výsledok zapíš ako zlomok, napríklad 3/8.' : 'Výsledok zapíš ako zlomok, napríklad 3/8.' };
      }
      const equal = given.num * expected.den === expected.num * given.den;
      if (!equal) return { correct: false };
      if (gcd(given.num, given.den) !== 1) return { correct: false, note: 'Hodnota sedí, ale zlomok nie je v základnom tvare – skráť ho.' };
      return { correct: true };
    }
    case 'text': {
      if (task.wordList) {
        // Several words: separators don't matter (byliny, zmesi – obilnín), order only when 'ordered'.
        const words = (s: string) => {
          const w = normalizeText(s, task.caseSensitive).split(/[\s,;–—\-/]+/).filter(Boolean);
          return (task.wordList === 'any' ? w.sort() : w).join(' ');
        };
        const given = words(answer);
        return { correct: [task.correct, ...(task.acceptedAnswers ?? [])].some((a) => words(a) === given) };
      }
      const given = normalizeText(answer, task.caseSensitive);
      const accepted = [task.correct, ...(task.acceptedAnswers ?? [])].map((a) => normalizeText(a, task.caseSensitive));
      return { correct: accepted.includes(given) };
    }
  }
}
