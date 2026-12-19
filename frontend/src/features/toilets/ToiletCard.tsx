import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { formatDistance } from '@/features/location/distance';
import { photoUrl } from '@/features/photos/photoUrl';
import { radius, spacing, theme } from '@/theme';

import { guardedLabel, HYGIENE_LABELS, paidLabel, ratingLabel } from './labels';
import { StatusBadge } from './StatusBadge';
import type { ToiletSummary } from './types';

type Props = {
  toilet: ToiletSummary;
  /** Shows where the listing is in the verification process. */
  showsStatus?: boolean;
};

export function ToiletCard({ toilet, showsStatus = false }: Props) {
  const router = useRouter();
  const facts = [
    HYGIENE_LABELS[toilet.hygiene],
    guardedLabel(toilet.guarded),
    toilet.paid !== null && paidLabel(toilet.paid),
  ].filter(Boolean);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/toilet/${toilet.id}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Image
        source={toilet.coverPhotoUrl && photoUrl(toilet.coverPhotoUrl)}
        style={styles.photo}
        contentFit="cover"
        accessible={false}
      />
      <View style={styles.content}>
        <Text variant="label" numberOfLines={2}>
          {toilet.name}
        </Text>
        <View style={styles.row}>
          <Icon name="star" size={13} color="star" />
          <Text variant="caption">{ratingLabel(toilet.ratingAverage, toilet.ratingCount)}</Text>
          {toilet.distanceKm !== null && (
            <Text variant="caption" style={styles.distance}>
              {formatDistance(toilet.distanceKm)}
            </Text>
          )}
        </View>
        <Text variant="caption" color="textMuted" numberOfLines={1}>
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
  pressed: { backgroundColor: theme.colors.surfaceMuted },
  photo: { width: 76, height: 76, borderRadius: radius.sm, backgroundColor: theme.colors.surfaceMuted },
  content: { flex: 1, gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  distance: { marginLeft: spacing.sm, fontWeight: '600' },
});
