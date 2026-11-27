// app/index.tsx
import React, { useEffect, useState } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { usePreferences } from "@/context/PreferencesContext";
import { useTheme } from "@/context/ThemeContext";
import { Text, Button } from "@/components/ui";
import { Colors } from "@/constants";

const { height } = Dimensions.get("window");

export default function SplashScreen() {
  const { preferences, isLoading } = usePreferences();
  const { colors, isDark } = useTheme();
  const [autoNavigated, setAutoNavigated] = useState(false);

  useEffect(() => {
    if (isLoading || autoNavigated) return;

    // Smooth splash dwell for 1.8 seconds before transition
    const timer = setTimeout(() => {
      setAutoNavigated(true);
      if (!preferences.onboardingCompleted) {
        router.replace("/onboarding");
      } else {
        router.replace("/(tabs)/feed");
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [isLoading, preferences.onboardingCompleted, autoNavigated]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Background ambient lighting */}
      <LinearGradient
        colors={
          isDark
            ? ["#1e144a", "#0F0F1A", "#080811"]
            : ["#EDE8FF", "#F5F5FF", "#FFFFFF"]
        }
        style={styles.gradient}
      />

      {/* Center glowing logo */}
      <View style={styles.centerBox}>
        <View style={styles.glowOuter}>
          <View style={styles.glowInner}>
            <Ionicons name="shield-checkmark" size={60} color="#FFFFFF" />
          </View>
        </View>

        <View style={{ alignItems: "center", marginTop: 24, gap: 6 }}>
          <Text variant="h1" style={{ fontSize: 32, letterSpacing: -0.5 }}>
            Trust<Text variant="h1" color={Colors.primary}>Feed</Text> AI
          </Text>
          <Text variant="caption" color={colors.subtext} style={{ textAlign: "center", maxWidth: 260 }}>
            Fact-checked social intelligence, ranked by truth & wellbeing
          </Text>
        </View>
      </View>

      {/* Bottom controls / status */}
      <View style={styles.bottomSection}>
        <View style={styles.loadingRow}>
          <View style={[styles.dot, { backgroundColor: Colors.primary }]} />
          <Text variant="subtext" color={colors.muted}>
            {isLoading ? "Loading personalized trust weights..." : "Initializing feed engine..."}
          </Text>
        </View>

        {/* Quick manual bypass buttons for testing */}
        <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
          <Button
            size="sm"
            variant="secondary"
            onPress={() => router.replace("/onboarding")}
          >
            Onboarding Tour
          </Button>
          <Button
            size="sm"
            variant="primary"
            onPress={() => router.replace("/(tabs)/feed")}
          >
            Jump to Feed →
          </Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 50,
  },
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  glowOuter: {
    width: 120,
    height: 120,
    borderRadius: 36,
    backgroundColor: Colors.primary + "28",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.primary + "60",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
  glowInner: {
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomSection: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
