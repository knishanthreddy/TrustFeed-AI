// components/ui/TrustBadge.tsx
import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "./Text";
import { Colors } from "@/constants/theme";
import type { TrustScore } from "@/lib/gemini";

interface Props {
  trust: TrustScore;
  compact?: boolean;
}

const levelConfig = {
  high: {
    color: Colors.trustHigh,
    icon: "shield-checkmark-outline" as const,
    label: "Trusted",
    bg: "#052e16",
  },
  medium: {
    color: Colors.trustMedium,
    icon: "alert-circle-outline" as const,
    label: "Uncertain",
    bg: "#1c1200",
  },
  low: {
    color: Colors.trustLow,
    icon: "close-circle-outline" as const,
    label: "Flagged",
    bg: "#1f0505",
  },
};

export function TrustBadge({ trust, compact = false }: Props) {
  const cfg = levelConfig[trust.level];

  if (compact) {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          backgroundColor: cfg.bg,
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: cfg.color + "40",
        }}
      >
        <Ionicons name={cfg.icon} size={12} color={cfg.color} />
        <Text variant="subtext" color={cfg.color}>
          {trust.score}%
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: cfg.bg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: cfg.color + "40",
        padding: 12,
        gap: 8,
      }}
    >
      {/* Header row */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Ionicons name={cfg.icon} size={18} color={cfg.color} />
        <Text variant="label" color={cfg.color}>{cfg.label}</Text>
        <View style={{ flex: 1 }} />
        <Text variant="label" color={cfg.color}>{trust.score}%</Text>
      </View>

      {/* Progress bar */}
      <View style={{ height: 4, backgroundColor: "#ffffff15", borderRadius: 2 }}>
        <View
          style={{
            height: 4,
            width: `${trust.score}%`,
            backgroundColor: cfg.color,
            borderRadius: 2,
          }}
        />
      </View>

      {/* Reasoning */}
      <Text variant="caption" color={cfg.color + "CC"}>
        {trust.reasoning}
      </Text>

      {/* Flags */}
      {trust.flags.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {trust.flags.map((flag, i) => (
            <View
              key={i}
              style={{
                backgroundColor: cfg.color + "20",
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 12,
              }}
            >
              <Text variant="subtext" color={cfg.color}>{flag}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
