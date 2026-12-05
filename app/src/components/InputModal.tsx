import { useTheme } from "@/contexts/ThemeContext";
import { typography } from "@/constants/themes";
import { useModalKeyboardHeight } from "@/hooks/useModalKeyboardHeight";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import ReAnimated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

type InputModalProps = {
  visible: boolean;
  onCancel: () => void;
  onAccept: (value: string) => void;
  title: string;
  type?: "text" | "number";
  description?: string;
  placeholder?: string;
  acceptLabel?: string;
  cancelLabel?: string;
  initialValue?: string;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
};

export default function InputModal({
  visible,
  onCancel,
  onAccept,
  title,
  type = "text",
  description,
  placeholder,
  acceptLabel = "OK",
  cancelLabel = "Cancel",
  initialValue = "",
  autoCapitalize,
  autoCorrect,
}: InputModalProps) {
  const { fonts, colors, spacing } = useTheme();
  const [value, setValue] = useState(initialValue);
  const [modalVisible, setModalVisible] = useState(false);
  const androidKeyboardHeight = useModalKeyboardHeight(modalVisible);
  const inputRef = useRef<TextInput>(null);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.94);

  useEffect(() => {
    if (visible) {
      setValue(initialValue);
      setModalVisible(true);
      opacity.value = withTiming(1, { duration: 170 });
      scale.value = withSpring(1, { damping: 22, stiffness: 380, mass: 0.6 });
      const timer = setTimeout(() => inputRef.current?.focus(), 180);
      return () => clearTimeout(timer);
    } else if (modalVisible) {
      opacity.value = withTiming(0, { duration: 140 });
      scale.value = withTiming(0.95, { duration: 140 });
      const timer = setTimeout(() => setModalVisible(false), 150);
      return () => clearTimeout(timer);
    }
  }, [visible, initialValue]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const dialogStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const handleAccept = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAccept(value);
  };

  const handleCancel = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCancel();
  };

  if (!modalVisible) return null;

  return (
    <Modal
      visible
      animationType="none"
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <TouchableWithoutFeedback onPress={handleCancel}>
          <ReAnimated.View
            style={[
              styles.overlay,
              Platform.OS === "android" && androidKeyboardHeight > 0
                ? { paddingBottom: androidKeyboardHeight }
                : null,
              backdropStyle,
            ]}
          >
            <TouchableWithoutFeedback>
              <ReAnimated.View
                style={[
                  styles.dialog,
                  {
                    backgroundColor: colors.ios.cardBg,
                    marginHorizontal: spacing[6],
                    maxWidth: 340,
                    alignSelf: "center",
                    width: "100%",
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: colors.ios.hairline,
                  },
                  dialogStyle,
                ]}
              >
                <View style={{ paddingHorizontal: spacing[4], paddingTop: spacing[5], paddingBottom: spacing[4] }}>
                  <Text style={[styles.title, { color: colors.fg.default, fontFamily: fonts.sans.semibold }]}>
                    {title}
                  </Text>
                  {description ? (
                    <Text style={[styles.description, { color: colors.fg.muted, fontFamily: fonts.sans.regular }]}>
                      {description}
                    </Text>
                  ) : null}

                  <TextInput
                    ref={inputRef}
                    value={value}
                    onChangeText={(nextValue) => {
                      setValue(type === "number" ? nextValue.replace(/[^0-9]/g, "") : nextValue);
                    }}
                    placeholder={placeholder}
                    placeholderTextColor={colors.fg.subtle}
                    onSubmitEditing={handleAccept}
                    returnKeyType="done"
                    keyboardType={type === "number" ? "number-pad" : "default"}
                    autoCapitalize={autoCapitalize ?? (type === "number" ? "none" : "sentences")}
                    autoCorrect={autoCorrect}
                    spellCheck={autoCorrect}
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.ios.pillBg,
                        color: colors.fg.default,
                        fontFamily: fonts.sans.regular,
                        paddingHorizontal: 14,
                        paddingVertical: Platform.OS === "ios" ? 11 : 12,
                        marginTop: spacing[4],
                        borderColor: colors.ios.hairline,
                      },
                    ]}
                  />
                </View>

                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.ios.hairline }} />
                <View style={styles.buttonRow}>
                  <TouchableOpacity onPress={handleCancel} activeOpacity={0.65} style={styles.button}>
                    <Text style={[styles.buttonText, { color: colors.ios.blue, fontFamily: fonts.sans.regular }]}>
                      {cancelLabel}
                    </Text>
                  </TouchableOpacity>

                  <View style={{ width: StyleSheet.hairlineWidth, backgroundColor: colors.ios.hairline }} />
                  <TouchableOpacity onPress={handleAccept} activeOpacity={0.65} style={styles.button}>
                    <Text style={[styles.buttonText, { color: colors.ios.blue, fontFamily: fonts.sans.semibold }]}>
                      {acceptLabel}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ReAnimated.View>
            </TouchableWithoutFeedback>
          </ReAnimated.View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.44)",
    paddingHorizontal: 20,
  },
  dialog: {
    borderRadius: 22,
    borderCurve: "continuous",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.24,
    shadowRadius: 28,
    elevation: 12,
    overflow: "hidden",
  },
  title: {
    fontSize: 17,
    letterSpacing: -0.3,
    textAlign: "center",
  },
  description: {
    fontSize: 13,
    marginTop: 5,
    textAlign: "center",
    lineHeight: 18,
  },
  input: {
    fontSize: typography.body,
    borderRadius: 12,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  buttonRow: {
    flexDirection: "row",
  },
  button: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: 16.5,
    letterSpacing: -0.2,
  },
});
