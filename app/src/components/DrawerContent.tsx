import { radius, typography } from "@/constants/themes";
import { useConnection } from "@/contexts/ConnectionContext";
import { useSessionRegistry } from "@/contexts/SessionRegistry";
import type { SessionItem } from "@/contexts/SessionRegistry";
import { useTheme } from "@/contexts/ThemeContext";
import { useApi, FileEntry } from "@/hooks/useApi";
import { gPI } from "@/plugins";
import { usePlugins } from "@/plugins/context";
import InfoSheet from "@/components/InfoSheet";
import InputModal from "@/components/InputModal";
import IosIcon from "@/components/IosIcon";
import KodoRunLogo from "@/components/KodoRunLogo";
import { Codex, OpenCode, ClaudeCode, Gemini, Antigravity, Cursor } from "@lobehub/icons-rn";
import { DrawerContentComponentProps, useDrawerStatus } from "@react-navigation/drawer";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import {
  ChevronDown,
  ChevronRight,
  CopyMinus,
  File,
  Folder,
  FolderOpen,
  HelpCircle,
  Home,
  LoaderCircle,
  MessageCircle,
  PencilLine,
  RefreshCw,
  Search,
  Settings,
  Trash,
  X,
} from "lucide-react-native";
import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Alert,
  Animated,
  Easing,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function SpinningLoader({ color, opacity = 1, size = 18 }: { color: string; opacity?: number; size?: number }) {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, [rotation]);

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <Animated.View style={{ transform: [{ rotate }], opacity }}>
      <LoaderCircle size={size} color={color} strokeWidth={2} />
    </Animated.View>
  );
}

const HIDE_SIDEBAR_SESSION_PLUGIN_IDS = new Set([
  "git",
  "ports",
  "processes",
  "http",
  "monitor",
  "tools",
]);

type EditorTreeNode = {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: EditorTreeNode[];
};

type TreeListItem = {
  node: EditorTreeNode;
  depth: number;
};

