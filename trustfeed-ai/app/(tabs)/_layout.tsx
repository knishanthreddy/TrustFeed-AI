// app/(tabs)/_layout.tsx
import React from "react";
import { Tabs, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants";

function TabBarIcon({
  name,
  focused,
  badgeCount,
}: {
  name: React.ComponentProps<typeof Ionicons>["name"];
  focused: boolean;
  badgeCount?: number;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Ionicons
        name={name}
        size={23}
        color={focused ? Colors.primary : colors.muted}
      />
      {badgeCount !== undefined && badgeCount > 0 && (
        <View
          style={{
            position: "absolute",
            top: -3,
            right: -8,
            backgroundColor: Colors.accent,
            borderRadius: 7,
            minWidth: 14,
            height: 14,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 3,
          }}
        >
          <View
            style={{
              width: 5,
              height: 5,
              borderRadius: 2.5,
              backgroundColor: "#FFFFFF",
            }}
          />
        </View>
      )}
      {focused && (
        <View
          style={{
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: Colors.primary,
            marginTop: 4,
          }}
        />
      )}
    </View>
  );
}

export default function TabLayout() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: "Inter_600SemiBold", fontSize: 18 },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 58 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 8,
          elevation: 0,
        },
        tabBarShowLabel: true,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {
          fontFamily: "Inter_500Medium",
          fontSize: 11,
          marginTop: 2,
        },
      }}
    >
      {/* 1. HOME FEED */}
      <Tabs.Screen
        name="feed"
        options={{
          title: "Home",
          headerTitle: "TrustFeed AI",
          headerLeft: () => (
            <View style={{ paddingLeft: 16 }}>
              <Ionicons name="shield-checkmark" size={24} color={Colors.primary} />
            </View>
          ),
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14, paddingRight: 16 }}>
              <TouchableOpacity
                onPress={() => router.push("/compose")}
                style={{
                  backgroundColor: Colors.primary + "18",
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Ionicons name="create-outline" size={16} color={Colors.primary} />
                <View>
                  <Ionicons name="add" size={0} />
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.push("/settings")}>
                <Ionicons name="options-outline" size={22} color={colors.text} />
              </TouchableOpacity>
            </View>
          ),
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? "home" : "home-outline"}
              focused={focused}
            />
          ),
        }}
      />

      {/* 2. EXPLORE */}
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          headerTitle: "Explore Truth & Trends",
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? "compass" : "compass-outline"}
              focused={focused}
            />
          ),
        }}
      />

      {/* 3. VERIFY (AI Fact-Checking & Image Verification) */}
      <Tabs.Screen
        name="verify"
        options={{
          title: "Verify",
          headerTitle: "AI Fact & Image Verifier",
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push("/image-verifier")}
              style={{ paddingRight: 16 }}
            >
              <Ionicons name="scan-outline" size={22} color={Colors.primary} />
            </TouchableOpacity>
          ),
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? "shield-checkmark" : "shield-checkmark-outline"}
              focused={focused}
            />
          ),
        }}
      />

      {/* 4. WELLBEING (Digital Wellbeing & Misinformation Meter) */}
      <Tabs.Screen
        name="wellbeing"
        options={{
          title: "Wellbeing",
          headerTitle: "Digital Wellbeing & Shield",
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? "heart-circle" : "heart-circle-outline"}
              focused={focused}
            />
          ),
        }}
      />

      {/* 5. PROFILE */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerTitle: "Trust Profile",
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push("/settings")}
              style={{ paddingRight: 16 }}
            >
              <Ionicons name="settings-outline" size={22} color={colors.text} />
            </TouchableOpacity>
          ),
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? "person" : "person-outline"}
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}
