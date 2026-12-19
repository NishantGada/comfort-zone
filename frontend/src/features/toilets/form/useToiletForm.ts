import { useState } from 'react';

import { uploadPhotos } from '@/features/photos/uploadPhotos';
import { fieldErrorsOf, messageOf } from '@/lib/apiClient';

import { useSaveToilet } from '../queries';
import { toRequest, validate, type ToiletDraft, type ToiletErrors } from './toiletDraft';

type Options = {
  initialDraft: ToiletDraft;
  /** Set when editing an existing listing. */
  toiletId?: string;
  onSaved: () => void;
};

/** Holds the form's answers and takes care of checking and sending them. */
export function useToiletForm({ initialDraft, toiletId, onSaved }: Options) {
  const [draft, setDraft] = useState(initialDraft);
  const [errors, setErrors] = useState<ToiletErrors>({});
  const [message, setMessage] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);
  const { mutateAsync: save } = useSaveToilet(toiletId);

  const change = (changes: Partial<ToiletDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const rememberUpload = (uri: string, id: string) =>
    setDraft((current) => ({
      ...current,
      photos: current.photos.map((photo) => (photo.uri === uri ? { ...photo, id } : photo)),
    }));

  const submit = async () => {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage('A few answers are missing. They are marked in red.');
      return;
    }

    setMessage(undefined);
    setIsSaving(true);
    try {
      const photoIds = await uploadPhotos(draft.photos, rememberUpload);
      await save(toRequest(draft, photoIds));
      onSaved();
    } catch (error) {
      setErrors(fieldErrorsOf(error));
      setMessage(messageOf(error));
    } finally {
      setIsSaving(false);
    }
  };

  return { draft, errors, message, isSaving, change, submit };
}
