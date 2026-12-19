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
  const [hasTriedToSend, setHasTriedToSend] = useState(false);
  const [serverError, setServerError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { mutateAsync: save } = useSaveToilet(toiletId);

  // Once someone has tried to send the form, each mistake disappears as soon as it is fixed.
  const mistakes: ToiletErrors = hasTriedToSend ? validate(draft) : {};
  const errors: ToiletErrors = { ...fieldErrorsOf(serverError), ...mistakes };

  const change = (changes: Partial<ToiletDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const rememberUpload = (uri: string, id: string) =>
    setDraft((current) => ({
      ...current,
      photos: current.photos.map((photo) => (photo.uri === uri ? { ...photo, id } : photo)),
    }));

  const submit = async () => {
    setHasTriedToSend(true);
    setServerError(null);
    if (Object.keys(validate(draft)).length > 0) return;

    setIsSaving(true);
    try {
      const photoIds = await uploadPhotos(draft.photos, rememberUpload);
      await save(toRequest(draft, photoIds));
      onSaved();
    } catch (error) {
      setServerError(error);
    } finally {
      setIsSaving(false);
    }
  };

  let message: string | undefined;
  if (Object.keys(mistakes).length > 0) {
    message = 'A few answers are missing. They are marked in red.';
  } else if (serverError) {
    message = messageOf(serverError);
  }
  return { draft, errors, message, isSaving, change, submit };
}
