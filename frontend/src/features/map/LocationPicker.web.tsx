import { View } from 'react-native';

import { TextField } from '@/components/TextField';
import { spacing } from '@/theme';

import type { LocationPickerProps } from './types';

/** The map library only supports phones, so browsers get two number fields instead. */
export function LocationPicker({ coordinates, onChange }: LocationPickerProps) {
  const change = (part: Partial<typeof coordinates>) => onChange({ ...coordinates, ...part });
  return (
    <View style={{ gap: spacing.md }}>
      <TextField
        label="Latitude"
        defaultValue={String(coordinates.latitude)}
        onChangeText={(text) => change({ latitude: Number(text) })}
      />
      <TextField
        label="Longitude"
        defaultValue={String(coordinates.longitude)}
        onChangeText={(text) => change({ longitude: Number(text) })}
      />
    </View>
  );
}
