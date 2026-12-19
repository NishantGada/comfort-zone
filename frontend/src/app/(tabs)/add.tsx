import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';

import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { EmptyState } from '@/components/Message';
import { Screen } from '@/components/Screen';
import { useSession } from '@/features/account/SessionProvider';
import { SignInPrompt } from '@/features/account/SignInPrompt';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import { emptyDraft } from '@/features/toilets/form/toiletDraft';
import { ToiletForm } from '@/features/toilets/form/ToiletForm';

const TITLE = 'Add a toilet';

export default function AddScreen() {
  const router = useRouter();
  const { account } = useSession();
  const { center, isReady } = useSearchArea();
  const [isSent, setIsSent] = useState(false);

  // Coming back to this tab later starts a new listing.
  useFocusEffect(useCallback(() => () => setIsSent(false), []));

  if (!account) {
    return (
      <Screen title={TITLE}>
        <SignInPrompt
          title="Know a good one?"
          message="Sign in to add it. We check every toilet before it appears in the app."
        />
      </Screen>
    );
  }
  if (isSent) {
    return (
      <Screen title={TITLE}>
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
  return <ToiletForm title={TITLE} initialDraft={emptyDraft(center)} onSaved={() => setIsSent(true)} />;
}
