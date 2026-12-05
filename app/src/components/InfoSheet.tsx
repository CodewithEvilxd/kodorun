import { useTheme } from "@/contexts/ThemeContext";
import IosIcon from "@/components/IosIcon";
import { useModalKeyboardHeight } from "@/hooks/useModalKeyboardHeight";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import ReAnimated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const SHEET_SPRING = {
  damping: 25,
  stiffness: 310,
  mass: 0.78,
};

type InfoSheetProps = {
  visible: boolean;
  onClose: () => void;
  onAfterClose?: () => void;
  title: string;
  description: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
};

export default function InfoSheet({
  visible,
  onClose,
  onAfterClose,
  title,
  description,
  icon,
  children,
}: InfoSheetProps) {
  const { fonts, colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const androidKeyboardHeight = useModalKeyboardHeight(modalVisible);
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const wasVisibleRef = useRef(false);

  const hideModal = useCallback(() => {
    setModalVisible(false);
    wasVisibleRef.current = false;
    onAfterClose?.();
  }, [onAfterClose]);

  useEffect(() => {
    if (visible) {
      wasVisibleRef.current = true;
      setModalVisible(true);
      translateY.value = SCREEN_HEIGHT;
      translateY.value = withSpring(0, SHEET_SPRING);
      backdropOpacity.value = withTiming(1, { duration: 220 });
      return;
    }

    if (!wasVisibleRef.current) {
      return;
    }

    backdropOpacity.value = withTiming(0, { duration: 200 });
    translateY.value = withTiming(SCREEN_HEIGHT, { duration: 220 }, () => {
      runOnJS(hideModal)();
    });
  }, [visible, hideModal, translateY, backdropOpacity]);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      if (e.translationY > 0) {
        translateY.value = e.translationY;
      } else {
        // Subtle Apple-style rubber band when pulling up past top
        translateY.value = e.translationY * 0.14;
      }
    })
    .onEnd((e) => {
      if (e.translationY > 110 || e.velocityY > 750) {
        translateY.value = withTiming(SCREEN_HEIGHT, { duration: 220 }, () => {
          runOnJS(onClose)();
        });
      } else {
        translateY.value = withSpring(0, SHEET_SPRING);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  if (!modalVisible) return null;

  return (
    <Modal
      visible
      animationType="none"
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <TouchableWithoutFeedback onPress={onClose}>
            <ReAnimated.View
              style={[
                sheetStyles.overlay,
                Platform.OS === "android" && androidKeyboardHeight > 0
                  ? { paddingBottom: androidKeyboardHeight }
                  : null,
                backdropStyle,
              ]}
            >
              <ReAnimated.View
                onStartShouldSetResponder={() => true}
                onTouchEnd={(e) => e.stopPropagation()}
                style={[
                  sheetStyles.sheet,
                  {
                    width: "100%",
                    maxWidth: 520,
                    alignSelf: "center",
                    backgroundColor: colors.ios.cardBg,
                    borderColor: colors.ios.hairline,
                    paddingHorizontal: spacing[4],
                    paddingTop: 8,
                    paddingBottom: Math.max(insets.bottom + 14, 28),
                    maxHeight: "78%",
                  },
                  animatedStyle,
                ]}
              >
                <GestureDetector gesture={pan}>
                  <View style={sheetStyles.handleArea}>
                    <View style={[sheetStyles.handle, { backgroundColor: colors.fg.default + "30" }]} />
                  </View>
                </GestureDetector>

                {/* Header */}
                <View style={sheetStyles.header}>
                  {icon ? (
                    <View
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        borderCurve: "continuous",
                        backgroundColor: colors.ios.pillBg,
                        alignItems: "center",
                        justifyContent: "center",
                        marginRight: spacing[3],
                      }}
                    >
                      {icon}
                    </View>
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        sheetStyles.title,
                        { color: colors.fg.default, fontFamily: fonts.sans.semibold },
                      ]}
                      numberOfLines={1}
                    >
                      {title}
                    </Text>
                    {description ? (
                      <Text
                        style={[
                          sheetStyles.subtitle,
                          { color: colors.fg.muted, fontFamily: fonts.sans.regular },
                        ]}
                        numberOfLines={1}
                      >
                        {description}
                      </Text>
                    ) : null}
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      onClose();
                    }}
                    activeOpacity={0.7}
                    hitSlop={8}
                    style={[sheetStyles.closeButton, { backgroundColor: colors.ios.pillBg }]}
                  >
                    <IosIcon name="close" size={15} color={colors.fg.muted} />
                  </TouchableOpacity>
                </View>

                {/* Content */}
                {children}
              </ReAnimated.View>
            </ReAnimated.View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const sheetStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 8,
  },
  sheet: {
    overflow: "hidden",
    marginBottom: 8,
    borderRadius: 28,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -4 },
    elevation: 14,
  },
  handleArea: {
    height: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  handle: {
    width: 38,
    height: 4.5,
    borderRadius: 999,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
});
