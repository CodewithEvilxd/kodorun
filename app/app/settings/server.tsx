import Header from "@/components/Header";
import IosIcon from "@/components/IosIcon";
import { useTheme } from "@/contexts/ThemeContext";
import {
  ENV_GATEWAY_URL,
  ENV_MANAGER_URL,
  ENV_SITE_URL,
  SERVER_PRESETS,
  resetServerConfig,
  saveServerConfig,
  useServerConfig,
} from "@/lib/env";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface HealthState {
  status: "idle" | "checking" | "ok" | "error";
  detail: string;
}

export default function ServerSettingsPage() {
  const { colors, fonts, spacing, typography } = useTheme();
  const router = useRouter();
  const serverConfig = useServerConfig();

  const [managerInput, setManagerInput] = useState(serverConfig.managerUrl);
  const [gatewayInput, setGatewayInput] = useState(serverConfig.gatewayUrl);
  const [saving, setSaving] = useState(false);
  const [health, setHealth] = useState<HealthState>({
    status: "idle",
    detail: "Tap Test Connection to verify Manager /health reachability.",
  });

  useEffect(() => {
    setManagerInput(serverConfig.managerUrl);
    setGatewayInput(serverConfig.gatewayUrl);
  }, [serverConfig.managerUrl, serverConfig.gatewayUrl]);

  const validateAndSave = async (nextManager: string, nextGateway: string) => {
    const trimmedManager = nextManager.trim();
    const trimmedGateway = nextGateway.trim();
    if (!trimmedManager || !trimmedGateway) {
      Alert.alert("Invalid Server URL", "Both Manager URL and Gateway WebSocket URL are required.");
      return;
    }

    setSaving(true);
    try {
      const saved = await saveServerConfig({
        managerUrl: trimmedManager,
        gatewayUrl: trimmedGateway,
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setHealth({
        status: "idle",
        detail: `Saved: ${saved.managerUrl}`,
      });
    } catch (error) {
      Alert.alert(
        "Unable to Save",
        error instanceof Error ? error.message : "Could not validate URLs."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleApplyPreset = (preset: { managerUrl: string; gatewayUrl: string }) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setManagerInput(preset.managerUrl);
    setGatewayInput(preset.gatewayUrl);
    void validateAndSave(preset.managerUrl, preset.gatewayUrl);
  };

  const handleReset = async () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const reset = await resetServerConfig();
    setManagerInput(reset.managerUrl);
    setGatewayInput(reset.gatewayUrl);
    setHealth({
      status: "idle",
      detail: "Reset to build .env endpoints.",
    });
  };

  const handleTestHealth = async () => {
    const candidate = managerInput.trim().replace(/\/+$/, "");
    if (!candidate) {
      setHealth({ status: "error", detail: "Enter a Manager URL first." });
      return;
    }

    setHealth({ status: "checking", detail: `Checking ${candidate}/health ...` });
    const started = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${candidate}/health`, {
        method: "GET",
        signal: controller.signal,
      });
      const elapsed = Date.now() - started;
      if (res.ok) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setHealth({
          status: "ok",
          detail: `HTTP ${res.status} OK in ${elapsed} ms`,
        });
      } else {
        setHealth({
          status: "error",
          detail: `Server returned HTTP ${res.status} (${elapsed} ms)`,
        });
      }
    } catch (err) {
      setHealth({
        status: "error",
        detail: err instanceof Error ? err.message : "Unable to reach Manager /health",
      });
    } finally {
      clearTimeout(timer);
    }
  };

  const healthColor =
    health.status === "ok"
      ? colors.ios.green
      : health.status === "error"
        ? colors.ios.red
        : colors.fg.muted;

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <Header title="Relay & Env Server" colors={colors} onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.content}
          contentContainerStyle={{
            paddingTop: 16,
            paddingBottom: spacing[8],
            width: "100%",
            maxWidth: 680,
            alignSelf: "center",
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold }]}>
            QUICK PRESETS
          </Text>
          <View style={[styles.card, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}>
            <TouchableOpacity
              onPress={() => handleApplyPreset(SERVER_PRESETS.cloud)}
              activeOpacity={0.7}
              style={styles.presetRow}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: colors.fg.default, fontFamily: fonts.sans.semibold, fontSize: typography.body }]}>
                  {SERVER_PRESETS.cloud.label}
                </Text>
                <Text numberOfLines={1} style={[styles.rowSub, { color: colors.fg.muted, fontFamily: fonts.mono.regular }]}>
                  {ENV_MANAGER_URL}
                </Text>
              </View>
              {!serverConfig.isCustom ? (
                <IosIcon name="checkCircle" size={18} color={colors.ios.blue} />
              ) : (
                <IosIcon name="chevronRight" size={16} color={colors.fg.subtle} />
              )}
            </TouchableOpacity>
            <View style={[styles.divider, { backgroundColor: colors.ios.hairline }]} />
            <TouchableOpacity
              onPress={() => handleApplyPreset(SERVER_PRESETS.adb)}
              activeOpacity={0.7}
              style={styles.presetRow}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: colors.fg.default, fontFamily: fonts.sans.semibold, fontSize: typography.body }]}>
                  {SERVER_PRESETS.adb.label}
                </Text>
                <Text numberOfLines={1} style={[styles.rowSub, { color: colors.fg.muted, fontFamily: fonts.mono.regular }]}>
                  {SERVER_PRESETS.adb.managerUrl} · {SERVER_PRESETS.adb.gatewayUrl}
                </Text>
              </View>
              {serverConfig.managerUrl === SERVER_PRESETS.adb.managerUrl ? (
                <IosIcon name="checkCircle" size={18} color={colors.ios.green} />
              ) : (
                <IosIcon name="chevronRight" size={16} color={colors.fg.subtle} />
              )}
            </TouchableOpacity>
          </View>

          <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, marginTop: 22 }]}>
            CUSTOM ENDPOINTS (SELF-HOSTED)
          </Text>
          <View style={[styles.card, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline, padding: 14, gap: 12 }]}>
            <View style={{ gap: 5 }}>
              <Text style={[styles.inputLabel, { color: colors.fg.muted, fontFamily: fonts.mono.medium }]}>
                MANAGER CONTROL PLANE URL (HTTP/HTTPS)
              </Text>
              <TextInput
                value={managerInput}
                onChangeText={setManagerInput}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder={ENV_MANAGER_URL}
                placeholderTextColor={colors.fg.subtle}
                style={[
                  styles.inputBox,
                  {
                    color: colors.fg.default,
                    fontFamily: fonts.mono.regular,
                    backgroundColor: colors.ios.pillBg,
                    borderColor: colors.ios.hairline,
                  },
                ]}
              />
            </View>

            <View style={{ gap: 5 }}>
              <Text style={[styles.inputLabel, { color: colors.fg.muted, fontFamily: fonts.mono.medium }]}>
                PROXY GATEWAY URL (WS/WSS)
              </Text>
              <TextInput
                value={gatewayInput}
                onChangeText={setGatewayInput}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder={ENV_GATEWAY_URL}
                placeholderTextColor={colors.fg.subtle}
                style={[
                  styles.inputBox,
                  {
                    color: colors.fg.default,
                    fontFamily: fonts.mono.regular,
                    backgroundColor: colors.ios.pillBg,
                    borderColor: colors.ios.hairline,
                  },
                ]}
              />
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                onPress={() => void validateAndSave(managerInput, gatewayInput)}
                disabled={saving}
                activeOpacity={0.78}
                style={[styles.primaryBtn, { backgroundColor: colors.ios.blue }]}
              >
                <Text style={[styles.primaryBtnText, { fontFamily: fonts.sans.semibold }]}>
                  {saving ? "Saving..." : "Save Endpoints"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => void handleReset()}
                activeOpacity={0.75}
                style={[
                  styles.secondaryBtn,
                  { backgroundColor: colors.ios.pillBg, borderColor: colors.ios.hairline },
                ]}
              >
                <Text style={[styles.secondaryBtnText, { color: colors.fg.default, fontFamily: fonts.sans.medium }]}>
                  Reset
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.healthBox, { backgroundColor: colors.ios.pillBg, borderColor: colors.ios.hairline }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: colors.fg.default, fontFamily: fonts.sans.semibold, fontSize: 12.5 }]}>
                  Connection Check
                </Text>
                <Text style={[styles.healthDetail, { color: healthColor, fontFamily: fonts.mono.regular }]}>
                  {health.detail}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => void handleTestHealth()}
                disabled={health.status === "checking"}
                activeOpacity={0.75}
                style={[styles.testBtn, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]}
              >
                {health.status === "checking" ? (
                  <ActivityIndicator size="small" color={colors.ios.blue} />
                ) : (
                  <Text style={{ color: colors.ios.blue, fontFamily: fonts.sans.semibold, fontSize: 12 }}>
                    Test /health
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <Text style={[styles.sectionHeader, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, marginTop: 22 }]}>
            BUILD ENVIRONMENT
          </Text>
          <View style={[styles.card, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline, padding: 14, gap: 8 }]}>
            <Text style={[styles.metaLine, { color: colors.fg.muted, fontFamily: fonts.mono.regular }]}>
              Website: {ENV_SITE_URL}
            </Text>
            <Text style={[styles.metaLine, { color: colors.fg.muted, fontFamily: fonts.mono.regular }]}>
              Default Manager: {ENV_MANAGER_URL}
            </Text>
            <Text style={[styles.metaLine, { color: colors.fg.muted, fontFamily: fonts.mono.regular }]}>
              Default Gateway: {ENV_GATEWAY_URL}
            </Text>
            <Text style={[styles.metaLine, { color: colors.fg.subtle, fontFamily: fonts.sans.regular, marginTop: 4, lineHeight: 18 }]}>
              Tip: If running Manager & Proxy locally on your PC, connect via USB and run adb reverse tcp:8899 tcp:8899 and adb reverse tcp:3000 tcp:3000, then pick the USB / Local preset above.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  presetRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 14,
  },
  rowTitle: {
    letterSpacing: -0.15,
  },
  rowSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 10.5,
    letterSpacing: 0.4,
  },
  inputBox: {
    borderRadius: 11,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12.5,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    borderRadius: 12,
    borderCurve: "continuous",
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  secondaryBtn: {
    borderRadius: 12,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    fontSize: 13.5,
  },
  healthBox: {
    borderRadius: 12,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  healthDetail: {
    fontSize: 11,
    marginTop: 2,
  },
  testBtn: {
    borderRadius: 9,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  metaLine: {
    fontSize: 11.5,
  },
});
