import { useTheme } from "@/contexts/ThemeContext";
import IosIcon from "@/components/IosIcon";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

interface ToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
  type?: "success" | "error";
  duration?: number;
}

export default function Toast({
  message,
  visible,
  onHide,
  type = "error",
  duration = 3200,
}: ToastProps) {
  const { fonts, colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-18);
  const scale = useSharedValue(0.94);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 180 });
      translateY.value = withSpring(0, { damping: 20, stiffness: 360, mass: 0.7 });
      scale.value = withSpring(1, { damping: 20, stiffness: 360, mass: 0.7 });

      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 180 }, (finished) => {
          if (finished) runOnJS(onHide)();
        });
        translateY.value = withTiming(-14, { duration: 180 });
        scale.value = withTiming(0.95, { duration: 180 });
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  if (!visible) return null;

  const isSuccess = type === "success";
  const accentColor = isSuccess ? "#34C759" : "#FF453A";

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        {
          top: Math.max(insets.top + 8, 18),
          backgroundColor: isDark ? "rgba(28, 28, 32, 0.94)" : "rgba(255, 255, 255, 0.96)",
          borderColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)",
        },
        animatedStyle,
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: accentColor + "20" }]}>
        <IosIcon
          name={isSuccess ? "checkCircle" : "alertCircle"}
          size={16}
          color={accentColor}
          filled
        />
      </View>
      <Text
        style={[
          styles.message,
          { color: colors.fg.default, fontFamily: fonts.sans.medium },
        ]}
        numberOfLines={2}
      >
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 9,
    paddingLeft: 10,
    paddingRight: 15,
    borderRadius: 999,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    zIndex: 999,
    maxWidth: "88%",
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  iconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
    flexShrink: 1,
    letterSpacing: -0.1,
  },
});
