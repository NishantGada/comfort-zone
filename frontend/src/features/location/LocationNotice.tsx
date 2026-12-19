import { Linking } from 'react-native';

import { Notice } from '@/components/Message';

import { useSearchArea } from './SearchAreaProvider';

/** Explains why results are not around the user, and how to fix it. */
export function LocationNotice() {
  const { locationStatus, isAroundMe, moveToMe } = useSearchArea();

  if (isAroundMe) return null;
  if (locationStatus === 'denied') {
    return (
      <Notice
        tone="warning"
        message="Location is off, so we can't look around you. You can still move the map to any area."
        action={{ label: 'Open settings', onPress: () => void Linking.openSettings() }}
      />
    );
  }
  if (locationStatus === 'unavailable') {
    return (
      <Notice
        tone="warning"
        message="We couldn't find your location. You can still move the map to any area."
        action={{ label: 'Try again', onPress: () => void moveToMe() }}
      />
    );
  }
  return null;
}
