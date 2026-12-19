import { Chip } from '@/components/Chip';
import { ChipRow } from '@/components/ChipRow';
import { RADIUS_OPTIONS_KM } from '@/lib/config';

import { useSearchArea } from './SearchAreaProvider';

export function RadiusPicker({ onPicked }: { onPicked?: () => void }) {
  const { radiusKm, setRadiusKm } = useSearchArea();
  return (
    <ChipRow role="radiogroup" label="Search radius">
      {RADIUS_OPTIONS_KM.map((option) => (
        <Chip
          key={option}
          role="radio"
          label={`${option} km`}
          isSelected={option === radiusKm}
          onPress={() => {
            setRadiusKm(option);
            onPicked?.();
          }}
        />
      ))}
    </ChipRow>
  );
}
