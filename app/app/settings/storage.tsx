import { useTheme } from "@/contexts/ThemeContext";
import Header, { useHeaderHeight } from "@/components/Header";
import IosIcon, { IosIconBadge } from "@/components/IosIcon";
import { kodorunApi, StorageFileInfo } from "@/lib/storage";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";

import React, { useCallback, useEffect, useState, useRef } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
} from "react-native";

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function StorageExplorerPage() {
  const { colors, fonts, radius, spacing } = useTheme();
  const router = useRouter();
  const headerHeight = useHeaderHeight();
  const { t } = useTranslation();

  const [files, setFiles] = useState<StorageFileInfo[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string>("");

  // Modal animations
  const [modalVisible, setModalVisible] = useState(false);
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  useEffect(() => {
    if (selectedFile) {
      setModalVisible(true);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 65,
          friction: 11,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setModalVisible(false);
      });
    }
  }, [selectedFile]);

  const loadFiles = useCallback(async () => {
    const list = await kodorunApi.storage.jsons.list();
    setFiles(list);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadFiles();
    setRefreshing(false);
  }, [loadFiles]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const openFile = async (name: string) => {
    const data = await kodorunApi.storage.jsons.read(name.replace('.json', ''));
    setFileContent(JSON.stringify(data, null, 2));
    setSelectedFile(name);
  };

  const closeModal = () => {
    setSelectedFile(null);
    setFileContent("");
  };

  const deleteFile = async () => {
    if (!selectedFile) return;
    await kodorunApi.storage.jsons.delete(selectedFile.replace('.json', ''));
    closeModal();
    loadFiles();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.ios.groupedBg }]}>
      <Header
        title={t('storage.title')}
        colors={colors}
        onBack={() => router.back()}
        rightAccessory={(
          <TouchableOpacity
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onRefresh();
            }}
            style={{ width: 34, height: 34, borderRadius: 11, borderCurve: "continuous", backgroundColor: colors.ios.pillBg, alignItems: "center", justifyContent: "center" }}
          >
            <IosIcon name="refresh" size={17} color={colors.fg.default} />
          </TouchableOpacity>
        )}
      />

      {/* Warning */}
      <View style={{
        marginHorizontal: 16,
        marginTop: 14,
        marginBottom: 12,
        padding: 13,
        backgroundColor: colors.ios.orange + '16',
        borderRadius: 14,
        borderCurve: "continuous",
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.ios.orange + '38',
        flexDirection: 'row',
        gap: spacing[3],
      }}>
        <IosIcon name="alertCircle" size={18} color={colors.ios.orange} filled style={{ marginTop: 1 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12.5, fontFamily: fonts.sans.semibold, color: colors.ios.orange, marginBottom: 3 }}>
            {t('storage.warningTitle')}
          </Text>
          <Text style={{ fontSize: 11.5, fontFamily: fonts.sans.regular, color: colors.fg.muted, lineHeight: 16 }}>
            {t('storage.warningDesc')}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ width: "100%", maxWidth: 680, alignSelf: "center" }}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {files.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: spacing[8] }}>
            <IosIcon name="folderOpen" size={44} color={colors.fg.subtle} />
            <Text style={{
              fontSize: 14,
              fontFamily: fonts.sans.medium,
              color: colors.fg.muted,
              marginTop: spacing[3],
            }}>
              {t('storage.noFiles')}
            </Text>
          </View>
        ) : (
          <View style={[styles.section, { backgroundColor: colors.ios.cardBg, borderRadius: 14, borderCurve: "continuous", borderWidth: StyleSheet.hairlineWidth, borderColor: colors.ios.hairline, marginHorizontal: 16 }]}>
            {files.map((file, index) => (
              <React.Fragment key={file.name}>
                {index > 0 && (
                  <View style={[styles.divider, { backgroundColor: colors.ios.hairline, marginLeft: 56 }]} />
                )}
                <TouchableOpacity
                  style={[styles.fileRow, { paddingVertical: 11, paddingHorizontal: 14 }]}
                  onPress={() => openFile(file.name)}
                  activeOpacity={0.65}
                >
                  <View style={styles.rowLeft}>
                    <IosIconBadge
                      name="file"
                      badgeColor={colors.ios.purple}
                      size={32}
                      iconSize={16}
                      borderRadius={9}
                      filled
                    />
                    <View>
                      <Text style={{ fontSize: 14.5, fontFamily: fonts.mono.regular, color: colors.fg.default }}>
                        {file.name}
                      </Text>
                      <Text style={{ fontSize: 12, fontFamily: fonts.sans.regular, color: colors.fg.muted, marginTop: 1.5 }}>
                        {formatFileSize(file.size)}
                      </Text>
                    </View>
                  </View>
                  <IosIcon name="chevronRight" size={16} color={colors.fg.subtle} />
                </TouchableOpacity>
              </React.Fragment>
            ))}
          </View>
        )}

        <View style={{ height: spacing[8] }} />
      </ScrollView>

      {/* File Viewer Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={closeModal}
      >
        <View style={{ flex: 1 }}>
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              opacity: backdropOpacity,
            }}
          />
          <Animated.View style={[styles.modalContainer, { backgroundColor: colors.bg.base, transform: [{ translateY: slideAnim }] }]}>
            {/* Modal Header */}
            <View style={[styles.header, { backgroundColor: colors.bg.base, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.ios.hairline }]}>
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  closeModal();
                }}
                style={[styles.backButton, { borderRadius: 11, borderCurve: "continuous", backgroundColor: colors.ios.pillBg }]}
              >
                <IosIcon name="close" size={18} color={colors.fg.default} />
              </TouchableOpacity>
              <Text style={[styles.headerTitle, { color: colors.fg.default, fontFamily: fonts.mono.regular, fontSize: 14 }]} numberOfLines={1}>
                {selectedFile}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  deleteFile();
                }}
                style={[styles.backButton, { borderRadius: 11, borderCurve: "continuous", backgroundColor: colors.ios.red + '1A' }]}
              >
                <IosIcon name="trash" size={18} color={colors.ios.red} />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView
              style={{ flex: 1 }}
              horizontal
              showsHorizontalScrollIndicator
            >
              <ScrollView showsVerticalScrollIndicator>
                <Text
                  style={{
                    padding: spacing[3],
                    fontSize: 13,
                    fontFamily: fonts.mono.regular,
                    color: colors.fg.default,
                    lineHeight: 20,
                  }}
                  selectable
                >
                  {fileContent}
                </Text>
              </ScrollView>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    height: 56,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 17,
    flex: 1,
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
  section: {
    overflow: "hidden",
  },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: 1,
    marginLeft: 56,
  },
  modalContainer: {
    flex: 1,
  },
});
