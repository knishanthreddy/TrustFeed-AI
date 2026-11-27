// app/(auth)/welcome.tsx
import React from "react";
import {
  View, ScrollView, Dimensions, StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { Text, Button } from "@/components/ui";
import { useTheme } from "@/context/ThemeContext";
import { Colors, APP_NAME, APP_TAGLINE } from "@/constants";

const { width, height } = Dimensions.get("window");

const FEATURES = [
  { icon: "shield-checkmark" as const, title: "AI Trust Score",   desc: "Every post is analyzed by Gemini AI for factual accuracy." },
  { icon: "people"            as const, title: "Real Community",   desc: "Connect with verified users who share quality content." },
  { icon: "trending-up"       as const, title: "Smart Feed",       desc: "Your feed ranked by trustworthiness, not just engagement." },
];

export default function WelcomeScreen() {
  const { colors, isDark } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Hero gradient */}
      <LinearGradient
        colors={isDark
          ? ["#1a0533", "#0F0F1A"]
          : ["#EDE9FF", "#F5F5FF"]}
        style={styles.gradient}
      />

      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={styles.logoRow}>
            <View style={styles.logoBox}>
              <Ionicons name="shield-checkmark" size={28} color="#FFFFFF" />
            </View>
            <Text variant="h3" color={Colors.primary}>{APP_NAME}</Text>
          </View>

          {/* Hero text */}
          <View style={styles.heroSection}>
            <Text variant="h1" style={{ textAlign: "center", lineHeight: 42 }}>
              Social media{"\n"}
              <Text variant="h1" color={Colors.primary}>you can trust</Text>
            </Text>
            <Text
              variant="body"
              color={colors.subtext}
              style={{ textAlign: "center", marginTop: 12, lineHeight: 24 }}
            >
              {APP_TAGLINE}
            </Text>
          </View>

          {/* Feature cards */}
          <View style={styles.features}>
            {FEATURES.map((f) => (
              <View key={f.title} style={[styles.featureRow, { borderColor: colors.border }]}>
                <View style={[styles.featureIcon, { backgroundColor: Colors.primary + "20" }]}>
                  <Ionicons name={f.icon} size={22} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="label">{f.title}</Text>
                  <Text variant="caption" color={colors.subtext}>{f.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* CTA buttons */}
          <View style={styles.cta}>
            <Button size="lg" onPress={() => router.push("/(auth)/signup")}>
              Get Started Free
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onPress={() => router.push("/(auth)/login")}
            >
              I already have an account
            </Button>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    position: "absolute",
    top: 0, left: 0, right: 0,
    height: height * 0.4,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 40,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 40,
  },
  features: {
    gap: 12,
    marginBottom: 40,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cta: {
    gap: 12,
  },
});
