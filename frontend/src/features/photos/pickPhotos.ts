import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import type { DraftPhoto } from './types';

const MAX_SIDE = 1600;

/** Opens the photo library. Returns an empty list if the user cancels. */
export async function pickFromLibrary(limit: number): Promise<DraftPhoto[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: limit,
  });
  // Some Android versions ignore the limit.
  return toDrafts(result.assets?.slice(0, limit));
}

/** Opens the camera. Returns null if the user has not allowed it. */
export async function takePhoto(): Promise<DraftPhoto[] | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return null;
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] });
  return toDrafts(result.assets);
}

async function toDrafts(assets: ImagePicker.ImagePickerAsset[] | null | undefined): Promise<DraftPhoto[]> {
  const drafts: DraftPhoto[] = [];
  for (const asset of assets ?? []) {
    drafts.push({ uri: await shrink(asset), id: null });
  }
  return drafts;
}

/** Makes a smaller JPEG. This speeds up uploads and converts iPhone HEIC photos. */
async function shrink({ uri, width, height }: ImagePicker.ImagePickerAsset): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > MAX_SIDE) {
    context.resize(width >= height ? { width: MAX_SIDE, height: null } : { width: null, height: MAX_SIDE });
  }
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  return saved.uri;
}
