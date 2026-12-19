import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { MAX_PHOTOS } from '@/lib/config';
import { radius, spacing, theme } from '@/theme';

import { pickFromLibrary, takePhoto } from './pickPhotos';
import type { DraftPhoto } from './types';

type Props = {
  photos: DraftPhoto[];
  onChange: (photos: DraftPhoto[]) => void;
  error?: string;
};

export function PhotoPicker({ photos, onChange, error }: Props) {
  const [isBusy, setIsBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const remaining = MAX_PHOTOS - photos.length;

  const add = async (pick: () => Promise<DraftPhoto[] | null>) => {
    setIsBusy(true);
    setProblem(undefined);
    try {
      const picked = await pick();
      if (picked) {
        onChange([...photos, ...picked]);
      } else {
        setProblem("Comfort Zone isn't allowed to use the camera. You can change this in your phone's settings.");
      }
    } catch {
      setProblem("We couldn't open that photo. Please try another one.");
    } finally {
      setIsBusy(false);
    }
  };

  const message = problem ?? error;
  return (
    <View style={styles.container}>
      {photos.length > 0 && (
        <View style={styles.photos}>
          {photos.map((photo, index) => (
            <View key={photo.uri}>
              <Image
                source={photo.uri}
                style={styles.photo}
                contentFit="cover"
                accessibilityLabel={`Photo ${index + 1}`}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove photo ${index + 1}`}
                hitSlop={spacing.sm}
                onPress={() => onChange(photos.filter((other) => other !== photo))}
                style={styles.remove}>
                <Icon name="close" size={16} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
      {remaining > 0 && (
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              variant="secondary"
              icon="camera-outline"
              label="Take photo"
              isDisabled={isBusy}
              onPress={() => void add(takePhoto)}
            />
          </View>
          <View style={styles.action}>
            <Button
              variant="secondary"
              icon="images-outline"
              label="Choose"
              isDisabled={isBusy}
              onPress={() => void add(() => pickFromLibrary(remaining))}
            />
          </View>
        </View>
      )}
      <Text variant="caption" color={message ? 'danger' : 'textMuted'}>
        {message ?? `${photos.length} of ${MAX_PHOTOS} photos. Please make sure nobody is in them.`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  photo: { width: 96, height: 96, borderRadius: radius.sm, backgroundColor: theme.colors.surfaceMuted },
  remove: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: theme.colors.surface,
  },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