const sortEntries = (entries: FileEntry[]) => {
  return [...entries].sort((a, b) => {
    if (a.type !== b.type) {
      return a.type === "directory" ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
};

const toEditorTreeNodes = (entries: FileEntry[], parentPath: string): EditorTreeNode[] => {
  return sortEntries(entries).map((entry) => ({
    name: entry.name,
    type: entry.type,
    path: parentPath === "." ? entry.name : `${parentPath}/${entry.name}`,
    children: entry.type === "directory" ? [] : undefined,
  }));
};

const attachChildrenAtPath = (
  nodes: EditorTreeNode[],
  targetPath: string,
  children: EditorTreeNode[]
): EditorTreeNode[] => {
  return nodes.map((node) => {
    if (node.path === targetPath && node.type === "directory") {
      return { ...node, children };
    }

    if (!node.children || node.children.length === 0) {
      return node;
    }

    return {
      ...node,
      children: attachChildrenAtPath(node.children, targetPath, children),
    };
  });
};

const flattenTree = (
  nodes: EditorTreeNode[],
  expandedPaths: Set<string>,
  depth = 0
): TreeListItem[] => {
  const result: TreeListItem[] = [];

  for (const node of nodes) {
    result.push({ node, depth });
    if (node.type === "directory" && expandedPaths.has(node.path) && node.children?.length) {
      result.push(...flattenTree(node.children, expandedPaths, depth + 1));
    }
  }

  return result;
};

function TreeIcon({
  node,
  isExpanded,
  colors,
}: {
  node: EditorTreeNode;
  isExpanded: boolean;
  colors: any;
}) {
  if (node.type === "directory") {
    return isExpanded
      ? <FolderOpen size={16} color={colors.accent.default} strokeWidth={2} />
      : <Folder size={16} color={colors.accent.default} strokeWidth={2} />;
  }

  return <File size={16} color={colors.fg.muted} strokeWidth={2} />;
}

function SessionFileIcon({
  fileName: _fileName,
  colors,
}: {
  fileName: string;
  colors: any;
}) {
  return <File size={15} color={colors.fg.muted} strokeWidth={2} />;
}

function BackendSectionIcon({ backend, color }: { backend?: string; color: string }) {
  const Icon =
    backend === "codex"
      ? Codex
      : backend === "opencode"
        ? OpenCode
        : backend === "claude"
          ? ClaudeCode
          : backend === "gemini"
            ? Gemini
            : backend === "antigravity"
              ? Antigravity
              : backend === "cursor"
                ? Cursor
                : null;
  if (!Icon) return null;
  const BrandIcon = Icon as any;
  if (BrandIcon?.Color) {
    return React.createElement(BrandIcon.Color, { size: 15 });
  }
  return React.createElement(BrandIcon, { size: 15, color });
}

export default function DrawerContent(props: DrawerContentComponentProps) {
  const { colors, fonts, isDark } = useTheme();
  const { status, disconnect } = useConnection();
  const { fs } = useApi();
  const { t } = useTranslation();
  const {
    activeTabId: activePluginTabId,
    openTabs,
    getPlugin,
    openTab,
    drawerContentVariant,
    setDrawerContentVariant,
  } = usePlugins();
  const { registry } = useSessionRegistry();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [expandedBackends, setExpandedBackends] = useState<Set<string>>(new Set());
  const [editorTree, setEditorTree] = useState<EditorTreeNode[]>([]);
  const [expandedEditorDirs, setExpandedEditorDirs] = useState<Set<string>>(new Set());
  const [loadedEditorDirs, setLoadedEditorDirs] = useState<Set<string>>(new Set());
  const [loadingEditorDirs, setLoadingEditorDirs] = useState<Set<string>>(new Set());
  const [editorTreeError, setEditorTreeError] = useState<string | null>(null);
  const [selectedSessionAction, setSelectedSessionAction] = useState<SessionItem | null>(null);
  const [renameSessionTarget, setRenameSessionTarget] = useState<SessionItem | null>(null);
  const [pendingRenameSessionTarget, setPendingRenameSessionTarget] = useState<SessionItem | null>(null);
  const inputRef = useRef<TextInput>(null);

  const SESSIONS_LIMIT = 5;

  const handleViewAll = useCallback((backend: string) => {
    setExpandedBackends((prev) => new Set(prev).add(backend));
  }, []);

  const isConnected = status === "connected";
  const drawerStatus = useDrawerStatus();

  const handleCancelSearch = () => {
    setSearch("");
    setSearchFocused(false);
    Keyboard.dismiss();
    inputRef.current?.blur();
  };

  useEffect(() => {
    if (drawerStatus === "closed") {
      handleCancelSearch();
      setExpandedBackends(new Set());
      setDrawerContentVariant("default");
    }
  }, [drawerStatus, setDrawerContentVariant]);

  // Find active plugin id
  const activePlugin = openTabs.find((t) => t.id === activePluginTabId);
  const activePluginId = activePlugin?.pluginId ?? null;

  // Get sessions for the active plugin — reads live from useState registry
  // For explorer, show editor's open files instead (explorer has no sessions)
  const effectivePluginId = activePluginId === 'explorer' ? 'editor' : activePluginId;
  const reg = effectivePluginId ? (registry[effectivePluginId] ?? null) : null;
  const sessions = reg?.sessions ?? [];
  const activeSessionId = reg?.activeSessionId ?? null;

  const filteredSessions = [...sessions].reverse().filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase())
  );

  // Group sessions by backend for AI plugin; flat list for other plugins
  const isAiPlugin = effectivePluginId === 'ai';
  type SessionGroup = { backend: string; label: string; sessions: SessionItem[] };
  const AI_BACKEND_ORDER: { id: string; label: string }[] = [
    { id: 'opencode', label: 'OpenCode' },
    { id: 'codex', label: 'Codex' },
    { id: 'claude', label: 'Claude Code' },
    { id: 'gemini', label: 'Gemini' },
    { id: 'antigravity', label: 'Antigravity' },
    { id: 'cursor', label: 'Cursor' },
  ];
  const sessionGroups: SessionGroup[] = isAiPlugin
    ? (() => {
        const groups: SessionGroup[] = [];
        for (const entry of AI_BACKEND_ORDER) {
          const matching = filteredSessions.filter((s) =>
            entry.id === 'opencode' ? (!s.backend || s.backend === 'opencode') : s.backend === entry.id
          );
          if (matching.length > 0) {
            groups.push({ backend: entry.id, label: entry.label, sessions: matching });
          }
        }
        const knownIds = new Set(AI_BACKEND_ORDER.map((b) => b.id));
        const other = filteredSessions.filter((s) => s.backend && !knownIds.has(s.backend));
        if (other.length > 0) {
          groups.push({ backend: 'other', label: 'Other', sessions: other });
        }
        return groups;
      })()
    : filteredSessions.length > 0
    ? [{ backend: '', label: '', sessions: filteredSessions }]
    : [];

  const pluginDef = effectivePluginId ? getPlugin(effectivePluginId) : null;
  const pluginName = pluginDef?.name ?? t('drawer.sessionsDefault');
  const shouldHideSearchAndSessions = effectivePluginId
    ? HIDE_SIDEBAR_SESSION_PLUGIN_IDS.has(effectivePluginId)
    : false;

  const handleSessionPress = (id: string) => {
    // If viewing editor sessions from explorer tab, switch to editor first
    if (activePluginId === 'explorer') {
      openTab('editor');
    }
    reg?.onSessionPress(id);
    props.navigation.closeDrawer();
  };

  const handleSessionClose = (id: string) => {
    if (effectivePluginId !== "ai") {
      reg?.onSessionClose(id);
      return;
    }

    Alert.alert(
      t('drawer.deleteSessionTitle'),
      t('drawer.deleteSessionDesc'),
      [
        { text: t('common.cancel'), style: "cancel" },
        {
          text: t('common.delete'),
          style: "destructive",
          onPress: () => reg?.onSessionClose(id),
        },
      ],
    );
  };

  const handleSessionRenameStart = (id: string, currentTitle: string) => {
    if (!reg?.onSessionRename) return;
    const target = sessions.find((session) => session.id === id);
    if (!target) return;
    setRenameSessionTarget({ ...target, title: currentTitle });
  };

  const hideCreateButton = activePluginId === 'editor' || activePluginId === 'explorer';

  const handleCreate = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    reg?.onCreateSession();
    props.navigation.closeDrawer();
  };

  const closeDrawerThen = useCallback((action: () => void) => {
    action();
    // Collapse drawer quietly behind the newly pushed screen so Back lands cleanly on Workspace
    setTimeout(() => {
      props.navigation.closeDrawer();
    }, 180);
  }, [props.navigation]);

  const handleHomePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      t('drawer.goHomeTitle'),
      t('drawer.goHomeDesc'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.home'),
          style: 'destructive',
          onPress: () => {
            closeDrawerThen(() => {
              router.replace("/auth");
              if (isConnected) disconnect();
            });
          },
        },
      ]
    );
  };

  const handleSettings = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    closeDrawerThen(() => {
      router.push("/settings" as any);
    });
  };

  const handleHelp = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    closeDrawerThen(() => {
      router.push("/help" as any);
    });
  };

  const handleFeedback = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    closeDrawerThen(() => {
      router.push("/feedback" as any);
    });
  };

  const loadEditorDirectory = useCallback(async (dirPath: string) => {
    setLoadingEditorDirs((prev) => {
      const next = new Set(prev);
      next.add(dirPath);
      return next;
    });

    try {
      const entries = await fs.list(dirPath);
      const children = toEditorTreeNodes(entries, dirPath);

      if (dirPath === ".") {
        setEditorTree(children);
      } else {
        setEditorTree((prev) => attachChildrenAtPath(prev, dirPath, children));
      }

      setLoadedEditorDirs((prev) => {
        const next = new Set(prev);
        next.add(dirPath);
        return next;
      });
      setEditorTreeError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : t('drawer.failedLoadFiles');
      setEditorTreeError(message);
    } finally {
      setLoadingEditorDirs((prev) => {
        const next = new Set(prev);
        next.delete(dirPath);
        return next;
      });
    }
  }, [fs]);

  useEffect(() => {
    if (drawerStatus !== "open" || drawerContentVariant !== "editor-files") {
      return;
    }
    if (loadedEditorDirs.has(".")) {
      return;
    }
    void loadEditorDirectory(".");
  }, [drawerContentVariant, drawerStatus, loadEditorDirectory, loadedEditorDirs]);

  const handleEditorDirectoryToggle = useCallback((dirPath: string) => {
    const isExpanded = expandedEditorDirs.has(dirPath);
    if (isExpanded) {
      setExpandedEditorDirs((prev) => {
        const next = new Set(prev);
        next.delete(dirPath);
        return next;
      });
      return;
    }

    setExpandedEditorDirs((prev) => {
      const next = new Set(prev);
      next.add(dirPath);
      return next;
    });

    if (!loadedEditorDirs.has(dirPath) && !loadingEditorDirs.has(dirPath)) {
      void loadEditorDirectory(dirPath);
    }
  }, [expandedEditorDirs, loadedEditorDirs, loadingEditorDirs, loadEditorDirectory]);

  const handleEditorFileOpen = useCallback(async (filePath: string) => {
    setDrawerContentVariant("default");
    openTab("editor");
    props.navigation.closeDrawer();
    void gPI.editor.openFile(filePath).catch((error) => {
      const message = error instanceof Error ? error.message : t('drawer.failedOpenFile');
      Alert.alert(t('common.error'), message);
    });
  }, [openTab, props.navigation, setDrawerContentVariant]);

  const visibleEditorTree = flattenTree(editorTree, expandedEditorDirs);

  if (drawerContentVariant === "editor-files") {
    const isRootLoading = loadingEditorDirs.has(".") && editorTree.length === 0;
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg.base }}>
        <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
          <View style={styles.editorFilesHeader}>
            <Text style={[styles.editorFilesTitle, { color: colors.fg.muted, fontFamily: fonts.sans.medium }]}>
              {t('common.files')}
            </Text>
            <View style={styles.editorFilesHeaderActions}>
              <TouchableOpacity
                onPress={() => {
                  setDrawerContentVariant("default");
                  openTab("explorer");
                  props.navigation.closeDrawer();
                }}
                activeOpacity={0.7}
                style={[styles.editorFilesHeaderButton, { backgroundColor: colors.ios.pillBg }]}
              >
                <IosIcon name="folder" size={16} color={colors.fg.muted} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setLoadedEditorDirs(new Set());
                  setExpandedEditorDirs(new Set());
                  setEditorTree([]);
                  void loadEditorDirectory(".");
                }}
                activeOpacity={0.7}
                style={[styles.editorFilesHeaderButton, { backgroundColor: colors.ios.pillBg }]}
              >
                <IosIcon name="refresh" size={16} color={colors.fg.muted} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setExpandedEditorDirs(new Set())}
                activeOpacity={0.7}
                style={[styles.editorFilesHeaderButton, { backgroundColor: colors.ios.pillBg }]}
              >
                <IosIcon name="collapse" size={16} color={colors.fg.muted} />
              </TouchableOpacity>
            </View>
          </View>
          <View
            style={{
              height: StyleSheet.hairlineWidth,
              backgroundColor: colors.ios.hairline,
              marginTop: 4,
              marginBottom: 8,
            }}
          />

          {isRootLoading ? (
            <View style={[styles.emptyState, { paddingTop: 32 }]}>
              <SpinningLoader color={colors.fg.muted} opacity={0.6} />
              <Text style={[styles.emptyText, { color: colors.fg.subtle, fontFamily: fonts.sans.regular }]}>
                {t('drawer.loadingFiles')}
              </Text>
            </View>
          ) : editorTreeError ? (
            <View style={[styles.emptyState, { paddingTop: 32 }]}>
              <Text style={[styles.emptyText, { color: colors.fg.subtle, fontFamily: fonts.sans.regular }]}>
                {editorTreeError}
              </Text>
            </View>
          ) : visibleEditorTree.length === 0 ? (
            <View style={[styles.emptyState, { paddingTop: 32 }]}>
              <Text style={[styles.emptyText, { color: colors.fg.subtle, fontFamily: fonts.sans.regular }]}>
                {t('drawer.noFilesFound')}
              </Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator keyboardDismissMode="on-drag">
              {visibleEditorTree.map(({ node, depth }) => {
                const isDir = node.type === "directory";
                const isExpanded = expandedEditorDirs.has(node.path);
                const isLoading = loadingEditorDirs.has(node.path);
                return (
                  <TouchableOpacity
                    key={node.path}
                    onPress={() => {
                      if (isDir) {
                        handleEditorDirectoryToggle(node.path);
                        return;
                      }
                      void handleEditorFileOpen(node.path);
                    }}
                    activeOpacity={0.7}
                    style={[
                      styles.editorTreeRow,
                      {
                        paddingLeft: 14 + depth * 14,
                      },
                    ]}
                  >
                    {isDir ? (
                      <View style={styles.editorTreeChevron}>
                        <IosIcon
                          name={isExpanded ? "chevronDown" : "chevronRight"}
                          size={13}
                          color={colors.fg.subtle}
                        />
                      </View>
                    ) : (
                      <View style={styles.editorTreeChevron} />
                    )}

                    <View style={styles.editorTreeIcon}>
                      <TreeIcon node={node} isExpanded={isExpanded} colors={colors} />
                    </View>

                    <Text
                      numberOfLines={1}
                      style={[styles.editorTreeLabel, { color: colors.fg.default, fontFamily: fonts.sans.regular }]}
                    >
                      {node.name}
                    </Text>

                    {isLoading ? <SpinningLoader color={colors.fg.subtle} opacity={0.7} size={12} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.ios.groupedBg }}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Studio Sidebar Identity Capsule */}
        <View
          style={[
            styles.studioHeader,
            {
              backgroundColor: colors.ios.glassBg,
              borderColor: colors.ios.glassBorder,
              borderTopColor: colors.ios.glassHighlight,
            },
          ]}
        >
          <View style={styles.studioIdentityLeft}>
            <KodoRunLogo size={38} isDark={isDark} />
            <View>
              <Text style={[styles.studioTitle, { color: colors.fg.default, fontFamily: fonts.sans.semibold }]}>
                KodoRun
              </Text>
              <Text style={[styles.studioSub, { color: colors.fg.subtle, fontFamily: fonts.sans.regular }]}>
                {pluginName || "Studio"}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.connectionBadge,
              {
                backgroundColor: isConnected ? colors.ios.green + "1E" : colors.ios.navTrackBg,
                borderColor: isConnected ? colors.ios.green + "44" : colors.ios.glassBorder,
              },
            ]}
          >
            <View style={[styles.statusDot, { backgroundColor: isConnected ? colors.ios.green : colors.fg.subtle }]} />
            <Text
              style={[
                styles.connectionBadgeText,
                {
                  color: isConnected ? colors.ios.green : colors.fg.subtle,
                  fontFamily: fonts.sans.semibold,
                },
              ]}
            >
              {isConnected ? "LIVE" : "OFFLINE"}
            </Text>
          </View>
        </View>

        {!shouldHideSearchAndSessions ? (
          <>
            {/* Top: iOS Search Pill + Compose Orb */}
            <View style={styles.topRow}>
              <View
                style={[
                  styles.searchWrap,
                  {
                    backgroundColor: colors.ios.navTrackBg,
                    borderColor: colors.ios.glassBorder,
                  },
                ]}
              >
                <IosIcon name="search" size={16} color={colors.fg.subtle} />
                <TextInput
                  ref={inputRef}
                  style={[styles.searchInput, { color: colors.fg.default, fontFamily: fonts.sans.regular }]}
                  placeholder={t('drawer.searchPlaceholder')}
                  placeholderTextColor={colors.fg.subtle}
                  value={search}
                  onChangeText={setSearch}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                />
                {search.length > 0 ? (
                  <TouchableOpacity
                    onPress={() => setSearch("")}
                    activeOpacity={0.6}
                    hitSlop={8}
                  >
                    <IosIcon name="closeFilled" size={16} color={colors.fg.subtle} />
                  </TouchableOpacity>
                ) : null}
              </View>
              {(searchFocused || !hideCreateButton) && (
                <TouchableOpacity
                  onPress={searchFocused ? handleCancelSearch : handleCreate}
                  activeOpacity={0.7}
                  style={[
                    styles.createBtn,
                    {
                      backgroundColor: colors.ios.navTrackBg,
                      borderColor: colors.ios.glassBorder,
                    },
                  ]}
                >
                  <IosIcon
                    name={searchFocused ? "close" : "compose"}
                    size={18}
                    color={colors.fg.default}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Sessions */}
            <View style={styles.sessionsSection}>
              {effectivePluginId === 'ai' ? null : (
                <Text style={[styles.sessionsLabel, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold }]}>
                  {t('drawer.sessions', { name: pluginName })}
                </Text>
              )}

              {reg?.loading ? (
                <View style={styles.emptyState}>
                  <SpinningLoader color={colors.fg.muted} opacity={0.6} />
                  <Text style={[styles.emptyText, { color: colors.fg.subtle, fontFamily: fonts.sans.regular }]}>
                    {t('drawer.loadingSessions')}
                  </Text>
                </View>
              ) : filteredSessions.length === 0 ? (
                <View style={[styles.emptyState, { paddingTop: 50 }]}>
                  <IosIcon name="chat" size={28} color={colors.fg.subtle} />
                  <Text style={[styles.emptyText, { color: colors.fg.subtle, fontFamily: fonts.sans.regular }]}>
                    {t('drawer.noSessionsYet')}
                  </Text>
                </View>
              ) : (
                <ScrollView showsVerticalScrollIndicator keyboardDismissMode="on-drag" contentContainerStyle={{ paddingBottom: 14 }}>
                  {sessionGroups.map((group) => (
                    <View key={group.backend || 'default'} style={styles.sessionGroup}>
                      {group.label ? (
                        <View style={styles.groupHeaderRow}>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                            <BackendSectionIcon backend={group.backend} color={colors.fg.subtle} />
                            <Text style={[styles.groupLabel, { color: colors.fg.subtle, fontFamily: fonts.sans.semibold }]}>
                              {group.label}
                            </Text>
                          </View>
                          <View style={[styles.groupCountBadge, { backgroundColor: colors.ios.pillBg }]}>
                            <Text style={[styles.groupCountText, { color: colors.fg.muted, fontFamily: fonts.mono.medium }]}>
                              {group.sessions.length}
                            </Text>
                          </View>
                        </View>
                      ) : null}
                      {(() => {
                        const isExpanded = expandedBackends.has(group.backend);
                        const limited = isAiPlugin && !isExpanded && !search
                          ? group.sessions.slice(0, SESSIONS_LIMIT)
                          : group.sessions;
                        const hasMore = isAiPlugin && !isExpanded && !search && group.sessions.length > SESSIONS_LIMIT;
                        return (
                          <View
                            style={[
                              styles.groupCard,
                              {
                                backgroundColor: colors.ios.cardBg,
                                borderColor: colors.ios.hairline,
                              },
                            ]}
                          >
                            {limited.map((item, idx) => {
                              const isActive = item.id === activeSessionId;
                              const rawFileName = item.title.endsWith(" *")
                                ? item.title.slice(0, -2)
                                : item.title;
                              const showEditorFileIcon = effectivePluginId === "editor";
                              return (
                                <View key={item.id}>
                                  {idx > 0 ? (
                                    <View style={[styles.rowHairline, { backgroundColor: colors.ios.hairline }]} />
                                  ) : null}
                                  <TouchableOpacity
                                    onPress={() => handleSessionPress(item.id)}
                                    onLongPress={() => setSelectedSessionAction(item)}
                                    activeOpacity={0.7}
                                    style={[
                                      styles.sessionItem,
                                      {
                                        backgroundColor: isActive ? colors.ios.blue + "1E" : "transparent",
                                      },
                                    ]}
                                  >
                                    {showEditorFileIcon ? (
                                      <View style={styles.sessionFileIconWrap}>
                                        <SessionFileIcon fileName={rawFileName} colors={colors} />
                                      </View>
                                    ) : null}
                                    <Text
                                      style={[
                                        styles.sessionTitle,
                                        {
                                          color: isActive ? colors.ios.blue : colors.fg.default,
                                          fontFamily: isActive ? fonts.sans.semibold : fonts.sans.regular,
                                          flex: 1,
                                        },
                                      ]}
                                      numberOfLines={1}
                                    >
                                      {item.title}
                                    </Text>
                                    {isActive ? (
                                      <View style={[styles.activeSessionDot, { backgroundColor: colors.ios.blue }]} />
                                    ) : null}
                                  </TouchableOpacity>
                                </View>
                              );
                            })}
                            {hasMore && (
                              <TouchableOpacity
                                onPress={() => handleViewAll(group.backend)}
                                activeOpacity={0.7}
                                style={[styles.viewAllRow, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.ios.hairline }]}
                              >
                                <Text style={[styles.viewAllText, { color: colors.ios.blue, fontFamily: fonts.sans.medium }]}>
                                  {t('drawer.viewAll', { count: group.sessions.length - SESSIONS_LIMIT })}
                                </Text>
                                <IosIcon name="chevronDown" size={14} color={colors.ios.blue} />
                              </TouchableOpacity>
                            )}
                          </View>
                        );
                      })()}
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>
          </>
        ) : (
          <View style={[styles.sessionsSection, { justifyContent: 'flex-start' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, gap: 12 }}>
              <KodoRunLogo size={54} isDark={isDark} />
              <View style={{ justifyContent: 'center' }}>
                <Text style={{ fontSize: 20, fontFamily: 'PublicSans_700Bold', color: colors.fg.default, lineHeight: 26 }}>
                  KodoRun
                </Text>
                <Text style={{ fontSize: 12, fontFamily: fonts.sans.regular, color: colors.fg.subtle, lineHeight: 17 }}>
                  {t('auth.tagline')}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Bottom bar */}
        <View style={[styles.bottomBar, { borderTopColor: colors.ios.hairline }]}>
          <TouchableOpacity onPress={handleHomePress} style={[styles.bottomBtn, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]} activeOpacity={0.7}>
            <IosIcon name="home" size={18} color={colors.fg.default} />
            <Text style={[styles.bottomBtnLabel, { color: colors.fg.muted, fontFamily: fonts.sans.medium }]} numberOfLines={1}>{t('common.home')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSettings} style={[styles.bottomBtn, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]} activeOpacity={0.7}>
            <IosIcon name="settings" size={18} color={colors.fg.default} />
            <Text style={[styles.bottomBtnLabel, { color: colors.fg.muted, fontFamily: fonts.sans.medium }]} numberOfLines={1}>{t('common.settings')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleHelp} style={[styles.bottomBtn, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]} activeOpacity={0.7}>
            <IosIcon name="help" size={18} color={colors.fg.default} />
            <Text style={[styles.bottomBtnLabel, { color: colors.fg.muted, fontFamily: fonts.sans.medium }]} numberOfLines={1}>{t('common.help')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleFeedback} style={[styles.bottomBtn, { backgroundColor: colors.ios.cardBg, borderColor: colors.ios.hairline }]} activeOpacity={0.7}>
            <IosIcon name="feedback" size={18} color={colors.fg.default} />
            <Text style={[styles.bottomBtnLabel, { color: colors.fg.muted, fontFamily: fonts.sans.medium }]} numberOfLines={1}>{t('common.feedback')}</Text>
          </TouchableOpacity>
        </View>

        <InfoSheet
          visible={selectedSessionAction !== null}
          onClose={() => {
            setSelectedSessionAction(null);
            setPendingRenameSessionTarget(null);
          }}
          onAfterClose={() => {
            if (!pendingRenameSessionTarget) return;
            handleSessionRenameStart(pendingRenameSessionTarget.id, pendingRenameSessionTarget.title);
            setPendingRenameSessionTarget(null);
          }}
          title={selectedSessionAction?.title ?? t('drawer.sessionFallbackTitle')}
          description={t('drawer.sessionActions')}
        >
          <View
            style={{
              backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.035)",
              borderRadius: 14,
              borderCurve: "continuous",
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: colors.ios.hairline,
              overflow: "hidden",
              marginBottom: 8,
            }}
          >
            {reg?.onSessionRename ? (
              <>
                <TouchableOpacity
                  onPress={() => {
                    if (!selectedSessionAction) return;
                    setPendingRenameSessionTarget(selectedSessionAction);
                    setSelectedSessionAction(null);
                  }}
                  activeOpacity={0.7}
                  style={styles.sheetRow}
                >
                  <IosIcon name="compose" size={18} color={colors.ios.blue} />
                  <Text style={{ flex: 1, fontSize: typography.body, fontFamily: fonts.sans.medium, color: colors.fg.default }}>
                    {t('common.rename')}
                  </Text>
                  <IosIcon name="chevronRight" size={15} color={colors.fg.subtle} />
                </TouchableOpacity>
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.ios.hairline, marginLeft: 46 }} />
              </>
            ) : null}

            <TouchableOpacity
              onPress={() => {
                if (!selectedSessionAction) return;
                const id = selectedSessionAction.id;
                setSelectedSessionAction(null);
                handleSessionClose(id);
              }}
              activeOpacity={0.7}
              style={styles.sheetRow}
            >
              <IosIcon name="trash" size={18} color={colors.ios.red} />
              <Text style={{ flex: 1, fontSize: typography.body, fontFamily: fonts.sans.medium, color: colors.ios.red }}>
                {t('common.delete')}
              </Text>
              <IosIcon name="chevronRight" size={15} color={colors.ios.red} />
            </TouchableOpacity>
          </View>
        </InfoSheet>

        <InputModal
          visible={renameSessionTarget !== null}
          onCancel={() => setRenameSessionTarget(null)}
          onAccept={(value) => {
            const trimmed = value.trim();
            if (!trimmed || !renameSessionTarget || !reg?.onSessionRename) {
              setRenameSessionTarget(null);
              return;
            }
            reg.onSessionRename(renameSessionTarget.id, trimmed);
            setRenameSessionTarget(null);
          }}
          title={t('drawer.renameSession')}
          description={t('drawer.renameSessionDesc')}
          placeholder={t('drawer.sessionTitlePlaceholder')}
          acceptLabel={t('common.rename')}
          cancelLabel={t('common.cancel')}
          initialValue={renameSessionTarget?.title ?? ""}
        />

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  studioHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  studioIdentityLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  studioLogo: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  studioTitle: {
    fontSize: 15.5,
    letterSpacing: -0.25,
  },
  studioSub: {
    fontSize: 11.5,
    marginTop: 0.5,
  },
  connectionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  connectionBadgeText: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 10,
  },
  searchWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 13,
    height: 38,
    borderRadius: 999,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.body,
    height: 38,
  },
  createBtn: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
  },
  sessionsSection: {
    flex: 1,
    paddingHorizontal: 0,
    paddingTop: 2,
    gap: 4,
  },
  sessionsLabel: {
    fontSize: 12,
    letterSpacing: 0.3,
    textTransform: "uppercase",
    marginBottom: 6,
    paddingHorizontal: 16,
  },
  groupHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginTop: 12,
    marginBottom: 6,
  },
  groupLabel: {
    fontSize: 11.5,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  groupCountBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 999,
  },
  groupCountText: {
    fontSize: 10.5,
  },
  sessionGroup: {
    gap: 0,
  },
  groupCard: {
    marginHorizontal: 12,
    borderRadius: 14,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  rowHairline: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 14,
  },
  sessionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  activeSessionDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  sessionTitle: {
    fontSize: 13.5,
    letterSpacing: -0.1,
  },
  sheetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sessionFileIconWrap: {
    width: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  viewAllRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 10,
  },
  viewAllText: {
    fontSize: 13,
  },
  emptyState: {
    paddingTop: 20,
    paddingHorizontal: 14,
    alignItems: "center",
    gap: 8,
  },
  emptyText: {
    fontSize: typography.body,
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  bottomBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    gap: 3.5,
  },
  bottomBtnLabel: {
    fontSize: 9.5,
    letterSpacing: -0.1,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  editorFilesHeader: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  editorFilesHeaderButton: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  editorFilesHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  editorTreeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 14,
    height: 28,
    gap: 2,
  },
  editorTreeChevron: {
    width: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  editorTreeIcon: {
    width: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  editorTreeLabel: {
    flex: 1,
    fontSize: typography.body,
  },
  editorFilesTitle: {
    fontSize: typography.heading,
    opacity: 0.65,
  },
});
