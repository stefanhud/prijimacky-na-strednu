/** Short encouraging lines shown after an answer and at the end of a drill or test. */

const CORRECT = ['Výborne!', 'Správne!', 'Super!', 'Presne tak!', 'Paráda!', 'Bravo!'];
const WRONG = ['Tentoraz nie', 'Skoro!', 'Nevadí, pozri si riešenie', 'Toto nevyšlo'];

/** Stable choice per task, so the line doesn't change on re-render. */
function pick(lines: string[], key: string): string {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return lines[h % lines.length];
}

export function answerPraise(correct: boolean, taskId: string): string {
  return pick(correct ? CORRECT : WRONG, taskId);
}

/** Headline and sub-line for a finished drill or test. */
export function resultPraise(correct: number, total: number): { title: string; subtitle: string } {
  const rate = total ? correct / total : 0;
  if (total > 0 && correct === total) return { title: 'Bezchybne!', subtitle: 'Všetko správne. Len tak ďalej!' };
  if (rate >= 0.9) return { title: 'Fantastické!', subtitle: 'Takmer všetko správne. Len tak ďalej!' };
  if (rate >= 0.7) return { title: 'Výborne!', subtitle: 'Väčšinu úloh máš správne.' };
  if (rate >= 0.5) return { title: 'Dobrá práca!', subtitle: 'Pozri si chyby a skús to znova.' };
  return { title: 'Nevzdávaj sa!', subtitle: 'Každá úloha ťa niečo naučí. Chyby si nájdeš v časti Moje chyby.' };
}
