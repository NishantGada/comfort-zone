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

type Props = { toiletId: string; myStars: number | null };

export function RatingForm({ toiletId, myStars }: Props) {
  const [stars, setStars] = useState(myStars);
  const [comment, setComment] = useState('');
  const { mutate: rate, isPending, isSuccess, error } = useRateToilet(toiletId);

  return (
    <View style={styles.form}>
      <View>
        <Text variant="label">{myStars ? 'Change your rating' : 'Been here? Rate it'}</Text>
        <StarInput value={stars} onChange={setStars} />
      </View>
      {stars !== null && (
        <>
          <TextField
            label="Comment (optional)"
            maxLength={500}
            multiline
            value={comment}
            onChangeText={setComment}
          />
          <Button
            variant="secondary"
            label="Save rating"
            isLoading={isPending}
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
