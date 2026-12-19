import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { Section } from '@/components/Section';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { spacing } from '@/theme';

import { FEATURE_CHOICES, PAID_CHOICES, SIZE_CHOICES, YES_NO_CHOICES } from '../labels';
import type { Feature } from '../types';
import type { ToiletDraft, ToiletErrors } from './toiletDraft';

type Props = {
  draft: ToiletDraft;
  errors: ToiletErrors;
  onChange: (changes: Partial<ToiletDraft>) => void;
};

export function OptionalDetailsSection({ draft, errors, onChange }: Props) {
  const toggleFeature = (feature: Feature) => {
    const isSelected = draft.features.includes(feature);
    onChange({
      features: isSelected ? draft.features.filter((other) => other !== feature) : [...draft.features, feature],
    });
  };

  return (
    <Section title="More details (optional)">
      <Text color="textMuted">Skip anything you're not sure about.</Text>
      <ChoiceGroup
        isOptional
        label="Is it free?"
        choices={PAID_CHOICES}
        value={draft.paid}
        onChange={(paid) => onChange({ paid })}
      />
      {draft.paid && (
        <TextField
          label="How much does it cost?"
          maxLength={60}
          value={draft.feeNote}
          error={errors.feeNote}
          onChangeText={(feeNote) => onChange({ feeNote })}
        />
      )}
      <ChoiceGroup
        isOptional
        label="Is it clean enough for women to use safely?"
        choices={YES_NO_CHOICES}
        value={draft.womenSafeHygiene}
        onChange={(womenSafeHygiene) => onChange({ womenSafeHygiene })}
      />
      <ChoiceGroup
        isOptional
        label="Does the area feel safe for women?"
        hint="Think about lighting, how busy it is, and late hours."
        choices={YES_NO_CHOICES}
        value={draft.womenSafeLocality}
        onChange={(womenSafeLocality) => onChange({ womenSafeLocality })}
      />
      <ChoiceGroup
        isOptional
        label="How big is it overall?"
        choices={SIZE_CHOICES}
        value={draft.size}
        onChange={(size) => onChange({ size })}
      />
      <View style={styles.features}>
        <Text variant="label">What does it have?</Text>
        <View style={styles.chips}>
          {FEATURE_CHOICES.map(({ value, label }) => (
            <Chip
              key={value}
              label={label}
              isSelected={draft.features.includes(value)}
              onPress={() => toggleFeature(value)}
            />
          ))}
        </View>
      </View>
      <TextField
        label="Opening hours"
        placeholder="For example, 6 am to 10 pm"
        maxLength={100}
        value={draft.openingHours}
        error={errors.openingHours}
        onChangeText={(openingHours) => onChange({ openingHours })}
      />
      <TextField
        multiline
        label="Description"
        placeholder="Anything else that would help someone"
        maxLength={1000}
        value={draft.description}
        error={errors.description}
        onChangeText={(description) => onChange({ description })}
      />
    </Section>
  );
}

const styles = StyleSheet.create({
  features: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
