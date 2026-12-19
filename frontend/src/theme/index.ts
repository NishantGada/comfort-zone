import { tile } from './themes/tile';
import type { Theme, ThemeColors } from './types';

export type ThemeColorName = keyof ThemeColors;

/**
 * The one place that decides how the app looks.
 * To change it, import another theme from ./themes and assign it here.
 */
export const theme: Theme = tile;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, full: 999 } as const;

export const typography = {
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const;

/** Smallest comfortable size for anything that can be tapped. */
export const TOUCH_SIZE = 44;
