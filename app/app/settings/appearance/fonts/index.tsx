import { useTheme } from "@/contexts/ThemeContext";
import Header, { useHeaderHeight } from "@/components/Header";
import {
  displayFamilies,
  monoFamilies,
  normalFamilies,
} from "@/constants/themes";
import IosIcon from "@/components/IosIcon";
import { Stack, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface FontRowProps {
  label: string;
  currentFont: string;
  onPress: () => void;
}

function FontRow({ label, currentFont, onPress }: FontRowProps) {
  const { colors, fonts, spacing, typography } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.fontRow, { paddingVertical: spacing[2], paddingHorizontal: spacing[3] }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.rowLeft}>
        <Text style={[styles.rowLabel, { color: colors.fg.default, fontFamily: fonts.sans.regular, fontSize: typography.body }]}>
          {label}
        </Text>
        <Text style={[styles.currentFont, { color: colors.fg.muted, fontFamily: fonts.sans.regular, fontSize: typography.caption }]}>
          {currentFont}
        </Text>
      </View>
      <IosIcon name="chevronRight" size={16} color={colors.fg.subtle} />
    </TouchableOpacity>
  );
}

export default function FontsPage() {
  const {
    colors,
    fonts,
    spacing,
    fontSelection,
  } = useTheme();
  const router = useRouter();
  const headerHeight = useHeaderHeight();
  const { t } = useTranslation();

  const currentNormalName = normalFamilies[fontSelection.normal]?.name ?? t('common.default');
  const currentMonoName = monoFamilies[fontSelection.mono]?.name ?? t('common.default');
  const currentDisplayName = displayFamilies[fontSelection.display]?.name ?? t('common.default');

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header title={t('settingsFonts.title')} colors={colors} onBack={() => router.back()} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 18, width: "100%", maxWidth: 680, alignSelf: "center" }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.section,
            {
              backgroundColor: colors.ios.cardBg,
              borderRadius: 14,
              borderCurve: "continuous",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.ios.hairline,
              marginHorizontal: 16,
            },
          ]}
        >
          <FontRow
            label={t('settingsFonts.normalFont')}
            currentFont={currentNormalName}
            onPress={() => router.push("/settings/appearance/fonts/normal")}
          />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <FontRow
            label={t('settingsFonts.codeFont')}
            currentFont={currentMonoName}
            onPress={() => router.push("/settings/appearance/fonts/code")}
          />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <FontRow
            label={t('settingsFonts.displayFont')}
            currentFont={currentDisplayName}
            onPress={() => router.push("/settings/appearance/fonts/display")}
          />
        </View>

        {/* Bottom padding */}
        <View style={{ height: spacing[8] }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    overflow: "hidden",
  },
  fontRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: {
    flexDirection: "column",
    gap: 2,
  },
  rowLabel: {},
  currentFont: {},
  divider: {
    height: 1,
    marginHorizontal: 12,
  },
});
