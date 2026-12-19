import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/** How much of the screen the keyboard covers, or 0 while it is closed. */
export function useKeyboardHeight(): number {
  // The keyboard may already be open when a component appears.
  const [height, setHeight] = useState(() => (Keyboard.isVisible() ? (Keyboard.metrics()?.height ?? 0) : 0));

  useEffect(() => {
    // Only iPhones announce the keyboard before it moves.
    const isIos = Platform.OS === 'ios';
    const subscriptions = [
      Keyboard.addListener(isIos ? 'keyboardWillShow' : 'keyboardDidShow', ({ endCoordinates }) =>
        setHeight(endCoordinates.height),
      ),
      Keyboard.addListener(isIos ? 'keyboardWillHide' : 'keyboardDidHide', () => setHeight(0)),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);

  return height;
}
