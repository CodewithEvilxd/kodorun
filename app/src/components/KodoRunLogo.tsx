import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import Svg, { Defs, G, Line, LinearGradient, Path, Stop } from "react-native-svg";

interface KodoRunLogoProps {
  size?: number;
  isDark?: boolean;
  /** "squircle" renders an adaptive iOS continuous app-icon pill; "bare" renders only the transparent vector mark. */
  variant?: "squircle" | "bare";
  style?: StyleProp<ViewStyle>;
}

/**
 * Transparent vector KodoRun leaping coding-fox logo adapted for both
 * iOS Light and Dark modes without any opaque white square cutout.
 */
export function KodoRunLogo({
  size = 52,
  isDark = false,
  variant = "squircle",
  style,
}: KodoRunLogoProps) {
  const iconSize = variant === "bare" ? size : Math.round(size * 0.78);
  const borderRadius = Math.round(size * 0.27);
  const keylineColor = isDark ? "#0B1220" : "#0F172A";

  const svgMark = (
    <Svg width={iconSize} height={iconSize} viewBox="0 0 64 64" fill="none">
      <Defs>
        <LinearGradient id="krFoxGrad" x1="16" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#2B86FF" />
          <Stop offset="55%" stopColor="#0A66FF" />
          <Stop offset="100%" stopColor="#0044D4" />
        </LinearGradient>
      </Defs>
      <G>
        {/* Back ear */}
        <Path
          d="M36.8 11.8 L43.4 4.8 C44.5 3.6 46.5 4.3 46.9 6 L48.2 14.8 Z"
          fill="#F1F5F9"
          stroke={keylineColor}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <Path d="M40.2 10.4 L44.3 6.8 L45.3 13.3 Z" fill="url(#krFoxGrad)" />

        {/* Orbital speed swoosh */}
        <Path
          d="M9.5 55.6 C25.5 56.5 40.5 53.2 49.4 44.6 C53.8 40.3 53.5 35.8 48.2 35.4 C45.2 35.2 43.4 36.7 42 38.6 C45 38.2 47.4 39.2 46.7 41.6 C44.8 47.4 29.8 52.8 9.5 55.6 Z"
          fill="#FFFFFF"
          stroke={keylineColor}
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        <Path
          d="M15.8 54.4 C30.5 53.2 42.6 49.2 46.7 42.3 C48 40.2 47 38.5 45 38.4 C48.4 37.8 50.6 39.8 48.4 43.2 C43.4 50.7 30.2 54 15.8 54.4 Z"
          fill="url(#krFoxGrad)"
        />

        {/* Leaping fox body & head */}
        <Path
          d="M27.6 20.5 C26.6 15.2 27.8 9.4 30.7 6.8 C33 4.8 36.2 6.8 38.8 11.2 C43.2 12 46.8 14.3 49 17.5 C53 18.6 56.8 19.8 59.1 21.8 C60.7 23.2 60.4 26 57.9 27.7 C55.6 29.3 51.6 30.4 48 31.3 C48.2 34.4 45.7 37.9 43.6 39.8 C44.2 38.6 44.3 37.2 43.7 36 C42 39 39.4 43.6 34 46.8 C27.2 50.8 18.8 50.8 13.7 45.5 C9.4 41.1 8 34.8 9.2 28.5 C7.5 28.7 5.7 28.6 4.4 27.6 C7 22 12.6 17.4 18.7 17.7 C21.8 17.8 25 19 27.6 20.5 Z"
          fill="#FFFFFF"
          stroke={keylineColor}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Inner ear accent */}
        <Path
          d="M29.8 18.4 C29.3 14.2 30.5 10.6 32.3 9.7 C33.9 9 36 11.4 37.3 14.5 C34.8 16.5 32.2 17.8 29.8 18.4 Z"
          fill="url(#krFoxGrad)"
        />

        {/* Dynamic tail flame accent */}
        <Path
          d="M12.6 39 C11.8 32 15.6 24.4 22.8 22.6 C25.2 22 27.8 22.2 29.8 23 C24.2 24.8 18.6 28.8 15.6 35.8 L 14 33.4 L 12.6 39 Z"
          fill="url(#krFoxGrad)"
        />

        {/* Expressive eye */}
        <Path
          d="M44.6 21.8 Q48.2 18.2 52 21.3"
          stroke="#0A66FF"
          strokeWidth={3.1}
          strokeLinecap="round"
          fill="none"
        />

        {/* Terminal belly shield >_ */}
        <Path
          d="M17.8 42.6 C17.6 34.4 22.4 27.8 30.8 27.2 C38.5 26.6 42.4 29.6 42.1 34.8 C41.7 41.4 32.8 47.4 19.6 47.5 C18.3 46.2 17.9 44.5 17.8 42.6 Z"
          fill="url(#krFoxGrad)"
        />
        <Path
          d="M23.5 33.4 L28.4 37 L23.5 40.6"
          stroke="#FFFFFF"
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Line
          x1="31.4"
          y1="40.8"
          x2="36.2"
          y2="40.8"
          stroke="#FFFFFF"
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      </G>
    </Svg>
  );

  if (variant === "bare") {
    return (
      <View style={[{ width: size, height: size, alignItems: "center", justifyContent: "center" }, style]}>
        {svgMark}
      </View>
    );
  }

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius,
          borderCurve: "continuous",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isDark ? "rgba(26, 36, 58, 0.92)" : "#EFF4FF",
          borderWidth: 1,
          borderColor: isDark ? "rgba(96, 165, 250, 0.28)" : "rgba(10, 102, 255, 0.16)",
          shadowColor: isDark ? "#000000" : "#0A66FF",
          shadowOpacity: isDark ? 0.35 : 0.14,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
          elevation: 3,
        },
        style,
      ]}
    >
      {svgMark}
    </View>
  );
}

export default KodoRunLogo;
