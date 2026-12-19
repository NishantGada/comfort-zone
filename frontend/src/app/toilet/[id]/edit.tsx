import { useLocalSearchParams, useRouter } from 'expo-router';

import { Loading } from '@/components/Loading';
import { EmptyState } from '@/components/Message';
import { draftFrom } from '@/features/toilets/form/toiletDraft';
import { ToiletForm } from '@/features/toilets/form/ToiletForm';
import { useToilet } from '@/features/toilets/queries';
import { messageOf } from '@/lib/apiClient';

export default function EditToiletScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: toilet, error } = useToilet(id);

  if (toilet) {
    return <ToiletForm toiletId={id} initialDraft={draftFrom(toilet)} onSaved={() => router.back()} />;
  }
  if (error) {
    return (
      <EmptyState icon="cloud-offline-outline" title="Couldn't open this toilet" message={messageOf(error)} />
    );
  }
  return <Loading />;
}
