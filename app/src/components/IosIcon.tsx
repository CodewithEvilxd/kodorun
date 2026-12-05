import React from "react";
import { Platform, StyleProp, View, ViewStyle } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { SymbolView, SFSymbol } from "expo-symbols";
import Svg, { Path, Rect } from "react-native-svg";

export type IosIconName =
  | "ai"
  | "browser"
  | "editor"
  | "terminal"
  | "git"
  | "tabs"
  | "explorer"
  | "ports"
  | "processes"
  | "http"
  | "monitor"
  | "tools"
  | "brainrot"
  | "sidebar"
  | "home"
  | "settings"
  | "help"
  | "feedback"
  | "search"
  | "plus"
  | "close"
  | "closeFilled"
  | "back"
  | "forward"
  | "chevronRight"
  | "chevronDown"
  | "chevronUp"
  | "check"
  | "checkCircle"
  | "alertCircle"
  | "refresh"
  | "scan"
  | "history"
  | "compose"
  | "trash"
  | "appearance"
  | "fonts"
  | "code"
  | "bottomBar"
  | "language"
  | "storage"
  | "mic"
  | "send"
  | "stop"
  | "tune"
  | "info"
  | "copy"
  | "external"
  | "folder"
  | "folderOpen"
  | "file"
  | "ellipsis"
  | "ellipsisCircle"
  | "star"
  | "chat"
  | "collapse"
  | "sparkles"
  | "wifi";

interface IconMapping {
  sf: SFSymbol;
  sfFilled?: SFSymbol;
  ion: keyof typeof Ionicons.glyphMap;
  ionFilled?: keyof typeof Ionicons.glyphMap;
}

