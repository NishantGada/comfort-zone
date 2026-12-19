import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Text } from '@/components/Text';
import { formatDistance } from '@/features/location/distance';
import { photoUrl } from '@/features/photos/photoUrl';
import { radius, spacing, theme } from '@/theme';

import { guardedLabel, HYGIENE_LABELS, paidLabel, ratingLabel, STATUS_LABELS } from './labels';
import { StatusBadge } from './StatusBadge';
import type { ToiletSummary } from './types';

type Props = {
  toilet: ToiletSummary;
  /** Shows where the listing is in the verification process. */
  showsStatus?: boolean;
  isSelected?: boolean;
  /** Changes whenever the list is refreshed. */
  refreshKey?: number;
};

export function ToiletCard({ toilet, showsStatus = false, isSelected = false, refreshKey }: Props) {
  const router = useRouter();
  const facts = [
    HYGIENE_LABELS[toilet.hygiene],
    guardedLabel(toilet.guarded),
    toilet.paid !== null && paidLabel(toilet.paid),
  ].filter(Boolean);
  const distance = toilet.distanceKm !== null && formatDistance(toilet.distanceKm);

  const spokenLabel = [
    toilet.name,
    `rated ${toilet.ratingAverage.toFixed(1)} out of 5`,
    distance,
    ...facts,
    showsStatus && STATUS_LABELS[toilet.status],
    showsStatus && toilet.rejectionReason,
  ];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spokenLabel.filter(Boolean).join(', ')}
      onPress={() => router.push(`/toilet/${toilet.id}`)}
      style={({ pressed }) => [styles.card, isSelected && styles.selected, pressed && styles.pressed]}>
      <Photo
        uri={toilet.coverPhotoUrl && photoUrl(toilet.coverPhotoUrl)}
        width={76}
        height={76}
        retryKey={refreshKey}
      />
      <View style={styles.content}>
        <Text variant="label">{toilet.name}</Text>
        <View style={styles.row}>
          <Icon name="star" size={13} color="star" />
          <Text variant="caption">{ratingLabel(toilet.ratingAverage, toilet.ratingCount)}</Text>
          {distance && (
            <Text variant="caption" style={styles.distance}>
              {distance}
            </Text>
          )}
        </View>
        <Text variant="caption" color="textMuted">
          {facts.join(', ')}
        </Text>
        {showsStatus && <StatusBadge status={toilet.status} />}
        {showsStatus && toilet.rejectionReason && (
          <Text variant="caption" color="danger">
            {toilet.rejectionReason}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  // Matches the colour of the selected pin on the map.
  selected: { borderColor: theme.colors.star },
  pressed: { backgroundColor: theme.colors.surfaceMuted },
  content: { flex: 1, gap: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  distance: { marginLeft: spacing.sm, fontWeight: '600' },
});
