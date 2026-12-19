import { File } from 'expo-file-system';

/** Turns a photo on the phone into something that can be uploaded. */
export async function toUploadFile(uri: string): Promise<Blob> {
  return new File(uri);
}
