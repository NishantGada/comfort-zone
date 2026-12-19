import { useSearchArea } from '@/features/location/SearchAreaProvider';

import type { Place } from './api';

export function useMoveToPlace() {
  const { moveTo } = useSearchArea();
  return ({ name, detail, latitude, longitude }: Place) =>
    moveTo({ coordinates: { latitude, longitude }, name, detail });
}
