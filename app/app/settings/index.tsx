import { useTheme } from "@/contexts/ThemeContext";
import Header from "@/components/Header";
import IosIcon, { IosIconBadge, IosIconName } from "@/components/IosIcon";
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

interface SettingsRowProps {
  iconName: IosIconName;
  badgeColor: string;
  label: string;
  onPress: () => void;
}

function SettingsRow({ iconName, badgeColor, label, onPress }: SettingsRowProps) {
  const { colors, fonts, typography } = useTheme();

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={0.65}
    >
      <IosIconBadge
        name={iconName}
        badgeColor={badgeColor}
        size={30}
        iconSize={16.5}
        borderRadius={8}
        filled
      />
      <Text
        style={[
          styles.rowLabel,
          { color: colors.fg.default, fontFamily: fonts.sans.medium, fontSize: typography.body },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      <IosIcon name="chevronRight" size={16} color={colors.fg.subtle} />
    </TouchableOpacity>
  );
}

function InsetDivider({ color }: { color: string }) {
  return <View style={[styles.divider, { backgroundColor: color }]} />;
}

export default function SettingsPage() {
  const { colors, fonts, spacing } = useTheme();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header title={t('settings.title')} colors={colors} onBack={() => router.back()} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{
          paddingTop: 14,
          paddingBottom: spacing[8],
          width: "100%",
          maxWidth: 680,
          alignSelf: "center",
        }}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold }]}>
          {t('settings.appearance')}
        </Text>
        <View style={[styles.section, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}>
          <SettingsRow
            iconName="appearance"
            badgeColor={colors.ios.pink}
            label={t('settings.theme')}
            onPress={() => router.push("/settings/appearance/theme" as any)}
          />
          <InsetDivider color={colors.ios.hairline} />
          <SettingsRow
            iconName="fonts"
            badgeColor={colors.ios.blue}
            label={t('settings.fonts')}
            onPress={() => router.push("/settings/appearance/fonts" as any)}
          />
          <InsetDivider color={colors.ios.hairline} />
          <SettingsRow
            iconName="bottomBar"
            badgeColor={colors.ios.orange}
            label={t('bottomBar.title')}
            onPress={() => router.push("/settings/bottom-bar" as any)}
          />
          <InsetDivider color={colors.ios.hairline} />
          <SettingsRow
            iconName="language"
            badgeColor={colors.ios.teal}
            label={t('settings.languageOption')}
            onPress={() => router.push("/settings/language" as any)}
          />
        </View>

        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, marginTop: 22 }]}>
          {t('settings.ai')} & {t('settings.editor')}
        </Text>
        <View style={[styles.section, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}>
          <SettingsRow
            iconName="ai"
            badgeColor={colors.ios.blue}
            label={t('settings.aiSettings')}
            onPress={() => router.push("/settings/ai" as any)}
          />
          <InsetDivider color={colors.ios.hairline} />
          <SettingsRow
            iconName="code"
            badgeColor={colors.ios.teal}
            label={t('settings.editorSettings')}
            onPress={() => router.push("/settings/editor" as any)}
          />
        </View>

        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, marginTop: 22 }]}>
          {t('settings.app')}
        </Text>
        <View style={[styles.section, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}>
          <SettingsRow
            iconName="settings"
            badgeColor={colors.ios.gray}
            label={t('settings.appSettings')}
            onPress={() => router.push("/settings/app" as any)}
          />
          <InsetDivider color={colors.ios.hairline} />
          <SettingsRow
            iconName="wifi"
            badgeColor={colors.ios.indigo}
            label="Relay Server & Env"
            onPress={() => router.push("/settings/server" as any)}
          />
          <InsetDivider color={colors.ios.hairline} />
          <SettingsRow
            iconName="help"
            badgeColor={colors.ios.blue}
            label="How to Use Guide"
            onPress={() => router.push("/help" as any)}
          />
          <InsetDivider color={colors.ios.hairline} />
          <SettingsRow
            iconName="storage"
            badgeColor={colors.ios.green}
            label={t('storage.title')}
            onPress={() => router.push("/settings/storage" as any)}
          />
          <InsetDivider color={colors.ios.hairline} />
          <SettingsRow
            iconName="brainrot"
            badgeColor={colors.ios.red}
            label={t('settings.brainrot')}
            onPress={() => router.push("/settings/brainrot" as any)}
          />
        </View>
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
    fontSize: 11.5,
    letterSpacing: 0.5,
    paddingHorizontal: 22,
    paddingBottom: 7,
  },
  section: {
    marginHorizontal: 16,
    borderRadius: 14,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowLabel: {
    flex: 1,
    marginLeft: 13,
    marginRight: 8,
    fontWeight: "500",
    letterSpacing: -0.15,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 57,
  },
});
