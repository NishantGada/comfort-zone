import { Loading } from '@/components/Loading';
import { EmptyState } from '@/components/Message';
import { openAppSettings } from '@/lib/openAppSettings';

import { useSearchArea } from './SearchAreaProvider';

/** Shown instead of results while we don't know where to look. */
export function NoAreaYet() {
  const { locationProblem, moveToMe } = useSearchArea();

  if (locationProblem === 'denied') {
    return (
      <EmptyState
        icon="location-outline"
        title="Where should we look?"
        message="Search for a place above, or turn on location to see what's around you."
        action={{ label: 'Open settings', onPress: openAppSettings }}
      />
    );
  }
  if (locationProblem === 'unavailable') {
    return (
      <EmptyState
        icon="location-outline"
        title="We couldn't find you"
        message="Search for a place above, or try again."
        action={{ label: 'Try again', onPress: () => void moveToMe() }}
      />
    );
  }
  return <Loading message="Finding where you are…" />;
}
