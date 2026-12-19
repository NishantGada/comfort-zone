import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';

import { radius, theme } from '@/theme';

import { Icon } from './Icon';

type Props = {
  /** Null when there is no photo. */
  uri: string | null;
  width: DimensionValue;
  height: number;
  /** A photo that failed is tried again when this changes. */
  retryKey?: string | number;
  /** Leave out when the photo is decoration. */
  label?: string;
};

/** A photo that shows an icon when it is missing or can't be loaded. */
export function Photo({ uri, width, height, retryKey = '', label }: Props) {
  const attempt = `${retryKey} ${uri}`;
  const [failedAttempt, setFailedAttempt] = useState<string | null>(null);
  const isMissing = uri === null || attempt === failedAttempt;

  return (
    <View style={[styles.frame, { width, height }]}>
      {isMissing ? (
        <Icon name="image-outline" size={24} color="textMuted" />
      ) : (
        <Image
          source={uri}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          accessible={label !== undefined}
          accessibilityLabel={label}
          onError={() => setFailedAttempt(attempt)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceMuted,
  },
});
