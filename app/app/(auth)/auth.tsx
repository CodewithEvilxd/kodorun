import { useTheme } from "@/contexts/ThemeContext";
import Constants from "expo-constants";
import { useTranslation } from "react-i18next";
import { PairedSession, useConnection } from "@/contexts/ConnectionContext";
import { logger } from "@/lib/logger";
import InfoSheet from "@/components/InfoSheet";
import IosIcon from "@/components/IosIcon";
import { Codex, OpenCode, ClaudeCode, Gemini } from "@lobehub/icons-rn";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import { Loader2 } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, BackHandler, Dimensions, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { Easing, cancelAnimation, runOnJS, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from "react-native-reanimated";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { getSiteUrl, ENV_UPDATE_CHECK_URL, useServerConfig } from "@/lib/env";
import KodoRunLogo from "@/components/KodoRunLogo";

const TABLET_BREAKPOINT = 768;
const TERMS_URL = getSiteUrl("/terms");
const PRIVACY_URL = getSiteUrl("/privacy");
const APP_VERSION = Constants.expoConfig?.version || "1.0.8";
const UPDATE_CHECK_URL = ENV_UPDATE_CHECK_URL;
const { height: SCREEN_HEIGHT } = Dimensions.get("window");

type UpdateCheckResponse = {
  updateNeeded: true;
  ios: string;
  android: string;
};

function isUpdateCheckResponse(value: unknown): value is UpdateCheckResponse {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.updateNeeded === true &&
    typeof candidate.ios === "string" &&
    typeof candidate.android === "string"
  );
}

