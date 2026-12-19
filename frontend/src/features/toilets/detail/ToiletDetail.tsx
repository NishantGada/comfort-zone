import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { Text } from '@/components/Text';
import { spacing } from '@/theme';

import { ratingLabel } from '../labels';
import { StatusBadge } from '../StatusBadge';
import type { Toilet } from '../types';
import { openDirections } from './openDirections';
import { PhotoStrip } from './PhotoStrip';
import { RatingList } from './RatingList';
import { ToiletFacts } from './ToiletFacts';

type Props = {
  toilet: Toilet;
  /** Extra content about the listing's status, shown under the title. */
  statusContent?: ReactNode;
  /** Lets the viewer add their own rating. */
  ratingContent?: ReactNode;
  footer?: ReactNode;
  footerHasField?: boolean;
};

export function ToiletDetail({ toilet, statusContent, ratingContent, footer, footerHasField }: Props) {
  const { details } = toilet;
  const isListed = toilet.status === 'APPROVED';

  return (
    <Screen footer={footer} footerHasField={footerHasField}>
      <PhotoStrip photos={toilet.photos} />
      <View style={styles.heading}>
        {!isListed && <StatusBadge status={toilet.status} />}
        <Text variant="title">{details.name}</Text>
        {details.address && <Text color="textMuted">{details.address}</Text>}
        <View style={styles.row}>
          <Icon name="star" size={16} color="star" />
          <Text variant="label">{ratingLabel(toilet.ratingAverage, toilet.ratingCount)}</Text>
        </View>
        {statusContent}
      </View>
      <Button
        variant={isListed ? 'primary' : 'secondary'}
        icon="navigate-outline"
        label="Get directions"
        onPress={() => openDirections(details)}
      />
      <ToiletFacts details={details} features={toilet.features} />
      {isListed && (
        <Section title="Ratings">
          {ratingContent}
          <RatingList toiletId={toilet.id} />
        </Section>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
