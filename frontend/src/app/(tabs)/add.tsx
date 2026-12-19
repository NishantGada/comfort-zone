import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { EmptyState } from '@/components/Message';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useSession } from '@/features/account/SessionProvider';
import { SignInPrompt } from '@/features/account/SignInPrompt';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import { emptyDraft } from '@/features/toilets/form/toiletDraft';
import { ToiletForm } from '@/features/toilets/form/ToiletForm';

const HEADER = (
  <ScreenHeader icon="add" title="Add a toilet" subtitle="We check each one before it's listed" />
);

export default function AddScreen() {
  const router = useRouter();
  const { account } = useSession();
  const { center, deviceCoordinates, isReady } = useSearchArea();
  const [isSent, setIsSent] = useState(false);

  // Coming back to this tab later starts a new listing.
  useFocusEffect(useCallback(() => () => setIsSent(false), []));

  if (!account) {
    return (
      <Screen header={HEADER}>
        <SignInPrompt
          title="Know a good one?"
          message="Sign in to add it, so others can find it too."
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
        <Button variant="plain" label="Add another" onPress={() => setIsSent(false)} />
      </Screen>
    );
  }
  // The form starts at the phone's location, so wait until it is known.
  if (!isReady) {
    return <Loading />;
  }
  // People usually add a toilet they are at, even if they were just looking somewhere else.
  const start = deviceCoordinates ?? center.coordinates;
  return <ToiletForm header={HEADER} initialDraft={emptyDraft(start)} onSaved={() => setIsSent(true)} />;
}
