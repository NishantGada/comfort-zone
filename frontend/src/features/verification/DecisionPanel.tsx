import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Notice } from '@/components/Message';
import { TextField } from '@/components/TextField';
import type { Toilet } from '@/features/toilets/types';
import { messageOf } from '@/lib/apiClient';
import { spacing } from '@/theme';

import { useDecide } from './queries';

type Props = { toilet: Toilet; onDecided: () => void };

/** Lets a company account approve a listing, or send it back with a reason. */
export function DecisionPanel({ toilet, onDecided }: Props) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const { mutate: decide, isPending, error } = useDecide(toilet);

  return (
    <View style={styles.panel}>
      {error && <Notice tone="danger" message={messageOf(error)} />}
      {isRejecting ? (
        <>
          <TextField
            label="What needs to change?"
            placeholder="The contributor will see this"
            maxLength={500}
            multiline
            autoFocus
            value={reason}
            onChangeText={setReason}
          />
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button variant="plain" label="Cancel" onPress={() => setIsRejecting(false)} />
            </View>
            <View style={styles.action}>
              <Button
                variant="danger"
                label="Send back"
                isLoading={isPending}
                isDisabled={!reason.trim()}
                onPress={() => decide({ isApproved: false, reason }, { onSuccess: onDecided })}
              />
            </View>
          </View>
        </>
      ) : (
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button variant="danger" label="Reject" isDisabled={isPending} onPress={() => setIsRejecting(true)} />
          </View>
          <View style={styles.action}>
            <Button
              label="Approve"
              isLoading={isPending}
              onPress={() => decide({ isApproved: true }, { onSuccess: onDecided })}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
