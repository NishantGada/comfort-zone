import { Pressable, StyleSheet, View } from 'react-native';

import { spacing, TOUCH_SIZE } from '@/theme';

import { Icon } from './Icon';

const ALL_STARS = [1, 2, 3, 4, 5] as const;

/** Lets someone choose 1 to 5 stars. */
export function StarInput({ value, onChange }: { value: number | null; onChange: (stars: number) => void }) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Rating">
      {ALL_STARS.map((star) => (
        <Pressable
          key={star}
          accessibilityRole="radio"
          accessibilityLabel={star === 1 ? '1 star' : `${star} stars`}
          accessibilityState={{ checked: star === value }}
          onPress={() => onChange(star)}
          style={styles.touchArea}>
          <Icon name={star <= (value ?? 0) ? 'star' : 'star-outline'} size={30} color="star" />
        </Pressable>
      ))}
    </View>
  );
}

/** Shows how many stars someone gave. */
export function StarDisplay({ value }: { value: number }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${value} out of 5 stars`}>
      {ALL_STARS.map((star) => (
        <Icon key={star} name={star <= value ? 'star' : 'star-outline'} size={14} color="star" />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
  touchArea: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
});
