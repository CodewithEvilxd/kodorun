import { useAppSettings } from "@/contexts/AppSettingsContext";
import { useTheme } from "@/contexts/ThemeContext";
import Header, { useHeaderHeight } from "@/components/Header";
import IosIcon from "@/components/IosIcon";
import IosSwitch from "@/components/IosSwitch";
import { Stack, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface SourceOptionRowProps {
  label: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}

function SourceOptionRow({
  label,
  description,
  selected,
  onPress,
}: SourceOptionRowProps) {
  const { colors, fonts, spacing, radius, typography } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.optionRow, { paddingVertical: spacing[2], paddingHorizontal: spacing[3] }]}
    >
      <View style={styles.optionText}>
        <Text style={[styles.optionLabel, { color: colors.fg.default, fontFamily: fonts.sans.regular, fontSize: typography.body }]}>
          {label}
        </Text>
        <Text style={[styles.optionDescription, { color: colors.fg.muted, fontFamily: fonts.sans.regular, fontSize: typography.caption }]}>
          {description}
        </Text>
      </View>
      <View
        style={[
          styles.optionIndicator,
          {
            borderRadius: radius.full,
            borderColor: selected ? colors.ios.blue : colors.ios.hairline,
            backgroundColor: selected ? colors.ios.blue : "transparent",
          },
        ]}
      >
        {selected ? <IosIcon name="check" size={13} color="#ffffff" /> : null}
      </View>
    </TouchableOpacity>
  );
}

interface ToggleRowProps {
  label: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

function ToggleRow({
  label,
  description,
  value,
  onValueChange,
}: ToggleRowProps) {
  const { colors, fonts, spacing, typography } = useTheme();

  return (
    <View style={[styles.optionRow, { paddingVertical: spacing[2], paddingHorizontal: spacing[3] }]}>
      <View style={styles.optionText}>
        <Text style={[styles.optionLabel, { color: colors.fg.default, fontFamily: fonts.sans.regular, fontSize: typography.body }]}>
          {label}
        </Text>
        <Text style={[styles.optionDescription, { color: colors.fg.muted, fontFamily: fonts.sans.regular, fontSize: typography.caption }]}>
          {description}
        </Text>
      </View>
      <IosSwitch
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={label}
      />
    </View>
  );
}

export default function BrainrotSettingsPage() {
  const { colors, fonts, spacing, typography } = useTheme();
  const { settings, updateSetting } = useAppSettings();
  const router = useRouter();
  const { t } = useTranslation();
  const needsWebviewLoginNotice =
    settings.brainrotSource === "instagram"
    || settings.brainrotSource === "x"
    || settings.brainrotSource === "tiktok";

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header title={t('settingsBrainrot.title')} colors={colors} onBack={() => router.back()} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingTop: 18, width: "100%", maxWidth: 680, alignSelf: "center" }}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, fontSize: 11.5 }]}>
          {t('settingsBrainrot.source').toUpperCase()}
        </Text>
        <View style={[styles.section, { backgroundColor: colors.ios.cardBg, borderRadius: 14, borderCurve: "continuous", borderWidth: StyleSheet.hairlineWidth, borderColor: colors.ios.hairline }]}>
          <SourceOptionRow
            label={t('settingsBrainrot.youtube')}
            description={t('settingsBrainrot.youtubeDesc')}
            selected={settings.brainrotSource === "youtube"}
            onPress={() => {
              void updateSetting("brainrotSource", "youtube");
            }}
          />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <SourceOptionRow
            label={t('settingsBrainrot.instagram')}
            description={t('settingsBrainrot.instagramDesc')}
            selected={settings.brainrotSource === "instagram"}
            onPress={() => {
              void updateSetting("brainrotSource", "instagram");
            }}
          />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <SourceOptionRow
            label={t('settingsBrainrot.xcom')}
            description={t('settingsBrainrot.xcomDesc')}
            selected={settings.brainrotSource === "x"}
            onPress={() => {
              void updateSetting("brainrotSource", "x");
            }}
          />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <SourceOptionRow
            label={t('settingsBrainrot.tiktok')}
            description={t('settingsBrainrot.tiktokDesc')}
            selected={settings.brainrotSource === "tiktok"}
            onPress={() => {
              void updateSetting("brainrotSource", "tiktok");
            }}
          />
          {needsWebviewLoginNotice ? (
            <View
              style={[
                styles.inlineNote,
                {
                  borderTopColor: colors.ios.hairline,
                },
              ]}
            >
              <Text style={[styles.noteText, { color: colors.fg.muted, fontFamily: fonts.sans.regular, fontSize: typography.caption }]}>
                {t('settingsBrainrot.webviewLogin')}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, fontSize: 11.5, marginTop: 18 }]}>
          {t('settingsBrainrot.integration').toUpperCase()}
        </Text>
        <View style={[styles.section, { backgroundColor: colors.ios.cardBg, borderRadius: 14, borderCurve: "continuous", borderWidth: StyleSheet.hairlineWidth, borderColor: colors.ios.hairline }]}>
          <ToggleRow
            label={t('settingsBrainrot.aiChatIntegration')}
            description={t('settingsBrainrot.aiChatIntegrationDesc')}
            value={settings.brainrotAiChatIntegration}
            onValueChange={(value) => {
              void updateSetting("brainrotAiChatIntegration", value);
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
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  optionText: {
    flex: 1,
  },
  optionLabel: {},
  optionDescription: { marginTop: 2 },
  optionIndicator: {
    width: 24,
    height: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: 1,
    marginHorizontal: 12,
  },
  inlineNote: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
  noteText: { lineHeight: 19 },
});
