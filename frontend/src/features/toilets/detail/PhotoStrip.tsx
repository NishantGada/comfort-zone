import { Image } from 'expo-image';
import { ScrollView, StyleSheet } from 'react-native';

import { photoUrl } from '@/features/photos/photoUrl';
import { radius, spacing, theme } from '@/theme';

export function PhotoStrip({ photos }: { photos: { id: string; url: string }[] }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.content}>
      {photos.map((photo, index) => (
        <Image
          key={photo.id}
          source={photoUrl(photo.url)}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel={`Photo ${index + 1} of ${photos.length}`}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Cancels the screen's margin so photos can scroll to the edge.
  strip: { marginHorizontal: -spacing.lg, flexGrow: 0 },
  content: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  photo: { width: 260, height: 195, borderRadius: radius.md, backgroundColor: theme.colors.surfaceMuted },
});
