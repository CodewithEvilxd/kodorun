import { useTheme } from "@/contexts/ThemeContext";
import Header from "@/components/Header";
import IosIcon from "@/components/IosIcon";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n, { LANGUAGE_KEY, SUPPORTED_LANGUAGES, SupportedLanguage } from "@/lib/i18n";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function LanguagePage() {
  const { colors, fonts, spacing, typography } = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [selected, setSelected] = useState<SupportedLanguage>(i18n.language as SupportedLanguage);

  const handleSelect = async (lang: SupportedLanguage) => {
    setSelected(lang);
    await AsyncStorage.setItem(LANGUAGE_KEY, lang);
    await i18n.changeLanguage(lang);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg }]}>
      <Header title={t('language.title')} colors={colors} onBack={() => router.back()} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingTop: 18, paddingBottom: spacing[8], width: "100%", maxWidth: 680, alignSelf: "center" }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.ios.cardBg,
              borderColor: colors.ios.hairline,
            },
          ]}
        >
          {SUPPORTED_LANGUAGES.map((lang, idx) => {
            const isSelected = selected === lang;
            return (
              <View key={lang}>
                {idx > 0 ? (
                  <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
                ) : null}
                <TouchableOpacity
                  onPress={() => handleSelect(lang)}
                  activeOpacity={0.65}
                  style={styles.row}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontSize: typography.body,
                      fontFamily: isSelected ? fonts.sans.medium : fonts.sans.regular,
                      color: colors.fg.default,
                    }}
                  >
                    {t(`language.${lang}`)}
                  </Text>
                  {isSelected ? <IosIcon name="check" size={18} color={colors.ios.blue} /> : null}
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: {
    borderRadius: 14,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
});
