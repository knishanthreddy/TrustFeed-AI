// components/ui/Card.tsx
import React from "react";
import { View, ViewProps } from "react-native";
import { useTheme } from "@/context/ThemeContext";
import { Radius } from "@/constants/theme";

interface Props extends ViewProps {
  children: React.ReactNode;
  padding?: number;
}

export function Card({ children, style, padding = 16, ...rest }: Props) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: Radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 3,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
