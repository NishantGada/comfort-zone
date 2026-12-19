import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { Loading } from '@/components/Loading';
import { EmptyState, Notice } from '@/components/Message';
import { draftFrom } from '@/features/toilets/form/toiletDraft';
import { ToiletForm } from '@/features/toilets/form/ToiletForm';
import { useToilet } from '@/features/toilets/queries';
import type { Toilet } from '@/features/toilets/types';
import { messageOf } from '@/lib/apiClient';
import { useGoBack } from '@/lib/useGoBack';

export default function EditToiletScreen() {
  const goBack = useGoBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: toilet, error, refetch } = useToilet(id);

  const canEdit = toilet !== undefined && toilet.mine && toilet.status !== 'APPROVED';

  // Once the form is open it stays open, even if the server ends the session, so answers aren't lost.
  const [started, setStarted] = useState<Toilet | null>(null);
  useEffect(() => {
    if (canEdit) setStarted((current) => current ?? toilet);
  }, [canEdit, toilet]);

  if (started) {
    return (
      <ToiletForm
        toiletId={id}
        initialDraft={draftFrom(started)}
        intro={started.rejectionReason ? <Notice tone="danger" message={`To fix: ${started.rejectionReason}`} /> : null}
        onSaved={goBack}
      />
    );
  }
  if (toilet && !canEdit) {
    return (
      <EmptyState
        icon="lock-closed-outline"
        title="This one can't be edited"
        message="You can only edit toilets you added, until they are listed."
        action={{ label: 'Go back', onPress: goBack }}
      />
    );
  }
  if (error) {
    return (
      <EmptyState
        icon="cloud-offline-outline"
        title="Couldn't open this toilet"
        message={messageOf(error)}
        action={{ label: 'Try again', onPress: () => void refetch() }}
      />
    );
  }
  return <Loading />;
}
