import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useTheme } from "@/contexts/ThemeContext";
import Header from "@/components/Header";
import IosSwitch from "@/components/IosSwitch";
import { Stack, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface ToggleRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

function ToggleRow({ label, description, value, onValueChange }: ToggleRowProps) {
  const { colors, fonts, spacing, typography } = useTheme();

  return (
    <View style={[styles.row, { paddingVertical: spacing[2], paddingHorizontal: spacing[3] }]}>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: colors.fg.default, fontFamily: fonts.sans.regular, fontSize: typography.body }]}>
          {label}
        </Text>
        {description ? (
          <Text style={[styles.rowDescription, { color: colors.fg.muted, fontFamily: fonts.sans.regular, fontSize: typography.caption }]}>
            {description}
          </Text>
        ) : null}
      </View>
      <IosSwitch
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={label}
      />
    </View>
  );
}

export default function AppSettingsPage() {
  const { colors, fonts, spacing, typography } = useTheme();
  const { settings, updateSetting } = useAppSettings();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header title={t('settingsApp.title')} colors={colors} onBack={() => router.back()} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ width: "100%", maxWidth: 680, alignSelf: "center" }}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, fontSize: 11.5 }]}>
          {t('settingsApp.display').toUpperCase()}
        </Text>
        <View
          style={[
            styles.section,
            {
              backgroundColor: colors.ios.cardBg,
              borderRadius: 14,
              borderCurve: "continuous",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.ios.hairline,
            },
          ]}
        >
          <ToggleRow
            label={t('settingsApp.keepAwake')}
            description={t('settingsApp.preventAutoLock')}
            value={settings.keepAwakeEnabled}
            onValueChange={(value) => {
              void updateSetting("keepAwakeEnabled", value);
            }}
          />
        </View>

        <View style={{ height: spacing[8] }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  sectionHeader: {
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  section: {
    marginHorizontal: 12,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowText: {
    flex: 1,
    marginRight: 12,
  },
  rowLabel: {},
  rowDescription: {
    marginTop: 2,
  },
});
