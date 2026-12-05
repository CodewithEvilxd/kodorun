import IosIcon from "@/components/IosIcon";
import { ThemeColors } from "@/constants/themes";
import { useConnection } from "@/contexts/ConnectionContext";
import { useTheme } from "@/contexts/ThemeContext";
import { usePlugins } from "@/plugins/context";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HEADER_TOP_GAP = 8;
const HEADER_PILL_HEIGHT = 44;
const HEADER_BOTTOM_GAP = 8;

const IOS_PRESS_SPRING = {
  damping: 22,
  stiffness: 520,
  mass: 0.4,
};

export function useHeaderHeight() {
  const { top: topInset } = useSafeAreaInsets();
  return topInset + HEADER_TOP_GAP + HEADER_PILL_HEIGHT + HEADER_BOTTOM_GAP;
}

export function HamburgerIcon({ color }: { color: string }) {
  return <IosIcon name="sidebar" size={20} color={color} />;
}

export interface BaseTab {
  id: string;
  title: string;
}

interface HeaderProps<T extends BaseTab> {
  title?: string;
  leftAccessory?: React.ReactNode;
  rightAccessory?: React.ReactNode;
  rightAccessoryWidth?: number;
  onBack?: () => void;

  tabs?: T[];
  activeTabId?: string;
  onTabPress?: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
  onNewTab?: () => void;

  renderTab?: (
    tab: T,
    isActive: boolean,
    isLast: boolean,
    showDivider: boolean,
    targetWidth: number,
    onPress: () => void,
    onClose: () => void,
    isNew: boolean
  ) => React.ReactElement | null;

  colors: ThemeColors;
  showBottomBorder?: boolean;
  getTabWidth?: (count: number) => number;
}

const defaultGetTabWidth = (count: number): number => {
  if (count <= 0) return 120;
  if (count === 1) return 160;
  if (count === 2) return 140;
  return 120;
};

/**
 * Floating circular Liquid Glass icon button (Back / Sidebar trigger).
 */
function LiquidGlassCircleButton({
  onPress,
  colors,
  isDark,
  size = 42,
  children,
}: {
  onPress: () => void;
  colors: ThemeColors;
  isDark: boolean;
  size?: number;
  children: React.ReactNode;
}) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.92, IOS_PRESS_SPRING);
        }}
        onPressOut={() => {
          scale.value = withSpring(1, IOS_PRESS_SPRING);
        }}
        hitSlop={4}
        style={[
          styles.circleGlassButton,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.ios.glassBg,
            borderColor: colors.ios.glassBorder,
            borderTopColor: colors.ios.glassHighlight,
            shadowColor: isDark ? "#000000" : "#0F172A",
            shadowOpacity: isDark ? 0.34 : 0.06,
            elevation: isDark ? 6 : 2,
          },
        ]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

/**
 * Crisp zero-overhead static connection indicator (avoids continuous 60fps Choreographer invalidations).
 */
function LivePulseDot({ color, active }: { color: string; active: boolean }) {
  return (
    <View style={styles.liveDotWrap} pointerEvents="none">
      {active ? (
        <View
          style={[styles.liveDotHalo, { backgroundColor: color, opacity: 0.24 }]}
        />
      ) : null}
      <View style={[styles.liveDotCore, { backgroundColor: color }]} />
    </View>
  );
}

