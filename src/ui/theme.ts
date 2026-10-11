import { Platform, useColorScheme } from 'react-native';

import type { Subject } from '@/content/types';

/**
 * „Zošit“ (notebook, 2026-10-11): ruled paper and ink in light mode, a school chalkboard in dark
 * mode. Corrections are in red pen, good answers in green pen, the daily goal is a highlighter.
 * Every colour has a dark-mode twin.
 */
const light = {
  background: '#FBF8F1',
  surface: '#FFFEFA',
  surfaceMuted: '#F3EEE2',
  border: '#E4DCCB',
  borderStrong: '#CDC3AD',
  /** Ink */
  text: '#1F2A5C',
  textMuted: '#555C7D',
  textFaint: '#9499AF',
  /** Streak, daily goal, timer warnings */
  amber: '#E39B18',
  amberSoft: '#FFF1C2',
  amberText: '#6B4A00',
  /** Green pen */
  success: '#2E7D4F',
  successEdge: '#21603B',
  successSoft: '#E5F2E8',
  successBorder: '#8CC5A0',
  successText: '#1D4F31',
  /** Red pen */
  danger: '#C8372D',
  dangerSoft: '#FBE9E6',
  dangerBorder: '#E8A097',
  dangerText: '#7E1F17',
  onColor: '#FFFFFF',
  /** Ruled lines of the page and the red margin line */
  rule: '#ECE5D5',
  margin: '#EDB5AB',
  /** Highlighter stroke (daily goal, „Ďalej“) */
  highlight: 'rgba(255, 221, 64, 0.55)',
  /** Sticky note */
  note: '#FFE680',
  noteEdge: '#E9C94A',
  noteText: '#3A3000',
};

const dark: typeof light = {
  background: '#1E2925',
  surface: '#25332D',
  surfaceMuted: '#2C3B35',
  border: '#36483F',
  borderStrong: '#4C6157',
  /** Chalk */
  text: '#EEECE5',
  textMuted: '#AEB8B1',
  textFaint: '#76847C',
  amber: '#F2C14E',
  amberSoft: '#3B3417',
  amberText: '#F6D98A',
  success: '#7FCB96',
  successEdge: '#3F7F55',
  successSoft: '#203B2C',
  successBorder: '#5FA176',
  successText: '#B9E6C6',
  danger: '#F08A7E',
  dangerSoft: '#3E2522',
  dangerBorder: '#A9564C',
  dangerText: '#F7C3BC',
  onColor: '#FFFFFF',
  rule: '#25322D',
  margin: '#5C3E39',
  highlight: 'rgba(242, 212, 107, 0.30)',
  note: '#E9D27A',
  noteEdge: '#C9AE4E',
  noteText: '#2F2A10',
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export interface SubjectPalette {
  /** Tile and primary button fill */
  main: string;
  /** Darker bottom edge of chunky elements */
  edge: string;
  /** Pale background */
  soft: string;
  /** Text on the pale background */
  softText: string;
  /** Light text on the main fill */
  onMainMuted: string;
}

const SUBJECTS: Record<'light' | 'dark', Record<Subject, SubjectPalette>> = {
  light: {
    math: { main: '#7F77DD', edge: '#534AB7', soft: '#EEEDFE', softText: '#3C3489', onMainMuted: '#EEEDFE' },
    sjl: { main: '#D85A30', edge: '#993C1D', soft: '#FAECE7', softText: '#712B13', onMainMuted: '#FAECE7' },
  },
  // Coloured chalk on the board.
  dark: {
    math: { main: '#8A82E3', edge: '#4B43A0', soft: '#2D3150', softText: '#D8D4FA', onMainMuted: '#EEEDFE' },
    sjl: { main: '#E0704A', edge: '#8A3A1E', soft: '#45302A', softText: '#F8CDBD', onMainMuted: '#FAECE7' },
  },
};

export function useSubjectPalette(subject: Subject): SubjectPalette {
  return SUBJECTS[useColorScheme() === 'dark' ? 'dark' : 'light'][subject];
}

/** SF Pro Rounded on iOS for numbers, buttons and labels – friendlier than the default font. */
export const roundedFont = Platform.select({ ios: 'ui-rounded', default: undefined });

/** The notebook's handwriting-free „printed“ headings: New York on iOS, the system serif elsewhere. */
export const serifFont = Platform.select({ ios: 'ui-serif', android: 'serif', default: 'Georgia, serif' });

/** Distance between the ruled lines of the page. */
export const RULE = 28;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 14, xl: 18, pill: 999 } as const;
/** Height of the darker bottom edge on chunky buttons, tiles and options (a stack of paper). */
export const EDGE = 3;

/** On web the native tab bar floats over the top of the tab screens; on phones it sits at the bottom. */
export const TAB_BAR_TOP = Platform.OS === 'web' ? 56 : 0;
