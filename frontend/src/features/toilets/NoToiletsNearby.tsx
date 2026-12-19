import { useRouter } from 'expo-router';

import { EmptyState } from '@/components/Message';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import { RADIUS_OPTIONS_KM } from '@/lib/config';

type Props = {
  /** True when a filter or a word may be the reason that nothing was found. */
  isFiltered?: boolean;
};

/** Says that there are no toilets here, and offers the most useful next step. */
export function NoToiletsNearby({ isFiltered = false }: Props) {
  const router = useRouter();
  const { radiusKm, setRadiusKm } = useSearchArea();
  const nextRadius = RADIUS_OPTIONS_KM.find((option) => option > radiusKm);

  return (
    <EmptyState
      icon="search-outline"
      title={isFiltered ? 'Nothing matches' : `No toilets within ${radiusKm} km`}
      message={isFiltered ? 'Try another word or fewer filters.' : 'Know one? Add it, so others can find it.'}
      action={
        nextRadius
          ? { label: `Look within ${nextRadius} km`, onPress: () => setRadiusKm(nextRadius) }
          : { label: 'Add a toilet', onPress: () => router.navigate('/add') }
      }
    />
  );
}
