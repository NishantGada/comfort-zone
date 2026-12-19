import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { Notice } from '@/components/Message';
import { SearchField } from '@/components/SearchField';
import { Text } from '@/components/Text';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import { messageOf } from '@/lib/apiClient';
import { spacing } from '@/theme';

import { PlaceSuggestions } from './PlaceSuggestions';
import { useMoveToPlace } from './useMoveToPlace';
import { usePlaceSuggestions } from './usePlaceSuggestions';

/** Lets someone look around any place, for example to help a friend who is somewhere else. */
export function PlaceField() {
  const { isAroundMe, moveToMe } = useSearchArea();
  const moveToPlace = useMoveToPlace();
  const [text, setText] = useState('');
  const { places, error, isLoading } = usePlaceSuggestions(text);

  const finish = () => {
    setText('');
    Keyboard.dismiss();
  };

  const chooseFirst = () => {
    const [first] = places ?? [];
    if (first) {
      moveToPlace(first);
      finish();
    }
  };

  return (
    <View style={styles.container}>
      <SearchField
        label="Look near another place"
        placeholder="Enter a place or address"
        maxLength={200}
        isBusy={isLoading}
        value={text}
        onChangeText={setText}
        onSubmitEditing={chooseFirst}
      />
      {places && places.length > 0 && <PlaceSuggestions places={places} onChosen={finish} />}
      {places?.length === 0 && <Notice tone="warning" message="No place matches that. Try adding the city." />}
      {error && <Notice tone="danger" message={messageOf(error)} />}
      {!isAroundMe && text === '' && (
        <Text variant="label" color="primary" accessibilityRole="button" onPress={() => void moveToMe()}>
          Use my current location
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
});
