export async function toUploadFile(uri: string): Promise<Blob> {
  const response = await fetch(uri);
  return response.blob();
}
