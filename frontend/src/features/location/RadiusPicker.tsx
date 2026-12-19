import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/Chip';
import { RADIUS_OPTIONS_KM } from '@/lib/config';
import { spacing } from '@/theme';

import { useSearchArea } from './SearchAreaProvider';

export function RadiusPicker() {
  const { radiusKm, setRadiusKm } = useSearchArea();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.row}
      contentContainerStyle={styles.content}
      accessibilityRole="radiogroup"
      accessibilityLabel="Search radius">
      {RADIUS_OPTIONS_KM.map((option) => (
        <Chip
          key={option}
          role="radio"
          label={`${option} km`}
          isSelected={option === radiusKm}
          onPress={() => setRadiusKm(option)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexGrow: 0 },
  content: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
});
