import { useRef, useState } from 'react';

import { uploadPhotos } from '@/features/photos/uploadPhotos';
import { fieldErrorsOf, isSignedOutError, messageOf } from '@/lib/apiClient';

import { useSaveToilet } from '../queries';
import { describeMissing, toRequest, validate, type ToiletDraft, type ToiletErrors } from './toiletDraft';

type Options = {
  initialDraft: ToiletDraft;
  /** Set when editing an existing listing. */
  toiletId?: string;
  onSaved: () => void;
};

type Changes = Partial<ToiletDraft>;

/** Holds the form's answers and takes care of checking and sending them. */
export function useToiletForm({ initialDraft, toiletId, onSaved }: Options) {
  const [draft, setDraft] = useState(initialDraft);
  const [hasTriedToSend, setHasTriedToSend] = useState(false);
  const [serverError, setServerError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  // State updates too late to stop a second tap that follows immediately.
  const isSending = useRef(false);
  const { mutateAsync: save } = useSaveToilet(toiletId);

  // Once someone has tried to send the form, each mistake disappears as soon as it is fixed.
  const mistakes: ToiletErrors = hasTriedToSend ? validate(draft) : {};
  const errors: ToiletErrors = { ...fieldErrorsOf(serverError), ...mistakes };

  /** Pass a function when the change builds on the current answers. */
  const change = (changes: Changes | ((current: ToiletDraft) => Changes)) =>
    setDraft((current) => ({ ...current, ...(typeof changes === 'function' ? changes(current) : changes) }));

  const rememberUpload = (uri: string, id: string) =>
    change(({ photos }) => ({ photos: photos.map((photo) => (photo.uri === uri ? { ...photo, id } : photo)) }));

  /** Returns what is wrong with the answers, or an empty object if they were sent. */
  const submit = async (): Promise<ToiletErrors> => {
    if (isSending.current) return {};
    setHasTriedToSend(true);
    setServerError(null);
    const found = validate(draft);
    if (Object.keys(found).length > 0) return found;

    isSending.current = true;
    setIsSaving(true);
    try {
      const photoIds = await uploadPhotos(draft.photos, rememberUpload);
      await save(toRequest(draft, photoIds));
      onSaved();
      return {};
    } catch (error) {
      // Being signed out has its own message, with a way to sign in again.
      if (!isSignedOutError(error)) setServerError(error);
      return fieldErrorsOf(error);
    } finally {
      isSending.current = false;
      setIsSaving(false);
    }
  };

  let message: string | undefined;
  if (Object.keys(mistakes).length > 0) {
    message = `Still needed: ${describeMissing(mistakes)}.`;
  } else if (serverError) {
    message = messageOf(serverError);
  }
  return { draft, errors, message, isSaving, change, submit };
}
