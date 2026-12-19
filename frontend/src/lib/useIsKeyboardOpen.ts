import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

export function useIsKeyboardOpen(): boolean {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Only iPhones announce the keyboard before it moves.
    const isIos = Platform.OS === 'ios';
    const subscriptions = [
      Keyboard.addListener(isIos ? 'keyboardWillShow' : 'keyboardDidShow', () => setIsOpen(true)),
      Keyboard.addListener(isIos ? 'keyboardWillHide' : 'keyboardDidHide', () => setIsOpen(false)),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);

  return isOpen;
}
