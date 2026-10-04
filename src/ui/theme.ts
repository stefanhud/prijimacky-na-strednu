import { useColorScheme } from 'react-native';

import type { Subject } from '@/content/types';

const light = {
  background: '#F6F5F2',
  surface: '#FFFFFF',
  surfaceMuted: '#EEEDE8',
  border: '#E1DFD8',
  text: '#1C1B19',
  textMuted: '#6B6862',
  primary: '#2652C9',
  primarySoft: '#E6ECFA',
  sjl: '#0F7A5F',
  sjlSoft: '#E2F2EC',
  success: '#167A3E',
  successSoft: '#E3F3E8',
  danger: '#B42318',
  dangerSoft: '#FBE7E5',
  warning: '#9A5B00',
  warningSoft: '#FDF0DC',
  onPrimary: '#FFFFFF',
};

const dark: typeof light = {
  background: '#121212',
  surface: '#1D1D1C',
  surfaceMuted: '#272725',
  border: '#34332F',
  text: '#F2F1ED',
  textMuted: '#A3A099',
  primary: '#7EA0F5',
  primarySoft: '#1E2A47',
  sjl: '#5CC9A6',
  sjlSoft: '#15332A',
  success: '#5BC383',
  successSoft: '#163323',
  danger: '#F2877C',
  dangerSoft: '#3D1C19',
  warning: '#F0B45C',
  warningSoft: '#3A2A12',
  onPrimary: '#0E1424',
};

export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

/** Accent colour of a subject. */
export function subjectColors(c: Colors, subject: Subject): { accent: string; soft: string } {
  return subject === 'math' ? { accent: c.primary, soft: c.primarySoft } : { accent: c.sjl, soft: c.sjlSoft };
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;
