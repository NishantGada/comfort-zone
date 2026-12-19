import { Text as NativeText, type TextProps } from 'react-native';

import { theme, typography, type ThemeColorName } from '@/theme';

type Props = TextProps & {
  variant?: keyof typeof typography;
  color?: ThemeColorName;
};

export function Text({ variant = 'body', color = 'text', style, ...rest }: Props) {
  const isHeading = variant === 'title' || variant === 'titleSmall' || variant === 'heading';
  return (
    <NativeText
      accessibilityRole={isHeading ? 'header' : undefined}
      style={[typography[variant], { color: theme.colors[color] }, style]}
      {...rest}
    />
  );
}
