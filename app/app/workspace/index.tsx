import Loading from "@/components/Loading";
import PluginBottomBar from "@/components/PluginBottomBar";
import PluginRenderer from "@/components/PluginRenderer";
import { useConnection } from "@/contexts/ConnectionContext";
import { useSessionRegistry } from "@/contexts/SessionRegistry";
import { useTheme } from "@/contexts/ThemeContext";
import { logger } from "@/lib/logger";
import { usePlugins } from "@/plugins";
import { useFocusEffect, useRouter } from "expo-router";
import { useDrawerStatus } from "@react-navigation/drawer";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  BackHandler,
  Platform,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";


export default function WorkspaceScreen() {
  const { colors, fonts, isDark } = useTheme();
  const { top: topInset } = useSafeAreaInsets();
  const { isLoading, openTab, openTabs, activeTabId, setActiveTab } = usePlugins();
  const { registry } = useSessionRegistry();
  const { status, sessionState, error, isReconnecting, interactionBlockReason, disconnect } = useConnection();
  const router = useRouter();
  const drawerStatus = useDrawerStatus();
  const { t } = useTranslation();

  const [bottomBarHeight, setBottomBarHeight] = useState(0);
  const prevSessionStateRef = useRef(sessionState);
  const reconnectAttemptVisibleRef = useRef(false);
  const reconnectFailureAlertVisibleRef = useRef(false);
  const reconnectRefreshRunningRef = useRef(false);
  const shouldRefreshAfterReconnectRef = useRef(false);
  const hasConnectedOnceRef = useRef(false);
  const showConnectionNotice = status === "connecting" || isReconnecting || interactionBlockReason !== null;

  const handleGoHome = useCallback(() => {
    logger.info("workspace", "navigating back to auth after disconnect");
    router.replace("/auth");
    disconnect();
  }, [disconnect, router]);

  useEffect(() => {
    const prev = prevSessionStateRef.current;
    prevSessionStateRef.current = sessionState;

    logger.info("workspace", "screen state updated", {
      prevSessionState: prev,
      status,
      sessionState,
      error,
      isLoading,
      drawerStatus,
    });

    if (prev !== sessionState && (sessionState === "ended" || sessionState === "expired")) {
      Alert.alert(
        t('workspace.connectionLostTitle'),
        t('workspace.connectionLostDesc'),
        [{ text: t('workspace.goHome'), style: 'destructive', onPress: handleGoHome }],
        { cancelable: false }
      );
    }
  }, [drawerStatus, error, handleGoHome, isLoading, sessionState, status]);

  useEffect(() => {
    if (isLoading) {
      logger.info("workspace", "rendering loading spinner", { status, error });
      return;
    }

    logger.info("workspace", "workspace shell ready", { status, error });
  }, [isLoading, status, error]);

  useEffect(() => {
    const isReconnectingNow = status === "connecting" || isReconnecting || interactionBlockReason !== null;
    if (isReconnectingNow) {
      if (hasConnectedOnceRef.current) {
        shouldRefreshAfterReconnectRef.current = true;
      }
      reconnectAttemptVisibleRef.current = true;
      reconnectFailureAlertVisibleRef.current = false;
      return;
    }

    if (status === "connected") {
      hasConnectedOnceRef.current = true;
    }

    if (
      reconnectAttemptVisibleRef.current
      && status === "error"
      && error
      && !reconnectFailureAlertVisibleRef.current
      && sessionState !== "cli_offline_grace"
    ) {
      reconnectFailureAlertVisibleRef.current = true;
      const isTerminalState = sessionState === "ended" || sessionState === "expired";
      Alert.alert(
        t('workspace.sessionDisconnectedTitle'),
        t('workspace.sessionDisconnectedDesc'),
        isTerminalState
          ? [{ text: t('workspace.goHome'), style: "destructive", onPress: handleGoHome }]
          : [
              { text: t('common.cancel', { defaultValue: 'Stay' }), style: "cancel" },
              { text: t('workspace.goHome'), style: "destructive", onPress: handleGoHome },
            ],
        { cancelable: !isTerminalState }
      );
    }

    if (!isReconnectingNow && status === "connected") {
      reconnectAttemptVisibleRef.current = false;
      reconnectFailureAlertVisibleRef.current = false;
    }
  }, [error, handleGoHome, interactionBlockReason, isReconnecting, sessionState, status]);

  useEffect(() => {
    if (status !== "connected" || !shouldRefreshAfterReconnectRef.current || reconnectRefreshRunningRef.current) {
      return;
    }

    const activePluginId = openTabs.find((tab) => tab.id === activeTabId)?.pluginId ?? null;
    shouldRefreshAfterReconnectRef.current = false;
    reconnectRefreshRunningRef.current = true;

    const runRefresh = async () => {
      const refreshSession = async (pluginId: string, sessionId: string) => {
        const registration = registry[pluginId];
        if (!registration?.onReconnectRefreshSession) return;
        try {
          await registration.onReconnectRefreshSession(sessionId);
        } catch (refreshError) {
          logger.warn("workspace", "reconnect session refresh failed", {
            pluginId,
            sessionId,
            error: refreshError instanceof Error ? refreshError.message : String(refreshError),
          });
        }
      };

      const refreshPlugin = async (pluginId: string) => {
        const registration = registry[pluginId];
        if (!registration?.onReconnectRefreshAll) return;
        try {
          await registration.onReconnectRefreshAll();
        } catch (refreshError) {
          logger.warn("workspace", "reconnect plugin refresh failed", {
            pluginId,
            error: refreshError instanceof Error ? refreshError.message : String(refreshError),
          });
        }
      };

      const refreshPluginSessions = async (pluginId: string, skipSessionId?: string | null) => {
        const registration = registry[pluginId];
        if (!registration) return;
        for (const session of registration.sessions) {
          if (session.id === skipSessionId) continue;
          await refreshSession(pluginId, session.id);
        }
      };

      logger.info("workspace", "running reconnect refresh queue", { activePluginId });

      if (activePluginId) {
        const activeRegistration = registry[activePluginId];
        const activeSessionId = activeRegistration?.activeSessionId ?? null;
        if (activeSessionId) {
          await refreshSession(activePluginId, activeSessionId);
        }
        await refreshPluginSessions(activePluginId, activeSessionId);
        await refreshPlugin(activePluginId);
      }

      for (const tab of openTabs) {
        if (tab.pluginId === activePluginId) continue;
        await refreshPluginSessions(tab.pluginId);
        await refreshPlugin(tab.pluginId);
      }
    };

    void runRefresh().finally(() => {
      reconnectRefreshRunningRef.current = false;
    });
  }, [activeTabId, openTabs, registry, status]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android") return;

      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        // Keep users in workspace; let default behavior close the drawer if open.
        if (drawerStatus === "open") return false;
        return true;
      });

      return () => sub.remove();
    }, [drawerStatus])
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg.base }}>
        <Loading color={colors.accent.default} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg.base }}>
      <PluginRenderer paddingBottom={0} bottomBarHeight={bottomBarHeight} />
      <View
        pointerEvents="box-none"
        onLayout={(e) => {
          const nextHeight = Math.round(e.nativeEvent.layout.height);
          setBottomBarHeight((prev) => (prev === nextHeight ? prev : nextHeight));
        }}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 15,
        }}
      >
        <PluginBottomBar
          openTab={openTab}
          setActiveTab={setActiveTab}
        />
      </View>
      {showConnectionNotice ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: topInset + 8,
            left: 16,
            right: 16,
            alignItems: "center",
            zIndex: 25,
            elevation: 25,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 9,
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 999,
              borderCurve: "continuous",
              backgroundColor: colors.ios.glassBg,
              borderWidth: 0.5,
              borderColor: colors.ios.glassBorder,
              borderTopColor: colors.ios.glassHighlight,
              shadowColor: isDark ? "#000000" : "#0F172A",
              shadowOpacity: isDark ? 0.36 : 0.12,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 6 },
              elevation: 12,
              maxWidth: "92%",
            }}
          >
            <View style={{ width: 16, height: 16, alignItems: "center", justifyContent: "center" }}>
              <Loading color={colors.ios.blue} />
            </View>
            <Text
              numberOfLines={1}
              style={{
                color: colors.fg.default,
                fontSize: 13.5,
                fontFamily: fonts.sans.semibold,
                letterSpacing: -0.2,
              }}
            >
              {interactionBlockReason === "offline"
                ? t('workspace.offline')
                : t('workspace.reconnecting')}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}
