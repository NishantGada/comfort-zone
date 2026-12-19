import { StyleSheet, View } from 'react-native';

import { Loading } from '@/components/Loading';
import { Notice } from '@/components/Message';
import { StarDisplay } from '@/components/Stars';
import { Text } from '@/components/Text';
import { messageOf } from '@/lib/apiClient';
import { spacing, theme } from '@/theme';

import { useRatings } from '../queries';

export function RatingList({ toiletId }: { toiletId: string }) {
  const { data: ratings, isPending, error, refetch } = useRatings(toiletId);

  if (isPending) return <Loading />;
  if (error) {
    const retry = { label: 'Try again', onPress: () => void refetch() };
    return <Notice tone="danger" message={messageOf(error)} action={retry} />;
  }

  return (
    <View>
      {ratings.map((rating, index) => (
        <View key={rating.id} style={[styles.rating, index > 0 && styles.divider]}>
          <View style={styles.header}>
            <Text variant="label" style={styles.author}>
              {rating.authorName}
            </Text>
            <StarDisplay value={rating.stars} />
            <Text variant="caption" color="textMuted" style={styles.date}>
              {new Date(rating.ratedAt).toLocaleDateString()}
            </Text>
          </View>
          {rating.comment && <Text>{rating.comment}</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  rating: { gap: spacing.xs, paddingVertical: spacing.md },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  author: { flexShrink: 1 },
  date: { marginLeft: 'auto' },
});
