import { Text as NativeText, type TextProps } from 'react-native';

import { theme, typography, type ThemeColorName } from '@/theme';

type Variant = keyof typeof typography;

type Props = TextProps & {
  variant?: Variant;
  color?: ThemeColorName;
};

const HEADINGS: readonly Variant[] = ['title', 'titleSmall', 'heading'];

/** How far text grows with the phone's text size setting. Headings are large already. */
const MAX_SCALE = 1.6;
const MAX_HEADING_SCALE = 1.3;

export function Text({ variant = 'body', color = 'text', style, ...rest }: Props) {
  const isHeading = HEADINGS.includes(variant);
  return (
    <NativeText
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={isHeading ? MAX_HEADING_SCALE : MAX_SCALE}
      style={[typography[variant], { color: theme.colors[color] }, style]}
      {...rest}
    />
  );
}
