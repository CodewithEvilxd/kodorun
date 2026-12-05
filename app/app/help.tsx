import { useTheme } from "@/contexts/ThemeContext";
import Header from "@/components/Header";
import IosIcon from "@/components/IosIcon";
import { getGithubUrl, getSiteUrl, useServerConfig } from "@/lib/env";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import * as WebBrowser from "expo-web-browser";
import { Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";

interface FaqItemProps {
  question: string;
  answer: string;
}

interface LinkRowProps {
  label: string;
  url: string;
}

function CopySnippet({ command }: { command: string }) {
  const { colors, fonts } = useTheme();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const Clipboard = await import("expo-clipboard");
    await Clipboard.setStringAsync(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <Pressable
      onPress={() => void handleCopy()}
      style={({ pressed }) => [
        styles.commandPill,
        {
          backgroundColor: colors.ios.pillBg,
          borderColor: colors.ios.hairline,
          opacity: pressed ? 0.65 : 1,
        },
      ]}
    >
      <IosIcon name="terminal" size={14} color={colors.ios.blue} />
      <Text style={{ flex: 1, color: colors.fg.default, fontFamily: fonts.mono.regular, fontSize: 12 }}>
        {command}
      </Text>
      <IosIcon name={copied ? "check" : "copy"} size={14} color={copied ? colors.ios.green : colors.fg.muted} />
    </Pressable>
  );
}

function FaqItem({ question, answer }: FaqItemProps) {
  const { colors, fonts, typography } = useTheme();

  return (
    <View style={styles.faqItem}>
      <Text style={[styles.faqQuestion, { color: colors.fg.default, fontFamily: fonts.sans.semibold, fontSize: typography.body }]}>
        {question}
      </Text>
      <Text style={[styles.faqAnswer, { color: colors.fg.muted, fontFamily: fonts.sans.regular, fontSize: typography.caption }]}>
        {answer}
      </Text>
    </View>
  );
}

function LinkRow({ label, url }: LinkRowProps) {
  const { colors, fonts, typography } = useTheme();

  const handleOpen = () => {
    void WebBrowser.openBrowserAsync(url);
  };

  return (
    <TouchableOpacity
      onPress={handleOpen}
      activeOpacity={0.65}
      style={styles.linkRow}
    >
      <Text style={[styles.linkLabel, { color: colors.fg.default, fontFamily: fonts.sans.medium, fontSize: typography.body }]}>
        {label}
      </Text>
      <IosIcon name="external" size={16} color={colors.ios.blue} />
    </TouchableOpacity>
  );
}

export default function HelpPage() {
  const { colors, fonts, spacing } = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const serverConfig = useServerConfig();

  const usageSteps = [
    {
      num: "01",
      title: "Open terminal on your computer",
      body: "Navigate to any project folder you want to inspect, edit, or run AI agents inside.",
      command: "cd ~/your-project",
    },
    {
      num: "02",
      title: "Start the encrypted Host CLI bridge",
      body: "Run the KodoRun CLI once to generate your pairing QR code and 6-character code (add -n for a fresh code).",
      command: "npx kodorun-cli",
    },
    {
      num: "03",
      title: "Pair from your phone",
      body: "Tap Scan QR or Enter Code on the Home screen. Both devices complete an X25519 + XChaCha20-Poly1305 handshake.",
    },
    {
      num: "04",
      title: "Code with AI, Terminal & Editor",
      body: "Use bottom workspace tabs for AI agents (Claude Code, Codex, Cursor, Gemini), 24fps Rust PTY terminal, CodeMirror editor, Git diffs, and localhost port preview.",
    },
    {
      num: "05",
      title: "Resume anytime or self-host relay",
      body: "Tap saved hosts under Recent Workspaces to reconnect instantly, or configure a private Manager & Proxy endpoint below.",
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg }]}>
      <Header title={t('help.title')} colors={colors} onBack={() => router.back()} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{
          paddingTop: 18,
          paddingBottom: spacing[8],
          width: "100%",
          maxWidth: 680,
          alignSelf: "center",
        }}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold }]}>
          HOW TO USE KODORUN (STEP BY STEP)
        </Text>
        <View style={[styles.card, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}>
          {usageSteps.map((step, index) => (
            <View key={step.num}>
              {index > 0 ? (
                <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
              ) : null}
              <View style={styles.stepItem}>
                <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 11 }}>
                  <View style={[styles.stepBadge, { backgroundColor: colors.ios.blue + "18" }]}>
                    <Text style={{ color: colors.ios.blue, fontFamily: fonts.mono.bold, fontSize: 11.5 }}>
                      {step.num}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.faqQuestion, { color: colors.fg.default, fontFamily: fonts.sans.semibold }]}>
                      {step.title}
                    </Text>
                    <Text style={[styles.faqAnswer, { color: colors.fg.muted, fontFamily: fonts.sans.regular }]}>
                      {step.body}
                    </Text>
                  </View>
                </View>
                {step.command ? <CopySnippet command={step.command} /> : null}
              </View>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, marginTop: 22 }]}>
          RELAY SERVER & ENVIRONMENT
        </Text>
        <View style={[styles.card, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}>
          <TouchableOpacity
            onPress={() => router.push("/settings/server" as any)}
            activeOpacity={0.65}
            style={styles.linkRow}
          >
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={[styles.linkLabel, { color: colors.fg.default, fontFamily: fonts.sans.medium }]}>
                Configure Manager &amp; Proxy Server
              </Text>
              <Text numberOfLines={1} style={{ color: colors.fg.subtle, fontFamily: fonts.mono.regular, fontSize: 11.5, marginTop: 2 }}>
                {serverConfig.managerUrl}
              </Text>
            </View>
            <IosIcon name="chevronRight" size={16} color={colors.fg.subtle} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, marginTop: 22 }]}>
          {t('help.troubleshooting').toUpperCase()}
        </Text>
        <View style={[styles.card, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}>
          <FaqItem
            question={t('help.question3')}
            answer="Grant camera access in your phone Settings -> Apps -> KodoRun -> Permissions, and ensure the full QR code is lit and framed."
          />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <FaqItem question={t('help.question4')} answer={t('help.answer4')} />
        </View>

        <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, marginTop: 22 }]}>
          {t('help.links').toUpperCase()}
        </Text>
        <View style={[styles.card, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}>
          <LinkRow label="Setup Guide & APK Downloads" url={getSiteUrl("/install#step-by-step")} />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <LinkRow label="Architecture & Docs" url={getSiteUrl("/docs")} />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <LinkRow label={t('help.terms')} url={getSiteUrl("/terms")} />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <LinkRow label={t('help.policy')} url={getSiteUrl("/privacy")} />
          <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
          <LinkRow label={t('help.github')} url={getGithubUrl()} />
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
  card: {
    marginHorizontal: 16,
    borderRadius: 14,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  stepItem: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  commandPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 10,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  faqItem: {
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  faqQuestion: {
    fontSize: 14,
    marginBottom: 4,
    letterSpacing: -0.15,
  },
  faqAnswer: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  linkLabel: {
    fontSize: 14,
    letterSpacing: -0.15,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
});