function formatWorkspaceLabel(root: string): string {
  const clean = (root.startsWith("/") ? root.slice(1) : root).replace(/\\/g, "/").replace(/\/+$/, "");
  const parts = clean.split("/").filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[parts.length - 2]} / ${parts[parts.length - 1]}`;
  }
  return parts[parts.length - 1] || clean;
}

function getPreferredUpdateUrl(update: UpdateCheckResponse): string {
  if (Platform.OS === "ios") return update.ios;
  if (Platform.OS === "android") return update.android;
  return update.android;
}

function SessionActionsSheet({
  visible,
  session,
  colors,
  fonts,
  radius,
  onOpen,
  onDelete,
  onClose,
}: {
  visible: boolean;
  session: PairedSession | null;
  colors: any;
  fonts: any;
  radius: any;
  onOpen: (session: PairedSession) => void;
  onDelete: (session: PairedSession) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const backdropOpacity = useSharedValue(0);
  const sheetTranslateY = useSharedValue(SCREEN_HEIGHT);

  const hideModal = useCallback(() => setModalVisible(false), []);

  useEffect(() => {
    if (visible) {
      setModalVisible(true);
      backdropOpacity.value = 0;
      sheetTranslateY.value = SCREEN_HEIGHT;
      backdropOpacity.value = withTiming(1, {
        duration: 210,
        easing: Easing.out(Easing.cubic),
      });
      sheetTranslateY.value = withSpring(0, {
        damping: 25,
        stiffness: 320,
        mass: 0.78,
      });
    } else if (modalVisible) {
      backdropOpacity.value = withTiming(0, {
        duration: 180,
        easing: Easing.out(Easing.cubic),
      });
      sheetTranslateY.value = withTiming(
        SCREEN_HEIGHT,
        {
          duration: 210,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          if (finished) runOnJS(hideModal)();
        }
      );
    }
  }, [visible, modalVisible, backdropOpacity, hideModal, sheetTranslateY]);

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));
  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  if (!modalVisible || !session) return null;

  return (
    <Modal transparent animationType="none" visible onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <Animated.View style={[styles.sheetBackdrop, backdropAnimatedStyle]} pointerEvents="box-none">
            <Pressable style={{ flex: 1 }} onPress={onClose} />
          </Animated.View>
          <Animated.View
            style={[
              styles.sheetContainer,
              {
                backgroundColor: colors.ios.cardBg,
                borderColor: colors.ios.hairline,
                borderWidth: StyleSheet.hairlineWidth,
                borderRadius: 28,
                borderCurve: "continuous",
                marginBottom: Math.max(insets.bottom + 8, 16),
              },
              sheetAnimatedStyle,
            ]}
          >
            <View style={styles.sheetHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sheetTitle, { color: colors.fg.default, fontFamily: fonts.sans.semibold }]}>
                  {session.hostname}
                </Text>
                <Text style={[styles.sheetSubtitle, { color: colors.fg.muted, fontFamily: fonts.sans.regular }]} numberOfLines={1}>
                  {session.root}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onClose();
                }}
                activeOpacity={0.7}
                style={[styles.sheetCloseButton, { backgroundColor: colors.ios.pillBg }]}
              >
                <IosIcon name="close" size={15} color={colors.fg.muted} />
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.sheetActions,
                {
                  backgroundColor: colors.bg.base + "55",
                  borderRadius: 16,
                  borderCurve: "continuous",
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: colors.ios.hairline,
                  marginHorizontal: 14,
                  marginBottom: 16,
                  paddingHorizontal: 0,
                  paddingBottom: 0,
                  overflow: "hidden",
                },
              ]}
            >
              <TouchableOpacity
                onPress={() => onOpen(session)}
                activeOpacity={0.7}
                style={styles.sheetRow}
              >
                <IosIcon name="external" size={17} color={colors.ios.blue} />
                <Text style={[styles.sheetRowLabel, { color: colors.fg.default, fontFamily: fonts.sans.medium, flex: 1 }]}>
                  {t('auth.openAction')}
                </Text>
                <IosIcon name="chevronRight" size={15} color={colors.fg.subtle} />
              </TouchableOpacity>
              <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.ios.hairline, marginLeft: 44 }} />
              <TouchableOpacity
                onPress={() => onDelete(session)}
                activeOpacity={0.7}
                style={styles.sheetRow}
              >
                <IosIcon name="trash" size={17} color={colors.ios.red} />
                <Text style={[styles.sheetDeleteLabel, { color: colors.ios.red, fontFamily: fonts.sans.medium, flex: 1 }]}>
                  {t('auth.deleteAction')}
                </Text>
                <IosIcon name="chevronRight" size={15} color={colors.ios.red} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

function PastSessionsSheet({
  visible,
  sessions,
  colors,
  fonts,
  onOpen,
  onDelete,
  onClose,
}: {
  visible: boolean;
  sessions: PairedSession[];
  colors: any;
  fonts: any;
  onOpen: (session: PairedSession) => void;
  onDelete: (session: PairedSession) => void;
  onClose: () => void;
}) {
  const { typography } = useTheme();
  const { t } = useTranslation();

  return (
    <InfoSheet
      visible={visible}
      onClose={onClose}
      title={t('auth.pastSessionsSheetTitle')}
      description={t('auth.pastSessionsSheetDesc')}
    >
      {sessions.length === 0 ? (
        <View style={pastSessionsSheetStyles.emptyContainer}>
          <MaterialCommunityIcons
            name="clock-alert-outline"
            size={36}
            color={colors.fg.muted}
            style={{ marginBottom: 12, opacity: 0.5 }}
          />
          <Text
            style={[
              pastSessionsSheetStyles.emptyText,
              { color: colors.fg.muted, fontFamily: fonts.sans.regular },
            ]}
          >
            {t('auth.noPastSessions')}
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <View
            style={{
              backgroundColor: colors.bg.base + "55",
              borderRadius: 16,
              borderCurve: "continuous",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.ios.hairline,
              overflow: "hidden",
            }}
          >
            {sessions.map((session, idx) => (
              <View key={session.sessionPassword}>
                {idx > 0 ? (
                  <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.ios.hairline, marginLeft: 56 }} />
                ) : null}
                <TouchableOpacity
                  onPress={() => onOpen(session)}
                  onLongPress={() => onDelete(session)}
                  delayLongPress={250}
                  activeOpacity={0.68}
                  style={pastSessionsSheetStyles.sessionRow}
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9,
                      borderCurve: "continuous",
                      backgroundColor: colors.ios.navTrackBg,
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: colors.ios.hairline,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <IosIcon name="terminal" size={16} color={colors.ios.blue} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={[pastSessionsSheetStyles.sessionHostname, { color: colors.fg.default, fontFamily: fonts.sans.semibold, fontSize: typography.body }]}>
                      {session.hostname}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 }}>
                      <IosIcon name="folder" size={11} color={colors.fg.subtle} filled />
                      <Text
                        numberOfLines={1}
                        style={[
                          pastSessionsSheetStyles.sessionRoot,
                          { color: colors.fg.muted, fontFamily: fonts.sans.regular, flex: 1, fontSize: typography.caption },
                        ]}
                      >
                        {session.root.startsWith("/") ? session.root.slice(1) : session.root}
                      </Text>
                    </View>
                  </View>
                  <IosIcon name="chevronRight" size={16} color={colors.fg.subtle} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </InfoSheet>
  );
}

export default function Auth() {
  const { colors, fonts, radius, isDark } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const ctaRadius = 16;
  const router = useRouter();
  const serverConfig = useServerConfig();
  const { getPairedSessions, removePairedSession, resumeSession, revokePairedSession, status, capabilities, disconnect } = useConnection();
  const { width } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT;
  const [pairedSessions, setPairedSessions] = useState<PairedSession[]>([]);
  const [isContinuing, setIsContinuing] = useState(false);
  const [connectingHostname, setConnectingHostname] = useState<string | null>(null);
  const [showPastSessionsSheet, setShowPastSessionsSheet] = useState(false);
  const [selectedActionSession, setSelectedActionSession] = useState<PairedSession | null>(null);
  const [availableUpdate, setAvailableUpdate] = useState<UpdateCheckResponse | null>(null);
  const cancelledContinueRef = useRef(false);
  const connectingSpinner = useSharedValue(0);
  const connectingSpinnerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${connectingSpinner.value}deg` }],
  }));

  useEffect(() => {
    if (isContinuing) {
      connectingSpinner.value = 0;
      connectingSpinner.value = withRepeat(
        withTiming(360, {
          duration: 900,
          easing: Easing.linear,
        }),
        -1,
        false
      );
      return;
    }

    cancelAnimation(connectingSpinner);
    connectingSpinner.value = 0;
  }, [isContinuing, connectingSpinner]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android") return;
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        BackHandler.exitApp();
        return true;
      });
      return () => sub.remove();
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void (async () => {
        const paired = await getPairedSessions();
        logger.info("auth", "loaded past sessions for auth screen", {
          count: paired.length,
          hosts: paired.map((session) => session.hostname),
          roots: paired.map((session) => session.root),
        });
        if (!cancelled) {
          setPairedSessions(paired);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [getPairedSessions])
  );

  const openExternalUrl = useCallback(async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        Alert.alert(t('auth.unableOpenLinkTitle'), t('auth.unableOpenLinkDesc'));
        return;
      }
      await Linking.openURL(url);
    } catch {
      Alert.alert(t('auth.unableOpenLinkTitle'), t('auth.unableOpenLinkDesc'));
    }
  }, []);

  useEffect(() => {
    if (!UPDATE_CHECK_URL) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    void (async () => {
      try {
        const response = await fetch(UPDATE_CHECK_URL, {
          method: "GET",
          signal: controller.signal,
        });
        if (!response.ok || response.status !== 200) return;
        const payload: unknown = await response.json();
        if (!isUpdateCheckResponse(payload)) return;
        setAvailableUpdate(payload);
      } catch {
        // Ignore update check failures and timeouts.
      } finally {
        clearTimeout(timeout);
      }
    })();

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (status === "connected" && capabilities) {
      logger.info("auth", "connection ready; routing to workspace", {
        rootDir: capabilities.rootDir,
        hostname: capabilities.hostname,
      });
      setIsContinuing(false);
      setConnectingHostname(null);
      router.replace("/workspace");
    }
  }, [status, capabilities, router]);

  const handlePairedSession = useCallback(async (session: PairedSession) => {
    if (isContinuing) return;
    cancelledContinueRef.current = false;
    setIsContinuing(true);
    setConnectingHostname(session.hostname);
    try {
      await resumeSession(session);
    } catch (error) {
      if (cancelledContinueRef.current) return;
      const message = error instanceof Error ? error.message : String(error);
      const isExpiredSession = /invalid stored session|failed \(404\)|expired|revoked|password revoked|connection closed during setup|session unavailable/i.test(message);
      logger.error("auth", "resume paired session failed", {
        error: message,
        hostname: session.hostname,
        root: session.root,
        isExpiredSession,
      });
      if (isExpiredSession) {
        await removePairedSession(session.sessionPassword);
        setPairedSessions((current) => current.filter((entry) => entry.sessionPassword !== session.sessionPassword));
        Alert.alert(t('auth.sessionUnavailableTitle'), t('auth.sessionUnavailableDesc'));
      } else {
        Alert.alert(t('auth.unableConnectTitle'), t('auth.unableConnectDesc'));
      }
    } finally {
      setIsContinuing(false);
      setConnectingHostname(null);
    }
  }, [isContinuing, removePairedSession, resumeSession]);

  const handleCancelContinue = useCallback(() => {
    if (!isContinuing) return;
    cancelledContinueRef.current = true;
    setIsContinuing(false);
    setConnectingHostname(null);
    disconnect();
  }, [disconnect, isContinuing]);

  const handleDeleteSession = useCallback(async (session: PairedSession) => {
    try {
      await revokePairedSession(session.sessionPassword);
      await removePairedSession(session.sessionPassword);
      setPairedSessions((current) => current.filter((entry) => entry.sessionPassword !== session.sessionPassword));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not delete saved session.";
      Alert.alert(t('auth.unableDeleteTitle'), message);
    }
  }, [removePairedSession, revokePairedSession]);


  const handleSessionPress = useCallback((session: PairedSession) => {
    setShowPastSessionsSheet(false);
    setSelectedActionSession(session);
  }, []);

  const handleSessionLongPress = useCallback((session: PairedSession) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowPastSessionsSheet(false);
    setSelectedActionSession(session);
  }, []);

  useEffect(() => {
    logger.info("auth", "rendering past sessions list", {
      count: pairedSessions.length,
      hosts: pairedSessions.map((session) => session.hostname),
      roots: pairedSessions.map((session) => session.root),
    });
  }, [pairedSessions]);



  const uniqueRecentSessions = pairedSessions.filter((session, index, list) =>
    list.findIndex((other) => other.hostname === session.hostname && other.root === session.root) === index
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg, paddingTop: insets.top }]}>
      {availableUpdate ? (
        <View
          style={[
            styles.updateBannerOverlay,
            {
              backgroundColor: colors.bg.base,
            },
          ]}
        >
          <Text style={[styles.updateBannerTitle, { color: colors.fg.default, fontFamily: fonts.sans.semibold }]}>
            {t('auth.updateTitle')}
          </Text>
          <TouchableOpacity
            onPress={() => openExternalUrl(getPreferredUpdateUrl(availableUpdate))}
            activeOpacity={0.75}
            style={[
              styles.updateBannerButton,
              {
                backgroundColor: colors.fg.default,
                borderRadius: ctaRadius,
              },
            ]}
          >
            <Text style={[styles.updateBannerButtonText, { color: colors.bg.base, fontFamily: fonts.sans.semibold }]}>
              {t('auth.updateButton')}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
      <View style={[styles.page, isTablet && styles.pageTablet, { paddingBottom: Math.max(insets.bottom + 8, 20) }]}>
        <ScrollView
          style={{ flex: 1, width: "100%" }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Clean Apple Masthead */}
          <View style={styles.masthead}>
            <KodoRunLogo size={isTablet ? 64 : 54} isDark={isDark} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={[styles.appName, { color: colors.fg.default, fontFamily: fonts.sans.bold }]}>
                  {t('auth.appName')}
                </Text>
                <View style={{ backgroundColor: colors.ios.pillBg, borderColor: colors.ios.hairline, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999 }}>
                  <Text style={{ fontSize: 10.5, color: colors.fg.muted, fontFamily: fonts.mono.medium }}>
                    {`v${APP_VERSION}`}
                  </Text>
                </View>
              </View>
              <Text style={[styles.tagline, { color: colors.fg.muted, fontFamily: fonts.sans.regular }]}>
                {t('auth.tagline')}
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/help");
                }}
                accessibilityLabel="How to use guide"
                activeOpacity={0.75}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  borderCurve: "continuous",
                  backgroundColor: colors.ios.cardBg,
                  borderColor: colors.ios.glassBorder,
                  borderWidth: StyleSheet.hairlineWidth,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IosIcon name="help" size={18} color={colors.ios.blue} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/settings" as any);
                }}
                accessibilityLabel="App and relay server settings"
                activeOpacity={0.75}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  borderCurve: "continuous",
                  backgroundColor: colors.ios.cardBg,
                  borderColor: colors.ios.glassBorder,
                  borderWidth: StyleSheet.hairlineWidth,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IosIcon name="settings" size={18} color={colors.fg.default} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Connect Card */}
          <View
            style={[
              styles.connectGlassCard,
              {
                backgroundColor: colors.ios.cardBg,
                borderColor: colors.ios.glassBorder,
                borderTopColor: colors.ios.glassHighlight,
              },
            ]}
          >
            <View style={styles.connectCardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.connectCardTitle, { color: colors.fg.default, fontFamily: fonts.sans.bold }]}>
                  Pair Your Desktop CLI
                </Text>
                <Text style={[styles.connectCardSub, { color: colors.fg.muted, fontFamily: fonts.sans.regular }]}>
                  Scan QR code or type session code to launch AI, terminal, editor & git.
                </Text>
              </View>
            </View>

            <View style={styles.connectButtonRow}>
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/kodorun-connect");
                }}
                activeOpacity={0.78}
                style={[styles.primaryScanDock, { backgroundColor: colors.ios.blue, borderRadius: 15, borderCurve: "continuous" }]}
              >
                <IosIcon name="scan" size={18} color="#FFFFFF" />
                <Text style={[styles.btnText, { color: "#FFFFFF", fontFamily: fonts.sans.semibold }]} numberOfLines={1}>
                  Scan QR
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/kodorun-connect?mode=code" as any);
                }}
                activeOpacity={0.75}
                style={[
                  styles.enterCodePill,
                  {
                    backgroundColor: colors.ios.pillBg,
                    borderColor: colors.ios.hairline,
                  },
                ]}
              >
                <IosIcon name="code" size={17} color={colors.fg.default} />
                <Text style={[styles.btnText, { color: colors.fg.default, fontFamily: fonts.sans.semibold }]} numberOfLines={1}>
                  Enter Code
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 12,
                paddingTop: 11,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: colors.ios.hairline,
                gap: 8,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/help");
                }}
                activeOpacity={0.7}
                style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
              >
                <IosIcon name="info" size={14} color={colors.ios.blue} />
                <Text style={{ fontSize: 12, fontFamily: fonts.sans.medium, color: colors.ios.blue }}>
                  How to use step-by-step
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/settings/server" as any);
                }}
                activeOpacity={0.7}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 5,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 999,
                  backgroundColor: serverConfig.isCustom ? colors.ios.green + "1E" : colors.ios.pillBg,
                }}
              >
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: serverConfig.isCustom ? colors.ios.green : colors.ios.blue,
                  }}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 11,
                    fontFamily: fonts.mono.regular,
                    color: serverConfig.isCustom ? colors.ios.green : colors.fg.muted,
                    maxWidth: 150,
                  }}
                >
                  {serverConfig.isCustom ? serverConfig.managerUrl.replace(/^https?:\/\//, "") : "Relay .env"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Multi-Agent Runtimes 2x2 Balanced Grid (Symmetrical, Zero Orphan Wrap) */}
          <Text style={[styles.recentSectionLabel, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold, paddingHorizontal: 4, marginBottom: 8 }]}>
            SUPPORTED RUNTIMES
          </Text>
          <View style={styles.runtimeGrid}>
            {[
              { name: "Codex", sub: "OpenAI Agent", Icon: Codex },
              { name: "OpenCode", sub: "Local & Cloud", Icon: OpenCode },
              { name: "Claude", sub: "Anthropic CLI", Icon: ClaudeCode },
              { name: "Gemini", sub: "Google CLI", Icon: Gemini },
            ].map(({ name, sub, Icon }) => {
              const BrandIcon = Icon as any;
              return (
                <View
                  key={name}
                  style={[
                    styles.runtimeCard,
                    {
                      backgroundColor: colors.ios.cardBg,
                      borderColor: colors.ios.glassBorder,
                      borderTopColor: colors.ios.glassHighlight,
                    },
                  ]}
                >
                  <View style={[styles.runtimeIconWrap, { backgroundColor: colors.ios.navTrackBg }]}>
                    {BrandIcon.Color ? (
                      React.createElement(BrandIcon.Color, { size: 17 })
                    ) : (
                      React.createElement(BrandIcon, { size: 17, color: colors.fg.default })
                    )}
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text numberOfLines={1} style={{ color: colors.fg.default, fontSize: 13.5, fontFamily: fonts.sans.semibold, letterSpacing: -0.2 }}>
                      {name}
                    </Text>
                    <Text numberOfLines={1} style={{ color: colors.fg.subtle, fontSize: 11, fontFamily: fonts.sans.regular, marginTop: 1 }}>
                      {sub}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Compact Workspace Tools Strip */}
          <View style={styles.toolsRow}>
            {[
              { icon: "terminal" as const, color: colors.ios.green, label: "PTY Shell", sub: "Live zsh" },
              { icon: "editor" as const, color: colors.ios.blue, label: "Code Editor", sub: "Multi-tab" },
              { icon: "git" as const, color: colors.ios.orange, label: "Git & Diffs", sub: "Stage & push" },
            ].map((tool) => (
              <View
                key={tool.label}
                style={[
                  styles.toolFeatureCard,
                  {
                    backgroundColor: colors.ios.cardBg,
                    borderColor: colors.ios.glassBorder,
                    borderTopColor: colors.ios.glassHighlight,
                  },
                ]}
              >
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 9,
                    borderCurve: "continuous",
                    backgroundColor: tool.color + (isDark ? "1C" : "14"),
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: tool.color + (isDark ? "30" : "22"),
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <IosIcon name={tool.icon} size={15} color={tool.color} />
                </View>
                <View style={{ alignItems: "center" }}>
                  <Text numberOfLines={1} style={{ color: colors.fg.default, fontSize: 12.5, fontFamily: fonts.sans.semibold, letterSpacing: -0.15 }}>
                    {tool.label}
                  </Text>
                  <Text numberOfLines={1} style={{ color: colors.fg.subtle, fontSize: 10.5, fontFamily: fonts.sans.regular, marginTop: 1 }}>
                    {tool.sub}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Inline Recent Workspaces Grouped Card */}
          <View style={styles.recentHeaderRow}>
            <Text style={[styles.recentSectionLabel, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold }]}>
              RECENT WORKSPACES
            </Text>
            {pairedSessions.length > 0 ? (
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowPastSessionsSheet(true);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.seeAllText, { color: colors.ios.blue, fontFamily: fonts.sans.medium }]}>
                  {`${pairedSessions.length} saved ›`}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {uniqueRecentSessions.length > 0 ? (
            <View
              style={[
                styles.recentCard,
                {
                  backgroundColor: colors.ios.cardBg,
                  borderColor: colors.ios.glassBorder,
                },
              ]}
            >
              {uniqueRecentSessions.slice(0, 3).map((session, idx) => (
                <View key={session.sessionPassword}>
                  {idx > 0 ? (
                    <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.ios.hairline, marginLeft: 56 }} />
                  ) : null}
                  <TouchableOpacity
                    onPress={() => handleSessionPress(session)}
                    onLongPress={() => handleSessionLongPress(session)}
                    delayLongPress={250}
                    activeOpacity={0.68}
                    style={styles.recentRow}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 9,
                        borderCurve: "continuous",
                        backgroundColor: colors.ios.blue + (isDark ? "1C" : "14"),
                        borderWidth: StyleSheet.hairlineWidth,
                        borderColor: colors.ios.blue + (isDark ? "30" : "22"),
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <IosIcon name="folder" size={16} color={colors.ios.blue} filled />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={1} style={[styles.recentHost, { color: colors.fg.default, fontFamily: fonts.sans.semibold }]}>
                        {formatWorkspaceLabel(session.root)}
                      </Text>
                      <Text numberOfLines={1} style={[styles.recentPath, { color: colors.fg.subtle, fontFamily: fonts.sans.regular }]}>
                        {session.hostname}
                      </Text>
                    </View>
                    <IosIcon name="chevronRight" size={16} color={colors.fg.subtle} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <View
              style={[
                styles.recentCard,
                {
                  backgroundColor: colors.ios.cardBg,
                  borderColor: colors.ios.hairline,
                  paddingHorizontal: 14,
                  paddingVertical: 14,
                },
              ]}
            >
              <Text style={{ fontSize: 13, fontFamily: fonts.sans.medium, color: colors.fg.default }}>
                {t('auth.noPastSessions')}
              </Text>
              <Text style={{ fontSize: 12, fontFamily: fonts.mono.regular, color: colors.fg.subtle, marginTop: 4 }}>
                npx kodorun-cli
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Minimal Footer */}
        <View style={[styles.bottomActionWrap, { width: "100%", maxWidth: 640, alignSelf: "center" }]}>
          <Text style={[styles.legal, isTablet && styles.legalTablet, { color: colors.fg.subtle, fontFamily: fonts.sans.regular }]}>
            {t('auth.legal')}{" "}
            <Text style={[styles.legalLink, { color: colors.fg.muted, fontFamily: fonts.sans.medium }]} onPress={() => openExternalUrl(TERMS_URL)}>
              {t('auth.termsOfService')}
            </Text>
            {" "}{t('auth.and')}{" "}
            <Text style={[styles.legalLink, { color: colors.fg.muted, fontFamily: fonts.sans.medium }]} onPress={() => openExternalUrl(PRIVACY_URL)}>
              {t('auth.privacyPolicy')}
            </Text>
            .
          </Text>
        </View>
      </View>
      <PastSessionsSheet
        visible={showPastSessionsSheet}
        sessions={pairedSessions}
        colors={colors}
        fonts={fonts}
        onOpen={handleSessionPress}
        onDelete={handleSessionLongPress}
        onClose={() => setShowPastSessionsSheet(false)}
      />
      <SessionActionsSheet
        visible={selectedActionSession !== null}
        session={selectedActionSession}
        colors={colors}
        fonts={fonts}
        radius={radius}
        onOpen={(session) => {
          setSelectedActionSession(null);
          void handlePairedSession(session);
        }}
        onDelete={(session) => {
          setSelectedActionSession(null);
          void handleDeleteSession(session);
        }}
        onClose={() => setSelectedActionSession(null)}
      />
      {isContinuing && connectingHostname && (
        <View style={styles.loadingOverlay}>
          <View style={[styles.loadingCard, { backgroundColor: colors.ios.cardBg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.ios.glassBorder, borderTopColor: colors.ios.glassHighlight, borderRadius: 22, borderCurve: "continuous" }]}>
            <Animated.View style={connectingSpinnerStyle}>
              <Loader2 size={26} color={colors.ios.blue} strokeWidth={2.25} />
            </Animated.View>
            <Text style={[styles.loadingTitle, { color: colors.fg.default, fontFamily: fonts.sans.medium }]}>
              {t('auth.connectingTitle')}
            </Text>
            <Text style={[styles.loadingSubtitle, { color: colors.fg.muted, fontFamily: fonts.sans.regular }]}>
              {t('auth.connectingTo', { hostname: connectingHostname })}
            </Text>
            <TouchableOpacity
              onPress={handleCancelContinue}
              activeOpacity={0.75}
              style={[styles.loadingCancelButton, { backgroundColor: isDark ? "#FFFFFF" : "#000000" }]}
            >
              <Text style={[styles.loadingCancelText, { color: isDark ? "#000000" : "#FFFFFF", fontFamily: fonts.sans.semibold }]}>
                {t('common.cancel')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  updateBannerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  page: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 16,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  masthead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingHorizontal: 2,
    marginBottom: 18,
  },
  logoEmblem: {
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  connectGlassCard: {
    borderRadius: 22,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    padding: 16,
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  connectCardHeader: {
    marginBottom: 14,
  },
  connectCardTitle: {
    fontSize: 18,
    letterSpacing: -0.35,
  },
  connectCardSub: {
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 4,
  },
  connectButtonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  enterCodePill: {
    flex: 1,
    minHeight: 48,
    borderRadius: 15,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 14,
  },
  runtimeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 9,
    marginBottom: 14,
  },
  runtimeCard: {
    width: "48.6%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  runtimeIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  toolsRow: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 22,
  },
  toolFeatureCard: {
    flex: 1,
    borderRadius: 17,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingVertical: 12,
    alignItems: "center",
    gap: 8,
  },
  studioHeroCard: {
    borderRadius: 20,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    marginBottom: 14,
  },
  studioTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  logoSquircle: {
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  readyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  readyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  readyText: {
    fontSize: 10,
    letterSpacing: 0.6,
  },
  bentoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginBottom: 20,
  },
  bentoTile: {
    width: "48.6%",
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    padding: 13,
    gap: 10,
  },
  bentoTitle: {
    fontSize: 14.5,
    letterSpacing: -0.2,
  },
  bentoSub: {
    fontSize: 11.5,
    marginTop: 1.5,
  },
  recentHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  recentSectionLabel: {
    fontSize: 11.5,
    letterSpacing: 0.5,
  },
  seeAllText: {
    fontSize: 13,
  },
  recentCard: {
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  recentHost: {
    fontSize: 14.5,
    letterSpacing: -0.15,
  },
  recentPath: {
    fontSize: 12,
    marginTop: 1.5,
  },
  bottomActionWrap: {
    paddingTop: 8,
    gap: 10,
  },
  dockActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  primaryScanDock: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 14,
  },
  historyOrb: {
    width: 54,
    height: 54,
    borderRadius: 18,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  updateBannerTitle: {
    fontSize: 20,
    lineHeight: 28,
    textAlign: "center",
    maxWidth: 420,
  },
  updateBannerButton: {
    minWidth: 220,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  updateBannerButtonText: {
    fontSize: 15,
  },
  pageTablet: {
    paddingHorizontal: 48,
    paddingBottom: 36,
    alignItems: "center",
  },
  appName: {
    fontSize: 23,
    letterSpacing: -0.5,
  },
  appNameTablet: {
    fontSize: 28,
  },
  tagline: {
    fontSize: 13,
    letterSpacing: -0.1,
    marginTop: 1,
  },
  taglineTablet: {
    fontSize: 17,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 15,
    borderRadius: 0,
    borderWidth: 0.5,
  },
  btnTablet: {
    paddingVertical: 13,
  },
  btnText: {
    fontSize: 15,
  },
  btnTextTablet: {
    fontSize: 15,
  },
  btnSecondary: {
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 0,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.2)",
    backgroundColor: "rgba(0,0,0,0.04)",
    marginTop: 12,
  },
  btnSecondaryText: {
    fontSize: 13,
    color: "#111111",
  },
  pastSessionsButton: {
    borderWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 15,
  },
  pastSessionsButtonText: {
    fontSize: 15,
  },
  sessionCountPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  sessionCountPillText: {
    fontSize: 11.5,
  },
  emptySessionsContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptySessionsText: {
    fontSize: 14,
    textAlign: "center",
  },
  savedSessionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
  },
  savedSessionLine: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  savedSessionLineMeta: {
    fontSize: 12,
  },
  sheetBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheetContainer: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 0,
    minHeight: 220,
  },
  pastSessionsSheetContainer: {
    height: "55%",
  },
  sheetSessionsScroll: {
    flexGrow: 0,
  },
  sheetSessionsContent: {
    paddingHorizontal: 8,
    paddingBottom: 56,
    gap: 10,
  },
  pastSessionsHeader: {
    marginBottom: 10,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 14,
    gap: 12,
  },
  sheetTitle: {
    fontSize: 20,
  },
  sheetSubtitle: {
    marginTop: 2,
    fontSize: 12,
  },
  sheetCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetActions: {
    paddingHorizontal: 8,
    paddingBottom: 20,
  },
  sheetRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 0,
    gap: 10,
  },
  sheetRowLabel: {
    fontSize: 15,
  },
  sheetDeleteLabel: {
    fontSize: 15,
  },
  legal: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  legalTablet: {
    fontSize: 13,
    lineHeight: 20,
  },
  legalLink: {
    textDecorationLine: "underline",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.28)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  loadingCard: {
    width: "88%",
    maxWidth: 330,
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 28,
  },
  loadingTitle: {
    fontSize: 17,
    textAlign: "center",
  },
  loadingSubtitle: {
    marginTop: -8,
    fontSize: 12,
    textAlign: "center",
  },
  loadingCancelButton: {
    marginTop: 2,
    width: "100%",
    minHeight: 50,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  loadingCancelText: {
    fontSize: 14,
  },
});

const pastSessionsSheetStyles = StyleSheet.create({
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sessionHostname: {
    fontSize: 14.5,
    lineHeight: 20,
    letterSpacing: -0.15,
  },
  sessionRoot: {
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: SCREEN_HEIGHT * 0.32,
    paddingBottom: SCREEN_HEIGHT * 0.1,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
});
