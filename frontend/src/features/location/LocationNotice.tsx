import { Linking } from 'react-native';

import { Notice } from '@/components/Message';

import { useSearchArea } from './SearchAreaProvider';

/** Explains why we can't look around the user, and what they can do instead. */
export function LocationNotice() {
  const { locationProblem, moveToMe } = useSearchArea();

  if (locationProblem === 'denied') {
    return (
      <Notice
        tone="warning"
        message="Location is off, so we can't look around you. You can still enter a place."
        action={{ label: 'Open settings', onPress: () => void Linking.openSettings() }}
      />
    );
  }
  if (locationProblem === 'unavailable') {
    return (
      <Notice
        tone="warning"
        message="We couldn't find your location. You can still enter a place."
        action={{ label: 'Try again', onPress: () => void moveToMe() }}
      />
    );
  }
  return null;
}
