import * as ImagePicker from 'expo-image-picker';

export type PickSource = 'camera' | 'library';

export class PermissionDeniedError extends Error {
  constructor(source: PickSource) {
    super(
      source === 'camera'
        ? 'Camera access is off. Allow it in your phone settings, or choose a photo from your gallery.'
        : 'Photo access is off. Allow it in your phone settings, or take a photo instead.',
    );
    this.name = 'PermissionDeniedError';
  }
}

/**
 * Lets the user take or choose a photo (documents, bike photos) and returns its local URI
 * (null if they cancel). The photo stays on the device in this preview.
 */
export async function pickDocumentImage(
  source: PickSource,
  { selfie = false, aspect }: { selfie?: boolean; aspect?: [number, number] } = {},
): Promise<string | null> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new PermissionDeniedError(source);

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 0.7,
    allowsEditing: true,
    aspect: aspect ?? (selfie ? [1, 1] : [16, 10]),
    cameraType: selfie ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
  };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled) return null;
  return result.assets[0]?.uri ?? null;
}
