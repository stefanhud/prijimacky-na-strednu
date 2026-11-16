/** Reference sheets: math formulas and SJL terms, each with a short explanation and an example. */
export interface RefItem {
  id: string;
  title: string;
  /** Math: the formula, shown large. */
  formula?: string;
  /** Plain-language explanation or definition. */
  text: string;
  /** Worked example (math) or sample text (SJL). In SJL, a part in **double asterisks** is highlighted. */
  example: string;
  /** Where an SJL example comes from, e.g. "Janko Kráľ: Orol vták". */
  source?: string;
  /** The example is a literal quote from this reading text (checked in tests). */
  quoteOf?: string;
  /** Math: calculations from the example, [expression, result], re-computed in tests. */
  checks?: [string, string][];
}

export interface RefSection {
  id: string;
  title: string;
  items: RefItem[];
}
