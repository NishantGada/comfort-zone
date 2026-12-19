import { fonts } from './fonts';
import { tile } from './themes/tile';
import type { Theme, ThemeColors } from './types';

export type ThemeColorName = keyof ThemeColors;

/**
 * The one place that decides how the app looks.
 * To change it, import another theme from ./themes and assign it here.
 */
export const theme: Theme = tile;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 24, full: 999 } as const;

/** Titles and headings have no fontWeight because each weight is its own font file. */
export const typography = {
  title: { fontSize: 28, lineHeight: 33, fontFamily: fonts.title },
  /** For titles too long to look good at full size. */
  titleSmall: { fontSize: 21, lineHeight: 26, fontFamily: fonts.title },
  heading: { fontSize: 19, lineHeight: 25, fontFamily: fonts.heading },
  body: { fontSize: 16, lineHeight: 23, fontWeight: '400' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const;

/** Smallest comfortable size for anything that can be tapped. */
export const TOUCH_SIZE = 44;
