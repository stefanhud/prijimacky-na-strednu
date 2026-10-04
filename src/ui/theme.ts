import { Platform, useColorScheme } from 'react-native';

import type { Subject } from '@/content/types';

/**
 * Direction B – bright and playful: warm paper background, chunky colour tiles with a darker
 * "pressable" bottom edge. Every colour has a dark-mode twin.
 */
const light = {
  background: '#FBF7EF',
  surface: '#FFFFFF',
  surfaceMuted: '#F1EFE8',
  border: '#EAE6DC',
  borderStrong: '#D3D1C7',
  text: '#2C2C2A',
  textMuted: '#5F5E5A',
  textFaint: '#888780',
  /** Streak, daily goal, timer warnings */
  amber: '#EF9F27',
  amberSoft: '#FAEEDA',
  amberText: '#854F0B',
  success: '#639922',
  successEdge: '#3B6D11',
  successSoft: '#EAF3DE',
  successBorder: '#97C459',
  successText: '#27500A',
  danger: '#E24B4A',
  dangerSoft: '#FCEBEB',
  dangerBorder: '#F09595',
  dangerText: '#791F1F',
  onColor: '#FFFFFF',
};

const dark: typeof light = {
  background: '#191816',
  surface: '#24231F',
  surfaceMuted: '#2E2D29',
  border: '#36352F',
  borderStrong: '#4A4943',
  text: '#F1EFE8',
  textMuted: '#B4B2A9',
  textFaint: '#888780',
  amber: '#EF9F27',
  amberSoft: '#412402',
  amberText: '#FAC775',
  success: '#639922',
  successEdge: '#27500A',
  successSoft: '#173404',
  successBorder: '#639922',
  successText: '#C0DD97',
  danger: '#E24B4A',
  dangerSoft: '#501313',
  dangerBorder: '#A32D2D',
  dangerText: '#F7C1C1',
  onColor: '#FFFFFF',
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
  dark: {
    math: { main: '#7F77DD', edge: '#3C3489', soft: '#26215C', softText: '#CECBF6', onMainMuted: '#EEEDFE' },
    sjl: { main: '#D85A30', edge: '#712B13', soft: '#4A1B0C', softText: '#F5C4B3', onMainMuted: '#FAECE7' },
  },
};

export function useSubjectPalette(subject: Subject): SubjectPalette {
  return SUBJECTS[useColorScheme() === 'dark' ? 'dark' : 'light'][subject];
}

/** SF Pro Rounded on iOS for headings and numbers – friendlier than the default font. */
export const roundedFont = Platform.select({ ios: 'ui-rounded', default: undefined });

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 14, lg: 18, xl: 22, pill: 999 } as const;
/** Height of the darker bottom edge on chunky buttons, tiles and options. */
export const EDGE = 4;

/** On web the native tab bar floats over the top of the tab screens; on phones it sits at the bottom. */
export const TAB_BAR_TOP = Platform.OS === 'web' ? 56 : 0;
