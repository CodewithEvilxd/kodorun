import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

/**
 * Tracks soft keyboard height for React Native <Modal> dialogs on Android,
 * where KeyboardAvoidingView does not reliably resize edge-to-edge windows.
 */
export function useModalKeyboardHeight(visible = true): number {
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    if (!visible) {
      setKeyboardHeight(0);
      return;
    }

    const showSub = Keyboard.addListener("keyboardDidShow", (event) => {
      setKeyboardHeight(Math.max(0, event.endCoordinates?.height ?? 0));
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  return keyboardHeight;
}
