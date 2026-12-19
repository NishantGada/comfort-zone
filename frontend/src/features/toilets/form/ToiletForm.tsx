import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { Notice } from '@/components/Message';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { StarInput } from '@/components/Stars';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { PhotoPicker } from '@/features/photos/PhotoPicker';
import { spacing } from '@/theme';

import { GUARDED_CHOICES, HYGIENE_CHOICES } from '../labels';
import { LocationSection } from './LocationSection';
import { OptionalDetailsSection } from './OptionalDetailsSection';
import type { ToiletDraft } from './toiletDraft';
import { useToiletForm } from './useToiletForm';

type Props = {
  initialDraft: ToiletDraft;
  toiletId?: string;
  header?: ReactNode;
  onSaved: () => void;
};

/** Used both to add a toilet and to edit one that needs changes. */
export function ToiletForm({ initialDraft, toiletId, header, onSaved }: Props) {
  const { draft, errors, message, isSaving, change, submit } = useToiletForm({ initialDraft, toiletId, onSaved });

  return (
    <Screen
      header={header}
      footer={
        <View style={styles.footer}>
          {message && <Notice tone="danger" message={message} />}
          <Button label="Send for checking" isLoading={isSaving} onPress={() => void submit()} />
        </View>
      }>
      <LocationSection
        coordinates={draft.coordinates}
        address={draft.address}
        error={errors.latitude ?? errors.longitude ?? errors.address}
        onMove={(coordinates) => change({ coordinates })}
        onAddressChange={(address) => change({ address })}
      />

      <Section title="What does it look like?">
        <PhotoPicker photos={draft.photos} error={errors.photoIds} onChange={(photos) => change({ photos })} />
      </Section>

      <Section title="What is it like?">
        <TextField
          label="Name"
          placeholder="For example, City Park north gate"
          maxLength={80}
          value={draft.name}
          error={errors.name}
          onChangeText={(name) => change({ name })}
        />
        <View>
          <Text variant="label">Your rating</Text>
          <StarInput value={draft.stars} onChange={(stars) => change({ stars })} />
          {errors.stars && (
            <Text variant="caption" color="danger">
              {errors.stars}
            </Text>
          )}
        </View>
        <ChoiceGroup
          label="How is the hygiene?"
          choices={HYGIENE_CHOICES}
          value={draft.hygiene}
          error={errors.hygiene}
          onChange={(hygiene) => change({ hygiene })}
        />
        <ChoiceGroup
          label="Is someone looking after it?"
          hint="Guarded means there is an attendant or security."
          choices={GUARDED_CHOICES}
          value={draft.guarded}
          error={errors.guarded}
          onChange={(guarded) => change({ guarded })}
        />
      </Section>

      <OptionalDetailsSection draft={draft} errors={errors} onChange={change} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.md },
});
