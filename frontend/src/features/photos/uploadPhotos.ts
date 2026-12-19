import { request } from '@/lib/apiClient';

import { toUploadFile } from './photoFile';
import type { DraftPhoto } from './types';

/**
 * Uploads the photos that the server doesn't have yet.
 * `onUploaded` runs after each one, so a retry continues where the last attempt stopped.
 */
export async function uploadPhotos(
  photos: DraftPhoto[],
  onUploaded: (uri: string, id: string) => void,
): Promise<string[]> {
  const ids: string[] = [];
  for (const photo of photos) {
    if (photo.id) {
      ids.push(photo.id);
      continue;
    }
    const form = new FormData();
    form.append('file', await toUploadFile(photo.uri), 'photo.jpg');
    const { id } = await request<{ id: string }>('/api/photos', { method: 'POST', body: form });
    onUploaded(photo.uri, id);
    ids.push(id);
  }
  return ids;
}
