import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { theme, type ThemeColorName } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

type Props = {
  name: IconName;
  size?: number;
  color?: ThemeColorName;
};

/**
 * Every icon goes through here, so the icon set can be replaced in one file.
 * Icons are decoration: whatever they mean has to be said by a label next to them.
 */
export function Icon({ name, size = 20, color = 'text' }: Props) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={theme.colors[color]}
      allowFontScaling={false}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
