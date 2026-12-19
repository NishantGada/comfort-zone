import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { ChipRow } from '@/components/ChipRow';
import { Notice } from '@/components/Message';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { Text } from '@/components/Text';
import { findPlace } from '@/features/location/deviceLocation';
import { RadiusPicker } from '@/features/location/RadiusPicker';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import { combineFilters, QUICK_FILTERS, type QuickFilterId } from '@/features/toilets/filters';
import { useToiletSearch } from '@/features/toilets/queries';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { spacing, theme } from '@/theme';

export default function SearchScreen() {
  const { center, centerName, isAroundMe, radiusKm, locationStatus, isReady, moveTo, moveToMe } = useSearchArea();
  const [text, setText] = useState('');
  const [selected, setSelected] = useState<QuickFilterId[]>([]);
  const [problem, setProblem] = useState<string>();
  const settledText = useDebouncedValue(text.trim());
  const query = useToiletSearch(
    { center, radiusKm, filters: { ...combineFilters(selected), text: settledText } },
    isReady,
  );

  const changeText = (newText: string) => {
    setText(newText);
    setProblem(undefined);
  };

  const toggle = (id: QuickFilterId) =>
    setSelected((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));

  const searchAroundPlace = async () => {
    const name = text.trim();
    const place = await findPlace(name).catch(() => null);
    if (!place) {
      setProblem(`We couldn't find a place called "${name}".`);
      return;
    }
    moveTo(place, name);
    changeText('');
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader icon="search" title="Search" subtitle="By name or street, or around a place">
        <SearchField
          label="Toilet name, street or place"
          placeholder="For example, Central Station"
          maxLength={100}
          value={text}
          onChangeText={changeText}
        />
        {text.trim() !== '' && (
          <Button
            icon="navigate-circle-outline"
            label={`Look around "${text.trim()}"`}
            onPress={() => void searchAroundPlace()}
          />
        )}
        {problem && <Notice tone="warning" message={problem} />}
      </ScreenHeader>
      <View style={styles.gap} />
      <ChipRow label="Filters">
        {QUICK_FILTERS.map(({ id, label }) => (
          <Chip key={id} label={label} isSelected={selected.includes(id)} onPress={() => toggle(id)} />
        ))}
      </ChipRow>
      <View style={styles.area}>
        <Text variant="label" numberOfLines={1} style={styles.areaName}>
          Within {radiusKm} km of {centerName}
        </Text>
        {!isAroundMe && locationStatus !== 'denied' && (
          <Text variant="label" color="primary" accessibilityRole="button" onPress={() => void moveToMe()}>
            Use my location
          </Text>
        )}
      </View>
      <RadiusPicker />
      <View style={styles.results}>
        <ToiletResults
          query={query}
          emptyTitle="Nothing matches"
          emptyMessage="Try a larger radius or fewer filters."
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  gap: { height: spacing.md },
  area: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  areaName: { flexShrink: 1 },
  results: { flex: 1 },
});
