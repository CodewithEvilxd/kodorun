import { useTheme } from "@/contexts/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { useCallback, useEffect, useState } from "react";
import {
  Modal,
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

export type ActionSheetOption = {
  label: string;
  destructive?: boolean;
  onPress: () => void;
};

type ActionSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  options: ActionSheetOption[];
};

const SHEET_SPRING = {
  damping: 24,
  stiffness: 320,
  mass: 0.78,
};

export default function ActionSheet({ visible, onClose, title, options }: ActionSheetProps) {
  const { fonts, colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const translateY = useSharedValue(340);
  const backdropOpacity = useSharedValue(0);
  const hideModal = useCallback(() => setModalVisible(false), []);

  useEffect(() => {
    if (visible) {
      setModalVisible(true);
      translateY.value = 340;
      backdropOpacity.value = 0;
      translateY.value = withSpring(0, SHEET_SPRING);
      backdropOpacity.value = withTiming(1, { duration: 200 });
    } else if (modalVisible) {
      backdropOpacity.value = withTiming(0, { duration: 180 });
      translateY.value = withTiming(340, { duration: 200 }, (finished) => {
        if (finished) runOnJS(hideModal)();
      });
    }
  }, [visible, modalVisible, hideModal, translateY, backdropOpacity]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  if (!modalVisible) return null;

  return (
    <Modal visible animationType="none" transparent onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <ReAnimated.View
          style={[
            styles.overlay,
            { paddingBottom: Math.max(insets.bottom + 8, 18) },
            backdropStyle,
          ]}
        >
          <ReAnimated.View
            onStartShouldSetResponder={() => true}
            onTouchEnd={(e) => e.stopPropagation()}
            style={[{ width: "100%", maxWidth: 520, alignSelf: "center" }, sheetStyle]}
          >
            {/* Grouped iOS action card */}
            <View
              style={[
                styles.groupCard,
                {
                  backgroundColor: colors.ios.cardBg,
                  borderColor: colors.ios.hairline,
                },
              ]}
            >
              {title ? (
                <View style={[styles.titleWrap, { borderBottomColor: colors.ios.hairline }]}>
                  <Text
                    style={[
                      styles.title,
                      { color: colors.fg.subtle, fontFamily: fonts.sans.medium },
                    ]}
                    numberOfLines={2}
                  >
                    {title}
                  </Text>
                </View>
              ) : null}

              {options.map((opt, idx) => (
                <View key={`${opt.label}-${idx}`}>
                  {idx > 0 ? (
                    <View style={[styles.hairline, { backgroundColor: colors.ios.hairline }]} />
                  ) : null}
                  <TouchableOpacity
                    activeOpacity={0.65}
                    onPress={() => {
                      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      onClose();
                      opt.onPress();
                    }}
                    style={styles.optionRow}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: opt.destructive ? colors.ios.red : colors.ios.blue,
                          fontFamily: fonts.sans.regular,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* Detached iOS Cancel pill */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onClose();
              }}
              style={[
                styles.cancelCard,
                {
                  backgroundColor: colors.ios.cardBg,
                  borderColor: colors.ios.hairline,
                },
              ]}
            >
              <Text
                style={[
                  styles.cancelText,
                  { color: colors.ios.blue, fontFamily: fonts.sans.semibold },
                ]}
              >
                {t("common.cancel", { defaultValue: "Cancel" })}
              </Text>
            </TouchableOpacity>
          </ReAnimated.View>
        </ReAnimated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.48)",
    paddingHorizontal: 10,
  },
  groupCard: {
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  titleWrap: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 13,
    textAlign: "center",
    letterSpacing: -0.1,
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
  },
  optionRow: {
    minHeight: 54,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  optionText: {
    fontSize: 17,
    letterSpacing: -0.2,
  },
  cancelCard: {
    marginTop: 8,
    minHeight: 54,
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontSize: 17,
    letterSpacing: -0.2,
  },
});
