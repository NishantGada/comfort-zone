import { EmptyState } from '@/components/Message';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import { RADIUS_OPTIONS_KM } from '@/lib/config';

type Props = { title: string; hint: string };

/** Says that there are no toilets here, and offers to look further away. */
export function NoToiletsNearby({ title, hint }: Props) {
  const { radiusKm, setRadiusKm } = useSearchArea();
  const nextRadius = RADIUS_OPTIONS_KM.find((option) => option > radiusKm);

  return (
    <EmptyState
      icon="search-outline"
      title={title}
      message={hint}
      action={nextRadius && { label: `Look within ${nextRadius} km`, onPress: () => setRadiusKm(nextRadius) }}
    />
  );
}
