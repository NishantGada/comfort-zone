import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Notice } from '@/components/Message';
import { Photo } from '@/components/Photo';
import { Text } from '@/components/Text';
import { MAX_PHOTOS } from '@/lib/config';
import { openAppSettings } from '@/lib/openAppSettings';
import { radius, spacing, theme, TOUCH_SIZE } from '@/theme';

import { pickFromLibrary, takePhoto } from './pickPhotos';
import type { DraftPhoto } from './types';

type Props = {
  photos: DraftPhoto[];
  error?: string;
  /** True while chosen photos are being made smaller. */
  isPreparing: boolean;
  onPreparingChange: (isPreparing: boolean) => void;
  onAdd: (photos: DraftPhoto[]) => void;
  onRemove: (photo: DraftPhoto) => void;
};

export function PhotoPicker({ photos, error, isPreparing, onPreparingChange, onAdd, onRemove }: Props) {
  const [problem, setProblem] = useState<'camera-denied' | 'unreadable' | null>(null);
  const remaining = MAX_PHOTOS - photos.length;

  const add = async (pick: () => Promise<DraftPhoto[] | null>) => {
    onPreparingChange(true);
    setProblem(null);
    try {
      const picked = await pick();
      if (picked) onAdd(picked);
      else setProblem('camera-denied');
    } catch {
      setProblem('unreadable');
    } finally {
      onPreparingChange(false);
    }
  };

  return (
    <View style={styles.container}>
      {photos.length > 0 && (
        <View style={styles.photos}>
          {photos.map((photo, index) => (
            <View key={photo.uri}>
              <Photo uri={photo.uri} width={100} height={100} label={`Photo ${index + 1}`} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove photo ${index + 1}`}
                onPress={() => onRemove(photo)}
                style={styles.removeArea}>
                <View style={styles.remove}>
                  <Icon name="close" size={16} />
                </View>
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
              isDisabled={isPreparing}
              onPress={() => void add(takePhoto)}
            />
          </View>
          <View style={styles.action}>
            <Button
              variant="secondary"
              icon="images-outline"
              label="Choose"
              isDisabled={isPreparing}
              onPress={() => void add(() => pickFromLibrary(remaining))}
            />
          </View>
        </View>
      )}
      {problem === 'camera-denied' && (
        <Notice
          tone="warning"
          message="This app isn't allowed to use the camera."
          action={{ label: 'Open settings', onPress: openAppSettings }}
        />
      )}
      {problem === 'unreadable' && (
        <Notice tone="warning" message="We couldn't open that photo. Please try another one." />
      )}
      {error && (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      )}
      <Text variant="caption" color="textMuted">
        {photos.length} of {MAX_PHOTOS} photos. Please make sure nobody is in them.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  // The button looks small but is easy to hit.
  removeArea: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'flex-end',
    padding: spacing.xs,
  },
  remove: { padding: spacing.xs, borderRadius: radius.full, backgroundColor: theme.colors.surface },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: { flexGrow: 1, flexBasis: 140 },
});
