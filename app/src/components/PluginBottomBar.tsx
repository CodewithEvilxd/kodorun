import IosIcon, {
  IosIconName,
  PLUGIN_IOS_META,
  getPluginIosIconName,
} from "@/components/IosIcon";
import { useTheme } from "@/contexts/ThemeContext";
import { usePlugins } from "@/plugins";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ReAnimated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

const PRESS_SPRING_CONFIG = {
  damping: 22,
  stiffness: 520,
  mass: 0.4,
};

const DOCK_CAPSULE_HORIZONTAL_PAD = 5;

function estimateActiveSlotWidth(label: string, maxActiveWidth: number): number {
  const estimated = 44 + Math.ceil(label.length * 6.8);
  return Math.max(66, Math.min(maxActiveWidth, estimated));
}

interface PluginBottomBarProps {
  openTab: (pluginId: string) => string;
  setActiveTab: (instanceId: string) => void;
}

const DOCK_ITEMS: { id: string; iconName: IosIconName }[] = [
  { id: "ai", iconName: "ai" },
  { id: "browser", iconName: "browser" },
  { id: "editor", iconName: "editor" },
  { id: "terminal", iconName: "terminal" },
  { id: "git", iconName: "git" },
];

const EXTRA_PLUGIN_SUBTITLES: Record<string, string> = {
  explorer: "Workspace files",
  ports: "Forwarded tunnels",
  processes: "Live PIDs & CPU",
  http: "Network inspector",
  monitor: "System telemetry",
  tools: "Dev utilities",
  brainrot: "Quick break hub",
};

const EXTRA_PLUGIN_ORDER = [
  "explorer",
  "ports",
  "processes",
  "http",
  "monitor",
  "tools",
  "brainrot",
] as const;

/**
 * Deterministic-width Apple iOS 26 nav pill item:
 * - Explicit numeric width on every slot eliminates Yoga/Fabric flexBasis stickiness when tabs switch
 * - Instant 1-frame active pill swap + GPU-only transform spring (`~100ms`) for zero jank
 */
const LiquidGlassNavItem = memo(function LiquidGlassNavItem({
  iconName,
  label,
  isActive,
  slotWidth,
  onMeasureActive,
  onPress,
  activeIconColor,
  inactiveIconColor,
  activeLensFill,
  activeLensBorder,
  activeLensHighlight,
  activeTextColor,
  labelFont,
}: {
  iconName: IosIconName;
  label: string;
  isActive: boolean;
  slotWidth?: number;
  onMeasureActive?: (width: number) => void;
  onPress: () => void;
  activeIconColor: string;
  inactiveIconColor: string;
  activeLensFill: string;
  activeLensBorder: string;
  activeLensHighlight: string;
  activeTextColor: string;
  labelFont?: string;
}) {
  const pressScale = useSharedValue(1);

  const outerPressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const slotLayoutStyle =
    slotWidth !== undefined
      ? {
          width: slotWidth,
          flexGrow: 0,
          flexShrink: 0,
          alignItems: "center" as const,
          justifyContent: "center" as const,
        }
      : {
          flexGrow: isActive ? 0 : 1,
          flexShrink: 1,
          flexBasis: isActive ? ("auto" as const) : 0,
          minWidth: 0,
          alignItems: "center" as const,
          justifyContent: "center" as const,
        };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        pressScale.value = withSpring(0.94, PRESS_SPRING_CONFIG);
      }}
      onPressOut={() => {
        pressScale.value = withSpring(1, PRESS_SPRING_CONFIG);
      }}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isActive }}
      testID={`nav-tab-${iconName}`}
      style={slotLayoutStyle}
    >
      <ReAnimated.View
        style={[
          styles.navItemPill,
          outerPressStyle,
          isActive ? styles.activeNavItemPadding : styles.inactiveNavItemPadding,
          isActive && slotWidth !== undefined ? { width: slotWidth } : null,
        ]}
      >
        {isActive ? (
          <View
            pointerEvents="none"
            style={[
              styles.activeLensBackdrop,
              {
                backgroundColor: activeLensFill,
                borderColor: activeLensBorder,
                borderTopColor: activeLensHighlight,
              },
            ]}
          />
        ) : null}

        <View
          onLayout={
            isActive && onMeasureActive
              ? (e) => {
                  const raw = Math.ceil(e.nativeEvent.layout.width) + 20;
                  if (raw > 0) onMeasureActive(raw);
                }
              : undefined
          }
          style={styles.activeContentRow}
        >
          <IosIcon
            name={iconName}
            size={18}
            color={isActive ? activeIconColor : inactiveIconColor}
            filled={isActive}
          />

          {isActive ? (
            <Text
              numberOfLines={1}
              style={[
                styles.labelText,
                {
                  fontFamily: labelFont,
                  color: activeTextColor,
                },
              ]}
            >
              {label}
            </Text>
          ) : null}
        </View>
      </ReAnimated.View>
    </Pressable>
  );
});

