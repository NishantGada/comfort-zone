import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { radius, spacing, theme, TOUCH_SIZE } from '@/theme';

import { RadiusPicker } from './RadiusPicker';
import { useSearchArea } from './SearchAreaProvider';

/** Says where we are looking and how far, in one line. Tapping the distance shows the other choices. */
export function AreaSummary() {
  const { center, isAroundMe, radiusKm, moveToMe } = useSearchArea();
  const [isChoosing, setIsChoosing] = useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.place}>
          <Text variant="label">Near {center.name}</Text>
          {!isAroundMe && (
            <Text
              variant="caption"
              color="primary"
              accessibilityRole="button"
              onPress={() => void moveToMe()}
              style={styles.link}>
              Use my location
            </Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Within ${radiusKm} km. Change distance`}
          accessibilityState={{ expanded: isChoosing }}
          onPress={() => setIsChoosing(!isChoosing)}
          style={styles.distance}>
          <Text variant="label" color="primary">
            Within {radiusKm} km
          </Text>
          <Icon name={isChoosing ? 'chevron-up' : 'chevron-down'} size={16} color="primary" />
        </Pressable>
      </View>
      {isChoosing && (
        <View style={styles.choices}>
          <RadiusPicker onPicked={() => setIsChoosing(false)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  place: { flex: 1 },
  link: { fontWeight: '600', paddingVertical: spacing.xs },
  distance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: TOUCH_SIZE,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: theme.colors.surface,
  },
  // The picker brings its own margins, so cancel the header's.
  choices: { marginHorizontal: -spacing.lg },
});
