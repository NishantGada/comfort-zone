import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Notice } from '@/components/Message';
import { StarInput } from '@/components/Stars';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { messageOf } from '@/lib/apiClient';
import { spacing } from '@/theme';

import { useRateToilet } from '../queries';
import type { MyRating } from '../types';

type Props = { toiletId: string; myRating: MyRating | null };

export function RatingForm({ toiletId, myRating }: Props) {
  // Null means untouched, so the saved rating is shown.
  const [newStars, setNewStars] = useState<number | null>(null);
  const [newComment, setNewComment] = useState<string | null>(null);
  const { mutate: rate, reset, isPending, isSuccess, error } = useRateToilet(toiletId);

  const stars = newStars ?? myRating?.stars ?? null;
  const comment = newComment ?? myRating?.comment ?? '';
  const isChanged = newStars !== null || newComment !== null;

  const changeStars = (value: number) => {
    setNewStars(value);
    reset();
  };
  const changeComment = (value: string) => {
    setNewComment(value);
    reset();
  };

  return (
    <View style={styles.form}>
      <View>
        <Text variant="label">{myRating ? 'Your rating' : 'Been here? Rate it'}</Text>
        <StarInput value={stars} onChange={changeStars} />
      </View>
      {stars !== null && (
        <>
          <TextField
            label="Comment (optional)"
            maxLength={500}
            multiline
            value={comment}
            onChangeText={changeComment}
          />
          <Button
            variant="secondary"
            label="Save rating"
            isLoading={isPending}
            isDisabled={!isChanged || isSuccess}
            onPress={() => rate({ stars, comment })}
          />
        </>
      )}
      {isSuccess && <Notice tone="success" message="Thanks, your rating is saved." />}
      {error && <Notice tone="danger" message={messageOf(error)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
