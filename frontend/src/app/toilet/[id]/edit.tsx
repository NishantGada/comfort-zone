import { useLocalSearchParams } from 'expo-router';

import { Loading } from '@/components/Loading';
import { EmptyState, Notice } from '@/components/Message';
import { draftFrom } from '@/features/toilets/form/toiletDraft';
import { ToiletForm } from '@/features/toilets/form/ToiletForm';
import { useToilet } from '@/features/toilets/queries';
import { messageOf } from '@/lib/apiClient';
import { useGoBack } from '@/lib/useGoBack';

export default function EditToiletScreen() {
  const goBack = useGoBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: toilet, error, refetch } = useToilet(id);

  if (toilet && (!toilet.mine || toilet.status === 'APPROVED')) {
    return (
      <EmptyState
        icon="lock-closed-outline"
        title="This one can't be edited"
        message="You can only edit toilets you added, until they are listed."
        action={{ label: 'Go back', onPress: goBack }}
      />
    );
  }
  if (toilet) {
    return (
      <ToiletForm
        toiletId={id}
        initialDraft={draftFrom(toilet)}
        intro={toilet.rejectionReason ? <Notice tone="danger" message={`To fix: ${toilet.rejectionReason}`} /> : null}
        onSaved={goBack}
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