export default function PluginBottomBar({
  openTab,
  setActiveTab,
}: PluginBottomBarProps) {
  const { colors, fonts, isDark } = useTheme();
  const { t } = useTranslation();
  const { getPlugin, openTabs, activeTabId } = usePlugins();
  const { bottom: bottomInset } = useSafeAreaInsets();

  const [isTabsModalVisible, setIsTabsModalVisible] = useState(false);
  const [isTabsModalMounted, setIsTabsModalMounted] = useState(false);
  const [capsuleWidth, setCapsuleWidth] = useState(0);
  const [measuredActiveWidths, setMeasuredActiveWidths] = useState<Partial<Record<string, number>>>({});

  const backdropOpacity = useSharedValue(0);
  const sheetTranslateY = useSharedValue(280);
  const orbScale = useSharedValue(1);

  const hideModal = useCallback(() => {
    setIsTabsModalMounted(false);
  }, []);

  useEffect(() => {
    if (isTabsModalVisible) {
      setIsTabsModalMounted(true);
      backdropOpacity.value = 0;
      sheetTranslateY.value = 260;
      backdropOpacity.value = withTiming(1, { duration: 120, easing: EASE_OUT });
      sheetTranslateY.value = withTiming(0, { duration: 180, easing: EASE_OUT });
      return;
    }

    if (!isTabsModalMounted) return;
    backdropOpacity.value = withTiming(0, { duration: 100 });
    sheetTranslateY.value = withTiming(280, { duration: 130, easing: EASE_OUT }, (finished) => {
      if (finished) runOnJS(hideModal)();
    });
  }, [isTabsModalVisible, isTabsModalMounted, backdropOpacity, sheetTranslateY, hideModal]);

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  const orbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: orbScale.value }],
  }));

  const activeTab = useMemo(
    () => openTabs.find((tab) => tab.id === activeTabId),
    [openTabs, activeTabId]
  );
  const activePluginId = activeTab?.pluginId;

  const extraTabs = useMemo(
    () =>
      EXTRA_PLUGIN_ORDER.map((id) => getPlugin(id)).filter(
        (plugin): plugin is NonNullable<typeof plugin> => plugin !== undefined
      ),
    [getPlugin]
  );
  const activeExtraPlugin = useMemo(
    () => extraTabs.find((plugin) => plugin.id === activePluginId),
    [extraTabs, activePluginId]
  );
  const isExtraActive = Boolean(activeExtraPlugin) || isTabsModalVisible;

  const openPlugin = useCallback(
    (pluginId: string) => {
      if (activePluginId === pluginId) return;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const tab = openTabs.find((tabItem) => tabItem.pluginId === pluginId);
      if (tab) {
        setActiveTab(tab.id);
      } else {
        openTab(pluginId);
      }
    },
    [activePluginId, openTabs, setActiveTab, openTab]
  );

  const openExtraTab = useCallback(
    (pluginId: string) => {
      if (activePluginId !== pluginId) {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      // Close switcher immediately on selection so the target tool renders with 0ms exit lag
      backdropOpacity.value = 0;
      sheetTranslateY.value = 280;
      setIsTabsModalVisible(false);
      setIsTabsModalMounted(false);

      const existingTab = openTabs.find((tabItem) => tabItem.pluginId === pluginId);
      if (existingTab) {
        setActiveTab(existingTab.id);
      } else {
        openTab(pluginId);
      }
    },
    [activePluginId, openTabs, setActiveTab, openTab, backdropOpacity, sheetTranslateY]
  );

  const openToolsSheet = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsTabsModalVisible(true);
  }, []);

  const closeTabsModal = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsTabsModalVisible(false);
  }, []);

  const scrimColors = useMemo(
    () =>
      [
        colors.bg.base + "00",
        colors.bg.base + (isDark ? "AA" : "A6"),
        colors.bg.base + (isDark ? "EB" : "EA"),
      ] as const,
    [colors.bg.base, isDark]
  );

  const activeLensFill = isDark
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(0, 122, 255, 0.10)";
  const activeLensBorder = isDark
    ? "rgba(255, 255, 255, 0.16)"
    : "rgba(0, 122, 255, 0.18)";
  const activeLensHighlight = isDark
    ? "rgba(255, 255, 255, 0.30)"
    : "rgba(255, 255, 255, 0.90)";
  const activeIconColor = isDark ? "#FFFFFF" : colors.ios.blue;
  const activeTextColor = isDark ? "#FFFFFF" : colors.ios.blue;
  const inactiveIconColor = isDark ? "rgba(235, 235, 245, 0.56)" : "rgba(60, 60, 67, 0.62)";
  const labelFont = fonts.sans.semibold ?? fonts.sans.medium ?? fonts.sans.regular;

  const innerCapsuleWidth = Math.max(0, capsuleWidth - DOCK_CAPSULE_HORIZONTAL_PAD * 2);
  const activeDockIndex = DOCK_ITEMS.findIndex((item) => item.id === activePluginId);
  const hasActiveDock = activeDockIndex !== -1;

  const handleMeasureActive = useCallback((id: string, width: number) => {
    setMeasuredActiveWidths((prev) => {
      const current = prev[id];
      if (current !== undefined && Math.abs(current - width) <= 1) return prev;
      return { ...prev, [id]: width };
    });
  }, []);

  const { activeSlotWidth, inactiveSlotWidth } = useMemo(() => {
    if (innerCapsuleWidth <= 0) {
      return { activeSlotWidth: undefined, inactiveSlotWidth: undefined };
    }
    if (!hasActiveDock) {
      const equalWidth = innerCapsuleWidth / DOCK_ITEMS.length;
      return { activeSlotWidth: equalWidth, inactiveSlotWidth: equalWidth };
    }
    const activeItem = DOCK_ITEMS[activeDockIndex];
    const activeLabel = t(`nav.${activeItem.id}`);
    const maxActiveWidth = Math.floor(innerCapsuleWidth * 0.41);
    const desiredWidth =
      measuredActiveWidths[activeItem.id] ?? estimateActiveSlotWidth(activeLabel, maxActiveWidth);
    const clampedActiveWidth = Math.max(66, Math.min(maxActiveWidth, desiredWidth));
    const remainingWidth = Math.max(0, innerCapsuleWidth - clampedActiveWidth);
    return {
      activeSlotWidth: clampedActiveWidth,
      inactiveSlotWidth: remainingWidth / (DOCK_ITEMS.length - 1),
    };
  }, [innerCapsuleWidth, hasActiveDock, activeDockIndex, measuredActiveWidths, t]);

  return (
    <View style={styles.dockOuter} pointerEvents="box-none">
      <LinearGradient
        pointerEvents="none"
        colors={scrimColors}
        locations={[0, 0.45, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View
        pointerEvents="box-none"
        style={[
          styles.dockTray,
          {
            paddingBottom: Math.max(bottomInset, 12),
          },
        ]}
      >
        {/* Main Floating iOS 26 Liquid-Glass Pill Capsule */}
        <View
          onLayout={(e) => {
            const nextWidth = Math.floor(e.nativeEvent.layout.width);
            if (nextWidth > 0) {
              setCapsuleWidth((prev) => (Math.abs(prev - nextWidth) <= 1 ? prev : nextWidth));
            }
          }}
          style={[
            styles.floatingCapsule,
            {
              backgroundColor: colors.ios.glassBg,
              borderColor: colors.ios.glassBorder,
              borderTopColor: colors.ios.glassHighlight,
              shadowColor: isDark ? "#000000" : "#0F172A",
              shadowOpacity: isDark ? 0.36 : 0.08,
              elevation: isDark ? 6 : 2,
            },
          ]}
        >
          {DOCK_ITEMS.map((item) => {
            const isActive = activePluginId === item.id;
            return (
              <LiquidGlassNavItem
                key={item.id}
                iconName={item.iconName}
                label={t(`nav.${item.id}`)}
                isActive={isActive}
                slotWidth={isActive ? activeSlotWidth : inactiveSlotWidth}
                onMeasureActive={(w) => handleMeasureActive(item.id, w)}
                onPress={() => openPlugin(item.id)}
                activeIconColor={activeIconColor}
                inactiveIconColor={inactiveIconColor}
                activeLensFill={activeLensFill}
                activeLensBorder={activeLensBorder}
                activeLensHighlight={activeLensHighlight}
                activeTextColor={activeTextColor}
                labelFont={labelFont}
              />
            );
          })}
        </View>

        {/* Detached iOS 26 Trailing Liquid-Glass Tools Island */}
        <Pressable
          onPress={openToolsSheet}
          onPressIn={() => {
            orbScale.value = withSpring(0.92, PRESS_SPRING_CONFIG);
          }}
          onPressOut={() => {
            orbScale.value = withSpring(1, PRESS_SPRING_CONFIG);
          }}
          accessibilityRole="button"
          accessibilityLabel={t('nav.moreTools', { defaultValue: 'More tools' })}
          testID="nav-more-tools"
        >
          <ReAnimated.View
            style={[
              styles.floatingOrb,
              {
                backgroundColor: isExtraActive
                  ? isDark
                    ? "rgba(44, 44, 48, 0.96)"
                    : "#FFFFFF"
                  : colors.ios.glassBg,
                borderColor: isExtraActive
                  ? isDark
                    ? "rgba(255, 255, 255, 0.28)"
                    : "rgba(0, 122, 255, 0.32)"
                  : colors.ios.glassBorder,
                borderTopColor: isExtraActive
                  ? isDark
                    ? "rgba(255, 255, 255, 0.40)"
                    : "#FFFFFF"
                  : colors.ios.glassHighlight,
                shadowColor: isDark ? "#000000" : "#0F172A",
                shadowOpacity: isExtraActive ? (isDark ? 0.42 : 0.12) : isDark ? 0.36 : 0.08,
                elevation: isDark || isExtraActive ? 6 : 2,
              },
              orbAnimatedStyle,
            ]}
          >
            <IosIcon
              name={
                activeExtraPlugin
                  ? getPluginIosIconName(activeExtraPlugin.id)
                  : "tabs"
              }
              size={20}
              color={
                isExtraActive
                  ? isDark
                    ? "#FFFFFF"
                    : colors.ios.blue
                  : colors.fg.default
              }
              filled={isExtraActive}
            />
          </ReAnimated.View>
        </Pressable>
      </View>

      {/* Apple Control Center Grid Sheet */}
      <Modal
        visible={isTabsModalMounted}
        transparent
        animationType="none"
        onRequestClose={closeTabsModal}
      >
        <View style={StyleSheet.absoluteFill}>
          <ReAnimated.View
            style={[
              styles.modalBackdrop,
              { backgroundColor: "rgba(0,0,0,0.46)" },
              backdropAnimatedStyle,
            ]}
          />
          <Pressable style={StyleSheet.absoluteFill} onPress={closeTabsModal} />
          <View style={styles.sheetContainer} pointerEvents="box-none">
            <ReAnimated.View
              style={[
                styles.launcherSheet,
                {
                  borderColor: colors.ios.glassBorder,
                  borderTopColor: colors.ios.glassHighlight,
                  backgroundColor: colors.ios.cardBg,
                  paddingBottom: Math.max(bottomInset + 14, 24),
                },
                sheetAnimatedStyle,
              ]}
            >
              <View style={styles.grabberRow}>
                <View
                  style={[
                    styles.grabber,
                    { backgroundColor: colors.fg.default + "26" },
                  ]}
                />
              </View>

              <View style={styles.sheetHeader}>
                <Text
                  style={[
                    styles.sheetTitle,
                    { color: colors.fg.default, fontFamily: fonts.sans.semibold },
                  ]}
                >
                  {t("nav.moreTools", { defaultValue: "More Tools" })}
                </Text>
                <TouchableOpacity
                  onPress={closeTabsModal}
                  activeOpacity={0.7}
                  hitSlop={8}
                  style={[
                    styles.closeCircle,
                    {
                      backgroundColor: colors.ios.navTrackBg,
                    },
                  ]}
                >
                  <IosIcon name="close" size={15} color={colors.fg.muted} />
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: 520 }}
              >
                <View style={styles.gridWrap}>
                  {extraTabs.map((plugin) => {
                    const isActive = activePluginId === plugin.id;
                    const meta = PLUGIN_IOS_META[plugin.id];
                    const badgeColor = meta?.badgeColor ?? colors.ios.blue;
                    const iconName = getPluginIosIconName(plugin.id);

                    return (
                      <TouchableOpacity
                        key={plugin.id}
                        onPress={() => openExtraTab(plugin.id)}
                        activeOpacity={0.72}
                        style={[
                          styles.gridCard,
                          {
                            backgroundColor: isActive
                              ? isDark
                                ? "rgba(255,255,255,0.10)"
                                : "rgba(0,122,255,0.08)"
                              : isDark
                                ? "rgba(255,255,255,0.045)"
                                : "rgba(0,0,0,0.03)",
                            borderColor: isActive
                              ? isDark
                                ? "rgba(255,255,255,0.22)"
                                : colors.ios.blue + "44"
                              : colors.ios.hairline,
                          },
                        ]}
                      >
                        <View style={styles.gridCardTop}>
                          <View
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 10,
                              borderCurve: "continuous",
                              backgroundColor: badgeColor + (isDark ? "1C" : "14"),
                              borderWidth: StyleSheet.hairlineWidth,
                              borderColor: badgeColor + (isDark ? "30" : "22"),
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <IosIcon name={iconName} size={17.5} color={badgeColor} filled />
                          </View>
                          {isActive ? (
                            <View
                              style={[
                                styles.activeDot,
                                { backgroundColor: colors.ios.blue },
                              ]}
                            />
                          ) : null}
                        </View>
                        <View>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.gridCardLabel,
                              {
                                fontFamily: isActive
                                  ? fonts.sans.semibold
                                  : fonts.sans.medium,
                                color: colors.fg.default,
                              },
                            ]}
                          >
                            {t(`nav.${plugin.id}`)}
                          </Text>
                          {EXTRA_PLUGIN_SUBTITLES[plugin.id] ? (
                            <Text
                              numberOfLines={1}
                              style={{
                                fontSize: 11,
                                fontFamily: fonts.sans.regular,
                                color: colors.fg.subtle,
                                marginTop: 1.5,
                              }}
                            >
                              {EXTRA_PLUGIN_SUBTITLES[plugin.id]}
                            </Text>
                          ) : null}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </ReAnimated.View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  dockOuter: {
    width: "100%",
  },
  dockTray: {
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 8,
  },
  floatingCapsule: {
    flex: 1,
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 27,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    paddingHorizontal: DOCK_CAPSULE_HORIZONTAL_PAD,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  navItemPill: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  activeContentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5.5,
  },
  activeNavItemPadding: {
    paddingHorizontal: 10,
  },
  inactiveNavItemPadding: {
    paddingHorizontal: 4,
  },
  activeLensBackdrop: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 22,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  labelText: {
    fontSize: 13,
    letterSpacing: -0.2,
  },
  floatingOrb: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetContainer: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 8,
  },
  launcherSheet: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    marginBottom: 8,
    borderRadius: 28,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -4 },
    elevation: 14,
  },
  grabberRow: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
  },
  grabber: {
    width: 38,
    height: 4.5,
    borderRadius: 999,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 14,
  },
  sheetTitle: {
    fontSize: 18,
    letterSpacing: -0.35,
  },
  closeCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  gridWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    paddingBottom: 6,
  },
  gridCard: {
    width: "48.5%",
    borderRadius: 20,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 13,
    paddingVertical: 12,
    gap: 10,
  },
  gridCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  gridCardLabel: {
    fontSize: 14.5,
    letterSpacing: -0.2,
  },
});
