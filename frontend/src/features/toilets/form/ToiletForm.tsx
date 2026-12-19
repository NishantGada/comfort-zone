import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';

import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { Notice } from '@/components/Message';
import { Screen } from '@/components/Screen';
import { HEADER_OVERLAP } from '@/components/ScreenHeader';
import { Section } from '@/components/Section';
import { StarInput } from '@/components/Stars';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { useSession } from '@/features/account/SessionProvider';
import { PhotoPicker } from '@/features/photos/PhotoPicker';
import { spacing } from '@/theme';

import { GUARDED_CHOICES, HYGIENE_CHOICES } from '../labels';
import { LocationSection } from './LocationSection';
import { OptionalDetailsSection } from './OptionalDetailsSection';
import type { ToiletDraft, ToiletErrors } from './toiletDraft';
import { useToiletForm } from './useToiletForm';

type Props = {
  initialDraft: ToiletDraft;
  toiletId?: string;
  header?: ReactNode;
  /** Shown above the questions. */
  intro?: ReactNode;
  onSaved: () => void;
};

type SectionName = 'location' | 'photos' | 'basics' | 'optional';

function sectionOf(errors: ToiletErrors): SectionName {
  if (errors.latitude || errors.longitude || errors.address) return 'location';
  if (errors.photoIds) return 'photos';
  if (errors.name || errors.stars || errors.hygiene || errors.guarded) return 'basics';
  return 'optional';
}

/** Used both to add a toilet and to edit one that needs changes. */
export function ToiletForm({ initialDraft, toiletId, header, intro, onSaved }: Props) {
  const router = useRouter();
  const { wasSignedOut } = useSession();
  const { draft, errors, message, isSaving, change, submit } = useToiletForm({ initialDraft, toiletId, onSaved });
  const [isPreparingPhotos, setIsPreparingPhotos] = useState(false);

  const scroll = useRef<ScrollViewInstance>(null);
  const positions = useRef<Partial<Record<SectionName, number>>>({});
  const remember = (name: SectionName) => (event: LayoutChangeEvent) => {
    positions.current[name] = event.nativeEvent.layout.y;
  };

  const scrollTo = (y: number) => {
    const covered = header ? HEADER_OVERLAP : 0;
    scroll.current?.scrollTo({ y: Math.max(0, y - covered - spacing.lg), animated: true });
  };

  // Bring the first mistake into view, since it can be several screens away. This waits for the
  // message below the form to appear, because that changes how far the form can scroll.
  const [found, setFound] = useState<ToiletErrors>({});
  useEffect(() => {
    if (Object.keys(found).length === 0) return;
    scrollTo(positions.current[sectionOf(found)] ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found]);

  const send = async () => setFound(await submit());

  return (
    <Screen
      header={header}
      scrollRef={scroll}
      footer={
        <View style={styles.footer}>
          {wasSignedOut ? (
            <Notice
              tone="danger"
              message="You were signed out. Your answers are still here."
              action={{ label: 'Sign in to continue', onPress: () => router.push('/sign-in') }}
            />
          ) : (
            message && <Notice tone="danger" message={message} />
          )}
          <Button
            label={isPreparingPhotos ? 'Preparing photos…' : 'Send for checking'}
            isLoading={isSaving || isPreparingPhotos}
            isDisabled={wasSignedOut}
            onPress={() => void send()}
          />
        </View>
      }>
      {intro}
      <View onLayout={remember('location')}>
        <LocationSection
          coordinates={draft.coordinates}
          address={draft.address}
          error={errors.latitude ?? errors.longitude ?? errors.address}
          onMove={(coordinates) => change({ coordinates })}
          onAddressChange={(address) => change({ address })}
          onSearchFocus={(offset) => scrollTo((positions.current.location ?? 0) + offset)}
        />
      </View>

      <Section title="What does it look like?" onLayout={remember('photos')}>
        <PhotoPicker
          photos={draft.photos}
          error={errors.photoIds}
          isPreparing={isPreparingPhotos}
          onPreparingChange={setIsPreparingPhotos}
          onAdd={(added) => change(({ photos }) => ({ photos: [...photos, ...added] }))}
          onRemove={(removed) =>
            change(({ photos }) => ({ photos: photos.filter((photo) => photo.uri !== removed.uri) }))
          }
        />
      </Section>

      <Section title="What is it like?" onLayout={remember('basics')}>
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

      <View onLayout={remember('optional')}>
        <OptionalDetailsSection draft={draft} errors={errors} onChange={change} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.md },
});
