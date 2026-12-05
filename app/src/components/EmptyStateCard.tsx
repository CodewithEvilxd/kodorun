import IosIcon, { IosIconName } from "@/components/IosIcon";
import { useTheme } from "@/contexts/ThemeContext";
import React, { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface EmptyStateCardProps {
  icon: IosIconName;
  badgeColor: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionIcon?: IosIconName;
  onAction?: () => void;
  actionTint?: string;
  filledBadge?: boolean;
  bottomPadding?: number;
}

/**
 * Unboxed Apple HIG ContentUnavailableView-inspired empty state:
 * - Sits directly on the screen canvas without heavy outer cards or neon square halos
 * - Restrained circular symbol emblem, crisp copy hierarchy, and compact pill action
 */
function EmptyStateCard({
  icon,
  badgeColor,
  title,
  subtitle,
  actionLabel,
  actionIcon,
  onAction,
  actionTint,
  filledBadge = false,
  bottomPadding = 0,
}: EmptyStateCardProps) {
  const { colors, fonts, isDark } = useTheme();
  const ctaColor = actionTint ?? colors.ios.blue;

  return (
    <View style={[styles.wrap, { paddingBottom: bottomPadding }]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: isDark ? "rgba(255, 255, 255, 0.065)" : "rgba(0, 0, 0, 0.045)",
            borderColor: colors.ios.hairline,
          },
        ]}
      >
        <IosIcon
          name={icon}
          size={26}
          color={badgeColor === colors.fg.subtle ? colors.fg.muted : badgeColor}
          filled={filledBadge}
        />
      </View>

      <View style={styles.copyBlock}>
        <Text
          style={[
            styles.title,
            {
              color: colors.fg.default,
              fontFamily: fonts.sans.semibold,
            },
          ]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              {
                color: colors.fg.muted,
                fontFamily: fonts.sans.regular,
              },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          activeOpacity={0.8}
          style={[
            styles.ctaPill,
            {
              backgroundColor: ctaColor,
            },
          ]}
        >
          {actionIcon ? (
            <IosIcon name={actionIcon} size={15} color="#FFFFFF" />
          ) : null}
          <Text
            numberOfLines={1}
            style={[
              styles.ctaLabel,
              {
                fontFamily: fonts.sans.semibold,
              },
            ]}
          >
            {actionLabel}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export default memo(EmptyStateCard);

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 14,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  copyBlock: {
    alignItems: "center",
    gap: 5,
    maxWidth: 280,
  },
  title: {
    fontSize: 18,
    letterSpacing: -0.35,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    textAlign: "center",
  },
  ctaPill: {
    marginTop: 4,
    minHeight: 40,
    paddingHorizontal: 18,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  ctaLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    letterSpacing: -0.2,
  },
});
