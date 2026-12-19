import { useNavigation, useRouter } from 'expo-router';

/** Closes the current screen, unless the user has already left it. */
export function useGoBack() {
  const router = useRouter();
  const navigation = useNavigation();
  return () => {
    if (!navigation.isFocused()) return;
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };
}
