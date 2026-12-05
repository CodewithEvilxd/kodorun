import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

interface LoadingProps {
  size?: "small" | "large";
  color?: string;
}

export default function Loading({
  size = "large",
  color = "rgba(255,255,255,0.6)",
}: LoadingProps) {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 850,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [rotation]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const dim = size === "small" ? 18 : 24;
  const strokeWidth = size === "small" ? 2.1 : 2.3;
  const r = (dim - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`}>
          <Circle
            cx={dim / 2}
            cy={dim / 2}
            r={r}
            stroke={color}
            strokeOpacity={0.2}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={dim / 2}
            cy={dim / 2}
            r={r}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.65} ${circumference}`}
            fill="none"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
