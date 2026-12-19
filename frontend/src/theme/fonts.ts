import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';

/** Typefaces for titles and headings. To change them, swap the two imports and the names below. */
export const fontFiles = { BricolageGrotesque_600SemiBold, BricolageGrotesque_700Bold };

export const fonts = {
  title: 'BricolageGrotesque_700Bold',
  heading: 'BricolageGrotesque_600SemiBold',
} as const satisfies Record<string, keyof typeof fontFiles>;
