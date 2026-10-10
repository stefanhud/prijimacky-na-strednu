import { useEffect, type RefObject } from 'react';
import { Keyboard, Platform, type ScrollView } from 'react-native';

/**
 * Android draws edge-to-edge (Expo SDK 54+), so the window no longer shrinks when the keyboard
 * opens: KeyboardAvoidingView has to pad the screen on Android too (`padding` on both platforms).
 */
export const KEYBOARD_BEHAVIOR = 'padding' as const;

/**
 * Android only: once the keyboard is up, scroll the answer field – the last thing on the task
 * screen – into view. iOS scrolls a focused field into view by itself.
 */
export function useScrollToEndOnKeyboard(scroll: RefObject<ScrollView | null>) {
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    // A short delay: KeyboardAvoidingView first shrinks the scroll view, then we scroll.
    const sub = Keyboard.addListener('keyboardDidShow', () => setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80));
    return () => sub.remove();
  }, [scroll]);
}
