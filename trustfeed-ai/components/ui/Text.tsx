// components/ui/Text.tsx
import React from "react";
import { Text as RNText, TextProps } from "react-native";
import { useTheme } from "@/context/ThemeContext";

type Variant = "h1" | "h2" | "h3" | "body" | "caption" | "label" | "subtext";

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  children: React.ReactNode;
}

const variantClasses: Record<Variant, string> = {
  h1:      "text-3xl font-bold leading-tight",
  h2:      "text-2xl font-bold leading-snug",
  h3:      "text-xl font-semibold leading-snug",
  body:    "text-base font-normal leading-relaxed",
  caption: "text-sm font-normal leading-normal",
  label:   "text-sm font-medium leading-normal",
  subtext: "text-xs font-normal leading-normal",
};

export function Text({ variant = "body", color, style, children, ...rest }: Props) {
  const { colors } = useTheme();

  return (
    <RNText
      style={[
        { color: color ?? colors.text },
        style,
      ]}
      className={variantClasses[variant]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
