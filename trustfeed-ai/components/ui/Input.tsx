// components/ui/Input.tsx
import React, { useState } from "react";
import { TextInput, View, TextInputProps, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";
import { Text } from "./Text";
import { Colors, Radius } from "@/constants/theme";

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  isPassword?: boolean;
}

export function Input({
  label,
  error,
  leftIcon,
  isPassword = false,
  style,
  ...rest
}: Props) {
  const { colors, isDark } = useTheme();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={{ gap: 6 }}>
      {label && (
        <Text variant="label" color={colors.subtext}>{label}</Text>
      )}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: isDark ? colors.surface : colors.bg,
          borderRadius: Radius.md,
          borderWidth: 1.5,
          borderColor: error ? Colors.trustLow : colors.border,
          paddingHorizontal: 14,
          paddingVertical: 12,
          gap: 10,
        }}
      >
        {leftIcon}
        <TextInput
          style={[
            {
              flex: 1,
              color: colors.text,
              fontSize: 15,
              fontFamily: "Inter_400Regular",
            },
            style,
          ]}
          placeholderTextColor={colors.muted}
          secureTextEntry={isPassword && !showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          {...rest}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color={colors.muted}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text variant="caption" color={Colors.trustLow}>{error}</Text>
      )}
    </View>
  );
}
