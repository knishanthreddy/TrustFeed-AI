// app/(tabs)/profile.tsx
import React from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { Text, Card, Button, Avatar } from "@/components/ui";
import { Colors } from "@/constants";

export default function ProfileScreen() {
  const { colors, isDark, setMode } = useTheme();
  const { user, signOut } = useAuth();
  const { preferences } = usePreferences();

  const name = user?.user_metadata?.full_name || "Aarav Sharma";
  const handle = "@aarav_truthseeker";
  const reputationScore = 88;

  const toggleTheme = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMode(isDark ? "light" : "dark");
  };

  const handleSignOut = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await signOut();
    router.replace("/(auth)/welcome");
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Header Card */}
      <Card>
        <View style={{ alignItems: "center", gap: 10 }}>
          <View style={{ position: "relative" }}>
            <Avatar name={name} size={76} />
            <View style={styles.verifiedBadgeCircle}>
              <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
            </View>
          </View>

          <View style={{ alignItems: "center" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Text variant="h2">{name}</Text>
            </View>
            <Text variant="caption" color={colors.subtext}>
              {handle}
            </Text>
          </View>

          {/* Stats Bar */}
          <View
            style={[
              styles.statsRow,
              { borderTopColor: colors.border, borderBottomColor: colors.border },
            ]}
          >
            <View style={styles.statBox}>
              <Text variant="h3" color={Colors.primary}>
                {reputationScore}%
              </Text>
              <Text variant="subtext" color={colors.subtext}>
                Trust Rep
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text variant="h3">{preferences.interests.length}</Text>
              <Text variant="subtext" color={colors.subtext}>
                Interests
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text variant="h3">{preferences.factChecksCompletedCount || 14}</Text>
              <Text variant="subtext" color={colors.subtext}>
                Fact-Checks
              </Text>
            </View>
          </View>

          {/* Edit / Quick actions */}
          <View style={{ flexDirection: "row", gap: 10, width: "100%", marginTop: 4 }}>
            <Button
              variant="secondary"
              size="sm"
              style={{ flex: 1 }}
              onPress={() => router.push("/settings")}
            >
              Configure Preferences
            </Button>
            <Button
              variant="primary"
              size="sm"
              style={{ flex: 1 }}
              onPress={() => router.push("/compose")}
            >
              New Post ✍️
            </Button>
          </View>
        </View>
      </Card>

      {/* Active Interests Chips */}
      <Card>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <Text variant="label">MY ACTIVE INTERESTS</Text>
          <TouchableOpacity onPress={() => router.push("/onboarding")}>
            <Text variant="subtext" color={Colors.primary}>
              Edit in Onboarding
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {preferences.interests.map((int) => (
            <View
              key={int}
              style={[
                styles.interestPill,
                { backgroundColor: Colors.primary + "18" },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={12}
                color={Colors.primary}
              />
              <Text variant="subtext" color={Colors.primary}>
                {int}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Quick Settings & Navigation items */}
      <View style={{ gap: 8 }}>
        <Text variant="label" color={colors.subtext} style={{ paddingLeft: 4 }}>
          QUICK ACCESS & PREFERENCES
        </Text>

        <Card padding={0}>
          {/* Dark Mode toggle */}
          <View
            style={[
              styles.navRow,
              { borderBottomColor: colors.border, borderBottomWidth: 1 },
            ]}
          >
            <Ionicons
              name={isDark ? "moon" : "sunny"}
              size={20}
              color={colors.subtext}
              style={{ marginRight: 12 }}
            />
            <Text variant="label" style={{ flex: 1 }}>
              Dark Mode
            </Text>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: Colors.primary + "80" }}
              thumbColor={isDark ? Colors.primary : colors.muted}
            />
          </View>

          {/* Full Settings Screen */}
          <TouchableOpacity
            onPress={() => router.push("/settings")}
            style={[
              styles.navRow,
              { borderBottomColor: colors.border, borderBottomWidth: 1 },
            ]}
          >
            <Ionicons
              name="settings-outline"
              size={20}
              color={colors.subtext}
              style={{ marginRight: 12 }}
            />
            <View style={{ flex: 1 }}>
              <Text variant="label">Settings & Personalization</Text>
              <Text variant="subtext" color={colors.subtext}>
                Blocked topics, hidden posts, trust thresholds
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>

          {/* Forensic Image Studio */}
          <TouchableOpacity
            onPress={() => router.push("/image-verifier")}
            style={[
              styles.navRow,
              { borderBottomColor: colors.border, borderBottomWidth: 1 },
            ]}
          >
            <Ionicons
              name="scan-outline"
              size={20}
              color={colors.subtext}
              style={{ marginRight: 12 }}
            />
            <View style={{ flex: 1 }}>
              <Text variant="label">Image Forensic Lab</Text>
              <Text variant="subtext" color={colors.subtext}>
                Audit digital images for AI generation
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>

          {/* Content Submission & Pre-Audit */}
          <TouchableOpacity
            onPress={() => router.push("/content-preview")}
            style={[
              styles.navRow,
              { borderBottomColor: colors.border, borderBottomWidth: 1 },
            ]}
          >
            <Ionicons
              name="link-outline"
              size={20}
              color={colors.subtext}
              style={{ marginRight: 12 }}
            />
            <View style={{ flex: 1 }}>
              <Text variant="label">Content Submission & Pre-Audit</Text>
              <Text variant="subtext" color={colors.subtext}>
                Submit links, statements, or screenshots
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>

          {/* Re-run Onboarding tour */}
          <TouchableOpacity
            onPress={() => router.push("/onboarding")}
            style={styles.navRow}
          >
            <Ionicons
              name="compass-outline"
              size={20}
              color={colors.subtext}
              style={{ marginRight: 12 }}
            />
            <View style={{ flex: 1 }}>
              <Text variant="label">Personalization Wizard</Text>
              <Text variant="subtext" color={colors.subtext}>
                Re-select interests and unwanted topics
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        </Card>
      </View>

      {/* Sign Out Button */}
      <Button
        variant="danger"
        size="lg"
        onPress={handleSignOut}
        style={{ marginTop: 8 }}
      >
        Sign Out
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  verifiedBadgeCircle: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  statsRow: {
    flexDirection: "row",
    width: "100%",
    paddingVertical: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
  },
  interestPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
});
