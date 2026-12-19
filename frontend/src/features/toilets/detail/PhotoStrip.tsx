import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';

import { Photo } from '@/components/Photo';
import { photoUrl } from '@/features/photos/photoUrl';
import { spacing } from '@/theme';

const MAX_WIDTH = 480;
/** With several photos, the next one peeks in from the side. */
const SHARE_OF_WIDTH = 0.82;

export function PhotoStrip({ photos }: { photos: { id: string; url: string }[] }) {
  const { width: windowWidth } = useWindowDimensions();
  const fullWidth = Math.min(MAX_WIDTH, windowWidth - 2 * spacing.lg);
  const width = photos.length > 1 ? fullWidth * SHARE_OF_WIDTH : fullWidth;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      scrollEnabled={photos.length > 1}
      style={styles.strip}
      contentContainerStyle={styles.content}>
      {photos.map((photo, index) => (
        <Photo
          key={photo.id}
          uri={photoUrl(photo.url)}
          width={width}
          height={fullWidth * 0.6}
          label={`Photo ${index + 1} of ${photos.length}`}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Cancels the screen's margin so photos can scroll to the edge.
  strip: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  content: { gap: spacing.sm, paddingHorizontal: spacing.lg },
});
