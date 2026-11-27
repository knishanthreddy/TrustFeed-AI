// app/settings.tsx
import React, { useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/context/ThemeContext";
import { usePreferences } from "@/context/PreferencesContext";
import { Text, Card, Button } from "@/components/ui";
import { Colors } from "@/constants";
import {
  ALL_INTEREST_OPTIONS,
  UNWANTED_TOPIC_OPTIONS,
} from "@/lib/mockData";
import { FeedSortMode, InterestCategory } from "@/types";

export default function SettingsScreen() {
  const { colors, isDark, mode, setMode } = useTheme();
  const {
    preferences,
    toggleInterest,
    toggleUnwantedTopic,
    updateContentPreferences,
    setFeedAlgorithmMode,
    unhideAllPosts,
    unblockTopic,
    resetPreferences,
    saveToSupabase,
  } = usePreferences();

  const [syncing, setSyncing] = useState(false);

  const handleResetPreferences = () => {
    Alert.alert(
      "Reset All Preferences?",
      "This will restore default interests, unblock all topics, and unhide all posts.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            await resetPreferences();
            Alert.alert("Success", "All preferences have been reset to defaults.");
          },
        },
      ]
    );
  };

  const handleSyncSupabase = async () => {
    setSyncing(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const res = await saveToSupabase();
    setSyncing(false);
    Alert.alert(res.success ? "Cloud Sync" : "Sync Status", res.message);
  };

  const currentMode =
    preferences.contentPreferences.feedAlgorithmMode || "for_you";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 50 }}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. APPEARANCE */}
      <View style={{ gap: 8 }}>
        <Text variant="label" color={colors.subtext}>
          APPEARANCE & THEME
        </Text>
        <Card padding={0}>
          <View
            style={[
              styles.row,
              { borderBottomColor: colors.border, borderBottomWidth: 1 },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text variant="label">Dark Mode</Text>
              <Text variant="subtext" color={colors.subtext}>
                High-contrast OLED palette
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={(val) => setMode(val ? "dark" : "light")}
              trackColor={{ false: colors.border, true: Colors.primary + "80" }}
              thumbColor={isDark ? Colors.primary : colors.muted}
            />
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text variant="label">System Theme Sync</Text>
              <Text variant="subtext" color={colors.subtext}>
                Automatically follow device dark/light setting
              </Text>
            </View>
            <Switch
              value={mode === "system"}
              onValueChange={(val) => setMode(val ? "system" : isDark ? "dark" : "light")}
              trackColor={{ false: colors.border, true: Colors.primary + "80" }}
              thumbColor={mode === "system" ? Colors.primary : colors.muted}
            />
          </View>
        </Card>
      </View>

      {/* 2. ALGORITHM & TRUST SENSITIVITY */}
      <View style={{ gap: 8 }}>
        <Text variant="label" color={colors.subtext}>
          ALGORITHM & TRUST WEIGHTING
        </Text>
        <Card>
          <Text variant="label" style={{ marginBottom: 10 }}>
            Feed Prioritization Mode:
          </Text>

          <View style={{ gap: 8 }}>
            {[
              { id: "for_you", label: "Balanced Feed (Interests + High Trust)" },
              { id: "highest_trust", label: "Strict Truth (90%+ Verified Only)" },
              { id: "latest", label: "Chronological / Latest Updates" },
              { id: "science_tech", label: "Science & Technology Focus" },
            ].map((m) => {
              const isSelected = currentMode === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => setFeedAlgorithmMode(m.id as FeedSortMode)}
                  style={[
                    styles.modeOption,
                    {
                      backgroundColor: isSelected
                        ? Colors.primary + "20"
                        : colors.surface,
                      borderColor: isSelected ? Colors.primary : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={isSelected ? "radio-button-on" : "radio-button-off"}
                    size={18}
                    color={isSelected ? Colors.primary : colors.muted}
                  />
                  <Text
                    variant="label"
                    color={isSelected ? Colors.primary : colors.text}
                    style={{ flex: 1 }}
                  >
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View
            style={[
              styles.row,
              { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 14, paddingHorizontal: 0 },
            ]}
          >
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text variant="label">Filter Extreme Flags</Text>
              <Text variant="caption" color={colors.subtext}>
                Auto-remove low-trust medical/conspiracy claims
              </Text>
            </View>
            <Switch
              value={preferences.contentPreferences.filterExtremeFlags}
              onValueChange={(val) =>
                updateContentPreferences({ filterExtremeFlags: val })
              }
              trackColor={{ false: colors.border, true: Colors.primary + "80" }}
              thumbColor={
                preferences.contentPreferences.filterExtremeFlags
                  ? Colors.primary
                  : colors.muted
              }
            />
          </View>
        </Card>
      </View>

      {/* 3. BLOCKED TOPICS MANAGER */}
      <View style={{ gap: 8 }}>
        <Text variant="label" color={colors.subtext}>
          BLOCKED TOPICS ({preferences.blockedTopics.length})
        </Text>
        <Card>
          {preferences.blockedTopics.length === 0 ? (
            <Text variant="caption" color={colors.subtext}>
              No topics currently blocked. You can block any topic using the 3-dots
              menu on any post.
            </Text>
          ) : (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {preferences.blockedTopics.map((topic) => (
                <View
                  key={topic}
                  style={[
                    styles.blockedPill,
                    { backgroundColor: Colors.trustLow + "18" },
                  ]}
                >
                  <Text variant="subtext" color={Colors.trustLow}>
                    {topic}
                  </Text>
                  <TouchableOpacity
                    onPress={() => unblockTopic(topic)}
                    style={{ padding: 2 }}
                  >
                    <Ionicons
                      name="close-circle"
                      size={16}
                      color={Colors.trustLow}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </Card>
      </View>

      {/* 4. HIDDEN POSTS MANAGER */}
      <View style={{ gap: 8 }}>
        <Text variant="label" color={colors.subtext}>
          HIDDEN POSTS ({preferences.hiddenPostIds.length})
        </Text>
        <Card>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text variant="caption" color={colors.subtext}>
              {preferences.hiddenPostIds.length > 0
                ? `${preferences.hiddenPostIds.length} post(s) hidden from feed`
                : "No posts hidden"}
            </Text>
            {preferences.hiddenPostIds.length > 0 && (
              <Button
                variant="secondary"
                size="sm"
                onPress={() => {
                  unhideAllPosts();
                  Alert.alert("Restored", "All hidden posts restored to feed.");
                }}
              >
                Unhide All
              </Button>
            )}
          </View>
        </Card>
      </View>

      {/* 5. SUPABASE CLOUD SYNC */}
      <View style={{ gap: 8 }}>
        <Text variant="label" color={colors.subtext}>
          DATA & CLOUD PERSISTENCE
        </Text>
        <Card>
          <View style={{ gap: 6, marginBottom: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Ionicons name="cloud-done-outline" size={18} color={Colors.trustHigh} />
              <Text variant="label">Local Storage + Supabase Ready</Text>
            </View>
            <Text variant="caption" color={colors.subtext}>
              Your preferences are stored locally on device and can be backed up to
              your Supabase profiles table.
            </Text>
          </View>

          <Button
            variant="secondary"
            size="md"
            loading={syncing}
            onPress={handleSyncSupabase}
          >
            Sync Preferences to Supabase ☁️
          </Button>
        </Card>
      </View>

      {/* 6. RESET ALL PREFERENCES BUTTON */}
      <Button
        variant="danger"
        size="lg"
        onPress={handleResetPreferences}
        style={{ marginTop: 8 }}
      >
        Reset All Preferences
      </Button>

      {/* Version footer */}
      <Text
        variant="subtext"
        color={colors.muted}
        style={{ textAlign: "center", marginTop: 10 }}
      >
        TrustFeed AI v1.0.0 · Gemini 1.5 Flash Fact Engine
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  modeOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  blockedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
});