function Header<T extends BaseTab>({
  title,
  leftAccessory,
  rightAccessory,
  rightAccessoryWidth: _rightAccessoryWidth,
  onBack,
  tabs,
  activeTabId,
  onTabPress,
  onTabClose,
  onNewTab,
  renderTab,
  colors,
  showBottomBorder: _showBottomBorder = false,
  getTabWidth = defaultGetTabWidth,
}: HeaderProps<T>) {
  const navigation = useNavigation();
  const { fonts, isDark } = useTheme();
  const { status: connectionStatus } = useConnection();
  const { setDrawerContentVariant } = usePlugins();
  const { top: topInset } = useSafeAreaInsets();
  const tabsListRef = useRef<FlatList>(null);
  const prevTabIds = useRef<string[]>(tabs?.map((t) => t.id) ?? []);
  const prevTabCount = useRef<number>(tabs?.length ?? 0);
  const scrollOffset = useRef(0);
  const [newTabIds, setNewTabIds] = useState<Set<string>>(new Set());

  const leftPillScale = useSharedValue(1);
  const leftPillAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: leftPillScale.value }],
  }));

  const isConnected = connectionStatus === "connected";

  const triggerLightHaptic = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const openDrawer = () => {
    setDrawerContentVariant("default");
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const openDrawerWithHaptic = () => {
    triggerLightHaptic();
    openDrawer();
  };

  const handleBackPress = () => {
    triggerLightHaptic();
    onBack?.();
  };

  const tabWidth = getTabWidth(tabs?.length || 0);

  useEffect(() => {
    if (!tabs) return;

    const currentIds = tabs.map((t) => t.id);
    const addedIds = currentIds.filter((id) => !prevTabIds.current.includes(id));
    const wasTabRemoved = tabs.length < prevTabCount.current;

    if (addedIds.length > 0) {
      setNewTabIds(new Set(addedIds));
      setTimeout(() => {
        tabsListRef.current?.scrollToEnd({ animated: true });
      }, 50);
      setTimeout(() => setNewTabIds(new Set()), 300);
    }

    if (wasTabRemoved && tabs.length > 0) {
      const newContentWidth = tabs.length * (tabWidth + 2);
      const maxOffset = Math.max(0, newContentWidth - 200);
      if (scrollOffset.current > maxOffset) {
        setTimeout(() => {
          tabsListRef.current?.scrollToOffset({
            offset: maxOffset,
            animated: true,
          });
        }, 50);
      }
    }

    prevTabIds.current = currentIds;
    prevTabCount.current = tabs.length;
  }, [tabs, tabWidth]);

  const renderTabItem = useCallback(
    ({ item, index }: { item: T; index: number }): React.ReactElement | null => {
      if (!renderTab || !tabs || !activeTabId) return null;

      const isActive = activeTabId === item.id;
      const isLast = index === tabs.length - 1;
      const nextTabIsActive =
        index < tabs.length - 1 && tabs[index + 1].id === activeTabId;
      const showDivider = !isLast && !isActive && !nextTabIsActive;
      const isNew = newTabIds.has(item.id);

      return renderTab(
        item,
        isActive,
        isLast,
        showDivider,
        tabWidth,
        () => onTabPress?.(item.id),
        () => onTabClose?.(item.id),
        isNew
      );
    },
    [renderTab, tabs, activeTabId, tabWidth, newTabIds, onTabPress, onTabClose]
  );

  const floatingGlassStyle = {
    backgroundColor: colors.ios.glassBg,
    borderColor: colors.ios.glassBorder,
    borderTopColor: colors.ios.glassHighlight,
    shadowColor: isDark ? "#000000" : "#0F172A",
    shadowOpacity: isDark ? 0.34 : 0.06,
    elevation: isDark ? 6 : 2,
  };

  const headerHeight =
    topInset + HEADER_TOP_GAP + HEADER_PILL_HEIGHT + HEADER_BOTTOM_GAP;
  const spacer = <View style={{ height: headerHeight }} />;

  // 1. Sub-Screen iOS Navigation Header (Settings, Theme, Details)
  if ((!tabs || tabs.length === 0) && onBack) {
    return (
      <>
        {spacer}
        <View
          style={[styles.floatingOuter, { top: topInset + HEADER_TOP_GAP }]}
          pointerEvents="box-none"
        >
        <View
          style={styles.floatingRow}
          pointerEvents="box-none"
        >
          <LiquidGlassCircleButton
            onPress={handleBackPress}
            colors={colors}
            isDark={isDark}
            size={42}
          >
            <IosIcon name="back" size={18} color={colors.fg.default} />
          </LiquidGlassCircleButton>

          {leftAccessory}

          <View style={styles.centeredSubTitleWrap}>
            {title ? (
              <Text
                style={[
                  styles.centeredSubTitle,
                  { color: colors.fg.default, fontFamily: fonts.sans.semibold },
                ]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {title}
              </Text>
            ) : null}
          </View>

          {rightAccessory ? (
            <View style={[styles.rightGlassPill, floatingGlassStyle]}>
              {rightAccessory}
            </View>
          ) : (
            <View style={styles.rightBalanceSpacer} />
          )}
        </View>
        </View>
      </>
    );
  }

  // 2. Main Workspace Grouped Action Glass Header
  if (!tabs || tabs.length === 0) {
    return (
      <>
        {spacer}
        <View
          style={[styles.floatingOuter, { top: topInset + HEADER_TOP_GAP }]}
          pointerEvents="box-none"
        >
        <View
          style={styles.floatingRow}
          pointerEvents="box-none"
        >
          {/* Left Identity Liquid-Glass Pill */}
          <Animated.View style={[styles.leftPillMaxWidth, leftPillAnimatedStyle]}>
            <Pressable
              onPress={openDrawerWithHaptic}
              onPressIn={() => {
                leftPillScale.value = withSpring(0.95, IOS_PRESS_SPRING);
              }}
              onPressOut={() => {
                leftPillScale.value = withSpring(1, IOS_PRESS_SPRING);
              }}
              style={[styles.leftBrandGlassPill, floatingGlassStyle]}
            >
              <View
                style={[
                  styles.concentricIconOrb,
                  {
                    backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.05)",
                    borderColor: colors.ios.hairline,
                  },
                ]}
              >
                <IosIcon name="sidebar" size={15} color={colors.fg.default} />
              </View>
              {leftAccessory}
              {title ? (
                <Text
                  style={[
                    styles.brandPillTitle,
                    { color: colors.fg.default, fontFamily: fonts.sans.semibold },
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {title}
                </Text>
              ) : null}
            </Pressable>
          </Animated.View>

          {/* Right Grouped Action & Status Liquid-Glass Cluster */}
          <View
            style={[
              styles.rightGlassPill,
              floatingGlassStyle,
              { paddingHorizontal: rightAccessory ? 8 : 11 },
            ]}
          >
            <View style={styles.liveChipRow}>
              <LivePulseDot
                color={isConnected ? colors.ios.green : colors.fg.subtle}
                active={isConnected}
              />
              {!rightAccessory ? (
                <Text
                  style={[
                    styles.liveStateText,
                    {
                      color: isConnected ? colors.ios.green : colors.fg.muted,
                      fontFamily: fonts.sans.semibold,
                    },
                  ]}
                >
                  {isConnected ? "Live" : "Offline"}
                </Text>
              ) : null}
            </View>

            {rightAccessory ? (
              <>
                <View
                  style={[
                    styles.verticalSeparator,
                    { backgroundColor: colors.ios.hairline },
                  ]}
                />
                <View style={styles.rightAccessoryInner}>{rightAccessory}</View>
              </>
            ) : null}
          </View>
        </View>
        </View>
      </>
    );
  }

  // 3. Multi-Tab Liquid-Glass Header (Browser / Tabbed Workspace)
  return (
    <>
      {spacer}
      <View
        style={[styles.floatingOuter, { top: topInset + HEADER_TOP_GAP }]}
        pointerEvents="box-none"
      >
      <View
        style={styles.floatingRow}
        pointerEvents="box-none"
      >
        <LiquidGlassCircleButton
          onPress={openDrawerWithHaptic}
          colors={colors}
          isDark={isDark}
          size={42}
        >
          <IosIcon name="sidebar" size={18} color={colors.fg.default} />
        </LiquidGlassCircleButton>

        {leftAccessory}

        <View style={[styles.tabsGlassPill, floatingGlassStyle]}>
          <FlatList
            ref={tabsListRef}
            data={tabs}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyExtractor={(item) => item.id}
            renderItem={renderTabItem}
            getItemLayout={(_, index) => ({
              length: tabWidth + 2,
              offset: (tabWidth + 2) * index,
              index,
            })}
            onScroll={(e) => {
              scrollOffset.current = e.nativeEvent.contentOffset.x;
            }}
            scrollEventThrottle={16}
          />

          {onNewTab && (
            <TouchableOpacity
              onPress={() => {
                triggerLightHaptic();
                onNewTab?.();
              }}
              style={[
                styles.newTabButton,
                {
                  backgroundColor: colors.ios.navTrackBg,
                  borderColor: colors.ios.glassBorder,
                },
              ]}
              activeOpacity={0.68}
            >
              <IosIcon name="plus" size={15} color={colors.fg.default} />
            </TouchableOpacity>
          )}
        </View>

        {rightAccessory ? (
          <View style={[styles.rightGlassPill, floatingGlassStyle]}>
            {rightAccessory}
          </View>
        ) : null}
      </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  floatingOuter: {
    position: "absolute",
    left: 14,
    right: 14,
    zIndex: 12,
    alignItems: "center",
  },
  floatingRow: {
    width: "100%",
    maxWidth: 960,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  circleGlassButton: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  centeredSubTitleWrap: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  centeredSubTitle: {
    fontSize: 17,
    letterSpacing: -0.35,
    textAlign: "center",
  },
  rightBalanceSpacer: {
    width: 42,
    height: 42,
    flexShrink: 0,
  },
  leftPillMaxWidth: {
    flexShrink: 1,
    minWidth: 0,
    maxWidth: "66%",
  },
  leftBrandGlassPill: {
    height: HEADER_PILL_HEIGHT,
    borderRadius: 22,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 7,
    paddingRight: 14,
    gap: 8,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  concentricIconOrb: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  brandPillTitle: {
    fontSize: 15,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  rightGlassPill: {
    height: HEADER_PILL_HEIGHT,
    borderRadius: 22,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    gap: 7,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  liveChipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveStateText: {
    fontSize: 12.5,
    letterSpacing: -0.15,
  },
  verticalSeparator: {
    width: StyleSheet.hairlineWidth,
    height: 18,
  },
  rightAccessoryInner: {
    flexDirection: "row",
    alignItems: "center",
  },
  liveDotWrap: {
    width: 12,
    height: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  liveDotHalo: {
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  liveDotCore: {
    width: 6.5,
    height: 6.5,
    borderRadius: 3.25,
  },
  tabsGlassPill: {
    flex: 1,
    minWidth: 0,
    height: HEADER_PILL_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 22,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    paddingHorizontal: 5,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  scrollContent: {
    paddingLeft: 2,
    paddingRight: 4,
    alignItems: "center",
  },
  newTabButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
});

export default memo(Header) as typeof Header;
