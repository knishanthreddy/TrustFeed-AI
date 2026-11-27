// components/ui/Avatar.tsx
import React from "react";
import { View, Image, Text } from "react-native";
import { Colors, Radius } from "@/constants/theme";

interface Props {
  uri?: string | null;
  name?: string;
  size?: number;
}

function getInitials(name?: string) {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function hashColor(str: string) {
  const palette = [
    "#6C63FF", "#FF6584", "#43BCCD", "#F7CB73",
    "#7CFC00", "#FF8C69", "#9B59B6", "#3498DB",
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
}

export function Avatar({ uri, name, size = 40 }: Props) {
  const initials = getInitials(name);
  const bg = hashColor(name ?? "?");

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          color: "#FFFFFF",
          fontSize: size * 0.4,
          fontWeight: "700",
        }}
      >
        {initials}
      </Text>
    </View>
  );
}