const ICON_MAP: Record<IosIconName, IconMapping> = {
  ai: { sf: "sparkles", sfFilled: "sparkles", ion: "sparkles-outline", ionFilled: "sparkles" },
  sparkles: { sf: "sparkles", sfFilled: "sparkles", ion: "sparkles-outline", ionFilled: "sparkles" },
  browser: { sf: "globe", sfFilled: "globe", ion: "globe-outline", ionFilled: "globe" },
  editor: {
    sf: "chevron.left.forwardslash.chevron.right",
    sfFilled: "chevron.left.forwardslash.chevron.right",
    ion: "code-slash-outline",
    ionFilled: "code-slash",
  },
  terminal: { sf: "terminal", sfFilled: "terminal.fill", ion: "terminal-outline", ionFilled: "terminal" },
  git: { sf: "arrow.triangle.branch", sfFilled: "arrow.triangle.branch", ion: "git-branch-outline", ionFilled: "git-branch" },
  tabs: { sf: "square.grid.2x2", sfFilled: "square.grid.2x2.fill", ion: "grid-outline", ionFilled: "grid" },
  explorer: { sf: "folder", sfFilled: "folder.fill", ion: "folder-outline", ionFilled: "folder" },
  ports: { sf: "cable.connector", sfFilled: "cable.connector", ion: "hardware-chip-outline", ionFilled: "hardware-chip" },
  processes: { sf: "cpu", sfFilled: "cpu", ion: "layers-outline", ionFilled: "layers" },
  http: { sf: "arrow.left.arrow.right", sfFilled: "arrow.left.arrow.right", ion: "swap-horizontal-outline", ionFilled: "swap-horizontal" },
  monitor: { sf: "waveform.path.ecg", sfFilled: "waveform.path.ecg", ion: "pulse-outline", ionFilled: "pulse" },
  tools: { sf: "wrench.and.screwdriver", sfFilled: "wrench.and.screwdriver.fill", ion: "build-outline", ionFilled: "build" },
  brainrot: { sf: "flame", sfFilled: "flame.fill", ion: "flame-outline", ionFilled: "flame" },
  sidebar: { sf: "sidebar.left", ion: "menu" },
  home: { sf: "house", sfFilled: "house.fill", ion: "home-outline", ionFilled: "home" },
  settings: { sf: "gearshape", sfFilled: "gearshape.fill", ion: "settings-outline", ionFilled: "settings" },
  help: { sf: "questionmark.circle", sfFilled: "questionmark.circle.fill", ion: "help-circle-outline", ionFilled: "help-circle" },
  feedback: { sf: "bubble.left.and.bubble.right", sfFilled: "bubble.left.and.bubble.right.fill", ion: "chatbubble-outline", ionFilled: "chatbubble" },
  search: { sf: "magnifyingglass", ion: "search" },
  plus: { sf: "plus", ion: "add" },
  close: { sf: "xmark", ion: "close" },
  closeFilled: { sf: "xmark.circle.fill", ion: "close-circle" },
  back: { sf: "chevron.left", ion: "chevron-back" },
  forward: { sf: "chevron.right", ion: "chevron-forward" },
  chevronRight: { sf: "chevron.right", ion: "chevron-forward" },
  chevronDown: { sf: "chevron.down", ion: "chevron-down" },
  chevronUp: { sf: "chevron.up", ion: "chevron-up" },
  check: { sf: "checkmark", ion: "checkmark" },
  checkCircle: { sf: "checkmark.circle.fill", ion: "checkmark-circle" },
  alertCircle: { sf: "exclamationmark.circle.fill", ion: "alert-circle" },
  refresh: { sf: "arrow.clockwise", ion: "refresh" },
  scan: { sf: "qrcode.viewfinder", ion: "scan" },
  history: { sf: "clock.arrow.circlepath", ion: "time-outline", ionFilled: "time" },
  compose: { sf: "square.and.pencil", ion: "create-outline", ionFilled: "create" },
  trash: { sf: "trash", sfFilled: "trash.fill", ion: "trash-outline", ionFilled: "trash" },
  appearance: { sf: "paintbrush", sfFilled: "paintbrush.fill", ion: "color-palette-outline", ionFilled: "color-palette" },
  fonts: { sf: "textformat", ion: "text" },
  code: { sf: "chevron.left.forwardslash.chevron.right", ion: "code-slash-outline", ionFilled: "code-slash" },
  bottomBar: { sf: "dock.rectangle", ion: "apps-outline", ionFilled: "apps" },
  language: { sf: "globe", ion: "language" },
  storage: { sf: "internaldrive", sfFilled: "internaldrive.fill", ion: "server-outline", ionFilled: "server" },
  mic: { sf: "mic", sfFilled: "mic.fill", ion: "mic-outline", ionFilled: "mic" },
  send: { sf: "arrow.up", ion: "arrow-up" },
  stop: { sf: "stop.fill", ion: "stop" },
  tune: { sf: "slider.horizontal.3", ion: "options-outline", ionFilled: "options" },
  info: { sf: "info.circle.fill", ion: "information-circle" },
  copy: { sf: "doc.on.doc", ion: "copy-outline" },
  external: { sf: "arrow.up.right", ion: "open-outline" },
  folder: { sf: "folder", sfFilled: "folder.fill", ion: "folder-outline", ionFilled: "folder" },
  folderOpen: { sf: "folder.fill", ion: "folder-open-outline", ionFilled: "folder-open" },
  file: { sf: "doc.text", sfFilled: "doc.text.fill", ion: "document-text-outline", ionFilled: "document-text" },
  ellipsis: { sf: "ellipsis", ion: "ellipsis-horizontal" },
  ellipsisCircle: { sf: "ellipsis.circle", ion: "ellipsis-horizontal" },
  star: { sf: "star", sfFilled: "star.fill", ion: "star-outline", ionFilled: "star" },
  chat: { sf: "bubble.left.and.bubble.right", ion: "chatbox-ellipses-outline", ionFilled: "chatbox-ellipses" },
  collapse: { sf: "rectangle.compress.vertical", ion: "contract-outline" },
  wifi: { sf: "wifi", ion: "wifi-outline", ionFilled: "wifi" },
};

export interface PluginIosMeta {
  iconName: IosIconName;
  badgeColor: string;
  badgeColorDark?: string;
}

export const PLUGIN_IOS_META: Record<string, PluginIosMeta> = {
  ai: { iconName: "ai", badgeColor: "#0A84FF" },
  browser: { iconName: "browser", badgeColor: "#007AFF" },
  editor: { iconName: "editor", badgeColor: "#32ADE6" },
  terminal: { iconName: "terminal", badgeColor: "#30D158" },
  git: { iconName: "git", badgeColor: "#FF9F0A" },
  tabs: { iconName: "tabs", badgeColor: "#636366" },
  explorer: { iconName: "explorer", badgeColor: "#0A84FF" },
  ports: { iconName: "ports", badgeColor: "#30B0C7" },
  processes: { iconName: "processes", badgeColor: "#FF9F0A" },
  http: { iconName: "http", badgeColor: "#0A84FF" },
  monitor: { iconName: "monitor", badgeColor: "#FF453A" },
  tools: { iconName: "tools", badgeColor: "#8E8E93" },
  brainrot: { iconName: "brainrot", badgeColor: "#FF3B30" },
};

export function getPluginIosIconName(pluginId: string): IosIconName {
  return PLUGIN_IOS_META[pluginId]?.iconName ?? "tabs";
}

