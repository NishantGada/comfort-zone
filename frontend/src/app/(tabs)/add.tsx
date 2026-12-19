import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { Loading } from '@/components/Loading';
import { EmptyState } from '@/components/Message';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useSession } from '@/features/account/SessionProvider';
import { SignInPrompt } from '@/features/account/SignInPrompt';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import { emptyDraft } from '@/features/toilets/form/toiletDraft';
import { ToiletForm } from '@/features/toilets/form/ToiletForm';

const HEADER = <ScreenHeader icon="add" title="Add a toilet" />;

export default function AddScreen() {
  const router = useRouter();
  const { account, wasSignedOut } = useSession();
  const { center, deviceCoordinates, isLocating } = useSearchArea();
  const [isSent, setIsSent] = useState(false);

  // Once the form is open it stays open, so that answers are never lost.
  const [canStart, setCanStart] = useState(false);
  const hasStartingPoint = center !== null || !isLocating;
  useEffect(() => {
    if (hasStartingPoint) setCanStart(true);
  }, [hasStartingPoint]);

  // Coming back to this tab later starts a new listing.
  useFocusEffect(useCallback(() => () => setIsSent(false), []));

  // If the server ended the session, the form itself asks to sign in again.
  if (!account && !wasSignedOut) {
    return (
      <Screen header={HEADER}>
        <SignInPrompt
          title="Know a good one?"
          message="Sign in to add it. We check each one before it's listed."
        />
      </Screen>
    );
  }
  if (isSent) {
    return (
      <Screen header={HEADER}>
        <EmptyState
          icon="checkmark-circle-outline"
          title="Thank you"
          message="We'll check the details, and then everyone nearby can find it. You can follow its progress in your account."
          action={{ label: 'See my toilets', onPress: () => router.navigate('/account') }}
        />
      </Screen>
    );
  }
  if (!canStart) {
    return (
      <Screen header={HEADER}>
        <Loading message="Finding where you are…" />
      </Screen>
    );
  }
  // People usually add a toilet they are at, even if they were just looking somewhere else.
  const start = deviceCoordinates ?? center?.coordinates ?? null;
  return <ToiletForm header={HEADER} initialDraft={emptyDraft(start)} onSaved={() => setIsSent(true)} />;
}
