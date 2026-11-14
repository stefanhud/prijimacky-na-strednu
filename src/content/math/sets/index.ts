import type { MathTemplate } from '../template';
import { beh } from './beh';
import { cyklotrasa } from './cyklotrasa';
import { klubovna } from './klubovna';
import { klzisko } from './klzisko';
import { setTemplates, type MathSet } from './set';
import { stavba } from './stavba';
import { volby } from './volby';

/** The task sets: a shared „zadanie“ with three tasks each. */
export const MATH_SETS: MathSet[] = [cyklotrasa, beh, klubovna, stavba, klzisko, volby];

const TEMPLATES = new Map(MATH_SETS.map((set) => [set.id, setTemplates(set)]));

/** The generators of all set tasks („zadanie-cyklotrasa-2“). They are not part of topic drills. */
export const SET_TEMPLATES: MathTemplate[] = [...TEMPLATES.values()].flat();

/** The generators of one set's tasks, in the order of the tasks. */
export function templatesOfSet(setId: string): MathTemplate[] {
  return TEMPLATES.get(setId) ?? [];
}

export function findSet(id: string): MathSet | undefined {
  return MATH_SETS.find((s) => s.id === id);
}