function isLightColor(color: string): boolean {
  const hex = color.trim();
  if (!hex.startsWith("#")) return false;
  const normalized =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  if (normalized.length < 7) return false;
  const r = parseInt(normalized.slice(1, 3), 16);
  const g = parseInt(normalized.slice(3, 5), 16);
  const b = parseInt(normalized.slice(5, 7), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

function TerminalSvgGlyph({
  size,
  color,
  filled,
}: {
  size: number;
  color: string;
  filled: boolean;
}) {
  if (filled) {
    const promptStroke = isLightColor(color) ? "#0D0D10" : "#FFFFFF";
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="2.75" y="4.25" width="18.5" height="15.5" rx="4.2" fill={color} />
        <Path
          d="M7.6 9.6L10.6 12L7.6 14.4"
          stroke={promptStroke}
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M12.2 14.4H16.2"
          stroke={promptStroke}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="2.75"
        y="4.25"
        width="18.5"
        height="15.5"
        rx="4.2"
        stroke={color}
        strokeWidth={1.75}
      />
      <Path
        d="M7.6 9.6L10.6 12L7.6 14.4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12.2 14.4H16.2"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function SidebarSvgGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="2.75"
        y="4.25"
        width="18.5"
        height="15.5"
        rx="3.75"
        stroke={color}
        strokeWidth={1.75}
      />
      <Path d="M9.25 4.5v15" stroke={color} strokeWidth={1.75} />
      <Path d="M5.4 8.5h1.5" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
      <Path d="M5.4 11.75h1.5" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
    </Svg>
  );
}

function ScanViewfinderSvgGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4.2 8.2V6.2A2 2 0 0 1 6.2 4.2h2" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Path d="M15.8 4.2h2a2 2 0 0 1 2 2v2" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Path d="M19.8 15.8v2a2 2 0 0 1-2 2h-2" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Path d="M8.2 19.8h-2a2 2 0 0 1-2-2v-2" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Rect x="7.5" y="7.5" width="3.5" height="3.5" rx="0.9" stroke={color} strokeWidth={1.65} />
      <Rect x="13" y="7.5" width="3.5" height="3.5" rx="0.9" stroke={color} strokeWidth={1.65} />
      <Rect x="7.5" y="13" width="3.5" height="3.5" rx="0.9" stroke={color} strokeWidth={1.65} />
      <Path d="M13 13h1.6m1.9 0v1.8m-3.5 1.7h3.5" stroke={color} strokeWidth={1.65} strokeLinecap="round" />
    </Svg>
  );
}

interface IosIconProps {
  name: IosIconName;
  size?: number;
  color?: string;
  filled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function IosIcon({
  name,
  size = 20,
  color = "#FFFFFF",
  filled = false,
  style,
}: IosIconProps) {
  const entry = ICON_MAP[name];

  const renderFallback = () => {
    if (name === "back") {
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M15.25 5.75L8.75 12L15.25 18.25"
            stroke={color}
            strokeWidth={2.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    }
    if (name === "sidebar") {
      return <SidebarSvgGlyph size={size} color={color} />;
    }
    if (name === "scan") {
      return <ScanViewfinderSvgGlyph size={size} color={color} />;
    }
    if (name === "terminal") {
      return <TerminalSvgGlyph size={size} color={color} filled={filled} />;
    }
    const glyphName = filled && entry.ionFilled ? entry.ionFilled : entry.ion;
    return <Ionicons name={glyphName} size={size} color={color} />;
  };

  if (Platform.OS === "ios") {
    const sfName = filled && entry.sfFilled ? entry.sfFilled : entry.sf;
    return (
      <SymbolView
        name={sfName}
        size={size}
        tintColor={color}
        weight={filled ? "semibold" : "medium"}
        resizeMode="scaleAspectFit"
        style={style}
        fallback={renderFallback()}
      />
    );
  }

  return <View style={[{ alignItems: "center", justifyContent: "center" }, style]}>{renderFallback()}</View>;
}

interface IosIconBadgeProps {
  name: IosIconName;
  badgeColor: string;
  size?: number;
  iconSize?: number;
  borderRadius?: number;
  iconColor?: string;
  filled?: boolean;
}

export function IosIconBadge({
  name,
  badgeColor,
  size = 30,
  iconSize = Math.round(size * 0.56),
  borderRadius = Math.round(size * 0.27),
  iconColor = "#FFFFFF",
  filled = true,
}: IosIconBadgeProps) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius,
        borderCurve: "continuous",
        backgroundColor: badgeColor,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <IosIcon name={name} size={iconSize} color={iconColor} filled={name === "terminal" ? false : filled} />
    </View>
  );
}

export default IosIcon;
