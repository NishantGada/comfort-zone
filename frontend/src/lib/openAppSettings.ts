import { Linking } from 'react-native';

/** Opens this app's page in the phone's settings, where permissions can be changed. */
export function openAppSettings() {
  void Linking.openSettings();
}
