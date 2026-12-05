import { ThemeOption, themes } from "@/constants/themes";
import { useTheme } from "@/contexts/ThemeContext";
import IosIcon from "@/components/IosIcon";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from "react-native";
import { useTranslation } from "react-i18next";

interface ThemeCardData {
  id: ThemeOption;
  previewColors: string[];
}

const THEME_OPTIONS: ThemeOption[] = ["system", "light", "dark"];

export function ThemeSwitcher() {
  const { selectedTheme, setTheme, colors, fonts, spacing, typography } = useTheme();
  const { t } = useTranslation();
  const deviceColorScheme = useColorScheme();

  const themeOptions: ThemeCardData[] = THEME_OPTIONS.map((id) => {
    const resolvedId = id === "system" ? (deviceColorScheme === "dark" ? "dark" : "light") : id;
    const theme = themes[resolvedId];
    const previewColors = [
      theme.bg.base,
      theme.fg.default,
      theme.terminal.blue,
      theme.terminal.green,
    ];

    return { id, previewColors };
  });

  return (
    <ScrollView
      style={{ backgroundColor: colors.ios.groupedBg, flex: 1 }}
      contentContainerStyle={{ padding: 16, paddingTop: 18, width: "100%", maxWidth: 680, alignSelf: "center" }}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={{
          backgroundColor: colors.ios.cardBg,
          borderRadius: 14,
          borderCurve: "continuous",
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.ios.hairline,
          overflow: "hidden",
        }}
      >
        {themeOptions.map((theme, index) => {
          const isSelected = selectedTheme === theme.id;

          return (
            <View key={theme.id}>
              {index > 0 ? (
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.ios.hairline, marginLeft: 16 }} />
              ) : null}
              <TouchableOpacity
                onPress={() => setTheme(theme.id)}
                activeOpacity={0.65}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 13,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: colors.fg.default,
                        fontSize: typography.body,
                        fontFamily: fonts.sans.medium,
                        marginBottom: 2,
                        letterSpacing: -0.15,
                      }}
                    >
                      {t(`themeSettings.${theme.id}`)}
                    </Text>

                    <Text
                      style={{
                        color: colors.fg.muted,
                        fontSize: typography.caption,
                        fontFamily: fonts.sans.regular,
                        lineHeight: 16,
                      }}
                    >
                      {t(`themeSettings.${theme.id}Desc`)}
                    </Text>
                  </View>

                  {isSelected ? (
                    <IosIcon name="check" size={19} color={colors.ios.blue} />
                  ) : null}
                </View>

                <View style={{ flexDirection: "row", gap: 6, marginTop: 10 }}>
                  {theme.previewColors.map((color, colorIndex) => (
                    <View
                      key={colorIndex}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 7,
                        borderCurve: "continuous",
                        backgroundColor: color,
                        borderWidth: StyleSheet.hairlineWidth,
                        borderColor: colors.ios.hairline,
                      }}
                    />
                  ))}
                </View>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
      <View style={{ height: spacing[8] }} />
    </ScrollView>
  );
}
