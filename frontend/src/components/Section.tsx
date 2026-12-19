import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { spacing } from '@/theme';

import { Text } from './Text';

type Props = { title: string; children: ReactNode; onLayout?: ViewProps['onLayout'] };

/** A titled block of related content. */
export function Section({ title, children, onLayout }: Props) {
  return (
    <View style={styles.section} onLayout={onLayout}>
      <Text variant="heading">{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
});
