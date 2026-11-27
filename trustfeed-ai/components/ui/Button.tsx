// components/ui/Button.tsx
import React from "react";
import {
  TouchableOpacity, ActivityIndicator, View, TouchableOpacityProps,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "./Text";
import { Colors } from "@/constants/theme";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size    = "sm" | "md" | "lg";

interface Props extends TouchableOpacityProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

const sizeClasses: Record<Size, string> = {
  sm: "px-4 py-2 rounded-xl",
  md: "px-6 py-3 rounded-2xl",
  lg: "px-8 py-4 rounded-2xl",
};

const textSizes: Record<Size, "caption" | "label" | "body"> = {
  sm: "caption",
  md: "label",
  lg: "body",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  children,
  onPress,
  disabled,
  style,
  ...rest
}: Props) {
  const { colors, isDark } = useTheme();

  const bgMap: Record<Variant, string> = {
    primary:   Colors.primary,
    secondary: isDark ? colors.card   : colors.border,
    ghost:     "transparent",
    danger:    Colors.trustLow,
  };

  const textColorMap: Record<Variant, string> = {
    primary:   "#FFFFFF",
    secondary: colors.text,
    ghost:     Colors.primary,
    danger:    "#FFFFFF",
  };

  const handlePress = async (e: any) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.(e);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      style={[
        {
          backgroundColor: bgMap[variant],
          opacity: disabled ? 0.5 : 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        },
        style,
      ]}
      className={sizeClasses[size]}
      activeOpacity={0.8}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColorMap[variant]} />
      ) : (
        <>
          {leftIcon}
          <Text variant={textSizes[size]} color={textColorMap[variant]}>
            {children}
          </Text>
          {rightIcon}
        </>
      )}
    </TouchableOpacity>
  );
}
