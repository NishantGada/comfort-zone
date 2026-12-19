import { useLocalSearchParams, useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { EmptyState, Notice } from '@/components/Message';
import { Text } from '@/components/Text';
import { useSession } from '@/features/account/SessionProvider';
import { RatingForm } from '@/features/toilets/detail/RatingForm';
import { ToiletDetail } from '@/features/toilets/detail/ToiletDetail';
import { useToilet } from '@/features/toilets/queries';
import type { Toilet } from '@/features/toilets/types';
import { DecisionPanel } from '@/features/verification/DecisionPanel';
import { messageOf } from '@/lib/apiClient';

/** Decides what this viewer can do with the toilet; ToiletDetail takes care of showing it. */
export default function ToiletScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: toilet, error, refetch } = useToilet(id);

  if (toilet) return <LoadedToilet toilet={toilet} />;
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

function LoadedToilet({ toilet }: { toilet: Toilet }) {
  const router = useRouter();
  const { account, isCompany } = useSession();
  const isPending = toilet.status === 'PENDING';

  const edit = () => router.push(`/toilet/${toilet.id}/edit`);

  return (
    <ToiletDetail
      toilet={toilet}
      statusContent={
        <>
          {toilet.submittedByName && <Text color="textMuted">Added by {toilet.submittedByName}</Text>}
          {toilet.rejectionReason && <Notice tone="danger" message={toilet.rejectionReason} />}
          {toilet.mine && isPending && (
            <Notice tone="warning" message="We're checking this one. Only you can see it for now." />
          )}
        </>
      }
      ratingContent={
        account ? (
          <RatingForm toiletId={toilet.id} myStars={toilet.myStars} />
        ) : (
          <Button variant="secondary" label="Sign in to rate it" onPress={() => router.push('/sign-in')} />
        )
      }
      footer={
        isCompany && isPending ? (
          <DecisionPanel toilet={toilet} onDecided={() => router.back()} />
        ) : toilet.mine && toilet.status !== 'APPROVED' ? (
          <Button variant="secondary" label="Edit and send again" onPress={edit} />
        ) : undefined
      }
    />
  );
}
