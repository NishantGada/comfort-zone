import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ChipRow } from '@/components/ChipRow';
import { Icon } from '@/components/Icon';
import { Notice } from '@/components/Message';
import { Text } from '@/components/Text';
import { TextLink } from '@/components/TextLink';
import { RADIUS_OPTIONS_KM } from '@/lib/config';
import { openAppSettings } from '@/lib/openAppSettings';
import { radius, spacing, theme, TOUCH_SIZE } from '@/theme';

import { useSearchArea } from './SearchAreaProvider';

/** Says where we are looking and how far. Tapping the distance shows the other choices. */
export function AreaSummary() {
  const { center, radiusKm, isLocating, locationProblem, setRadiusKm, moveToMe, dismissProblem } = useSearchArea();
  const [isChoosing, setIsChoosing] = useState(false);

  if (!center) return null;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.place}>
          <Text variant="label">Near {center.name}</Text>
          {center.detail ? (
            <Text variant="caption" color="textMuted">
              {center.detail}
            </Text>
          ) : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Within ${radiusKm} km. Change distance`}
          accessibilityState={{ expanded: isChoosing }}
          onPress={() => setIsChoosing(!isChoosing)}
          style={({ pressed }) => [styles.distance, pressed && styles.pressed]}>
          <Text variant="label" color="primary">
            Within {radiusKm} km
          </Text>
          <Icon name={isChoosing ? 'chevron-up' : 'chevron-down'} size={16} color="primary" />
        </Pressable>
      </View>

      {isChoosing && (
        <View style={styles.choices}>
          <ChipRow role="radiogroup" label="Distance">
            {RADIUS_OPTIONS_KM.map((option) => (
              <Chip
                key={option}
                role="radio"
                label={`${option} km`}
                isSelected={option === radiusKm}
                onPress={() => {
                  setRadiusKm(option);
                  setIsChoosing(false);
                }}
              />
            ))}
          </ChipRow>
        </View>
      )}

      {!locationProblem && (
        <TextLink
          label={isLocating ? 'Finding you…' : center.isMe ? 'Update my location' : 'Use my location'}
          isDisabled={isLocating}
          onPress={() => void moveToMe()}
        />
      )}
      {locationProblem && (
        <Notice
          tone="warning"
          message={locationProblem === 'denied' ? 'Location is off for this app.' : "We couldn't find your location."}
          action={
            locationProblem === 'denied'
              ? { label: 'Open settings', onPress: openAppSettings }
              : { label: 'Try again', onPress: () => void moveToMe() }
          }
          onDismiss={dismissProblem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  place: { flexGrow: 1, flexShrink: 1, flexBasis: 150, gap: 2 },
  distance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: TOUCH_SIZE,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  pressed: { backgroundColor: theme.colors.surfaceMuted },
  // The chips scroll to the screen's edge, so cancel the page margin.
  choices: { marginHorizontal: -spacing.lg },
});
