// app/(tabs)/feed.tsx
import React, { useState, useMemo, useCallback } from "react";
import {
  FlatList,
  View,
  RefreshControl,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/context/ThemeContext";
import { usePreferences } from "@/context/PreferencesContext";
import { PostCard } from "@/components/feed";
import { Text, Button, Card } from "@/components/ui";
import { Colors } from "@/constants";
import { SAMPLE_POSTS, ALL_INTEREST_OPTIONS } from "@/lib/mockData";
import { rankPosts } from "@/lib/ranking";
import { FeedSortMode } from "@/types";

export default function FeedScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    preferences,
    setFeedAlgorithmMode,
    resetPreferences,
    unhideAllPosts,
  } = usePreferences();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [refreshing, setRefreshing] = useState(false);

  // Run the ranking algorithm on all posts
  const rankedItems = useMemo(() => {
    const scored = rankPosts(SAMPLE_POSTS, preferences, activeCategory);
    if (!searchQuery.trim()) return scored;
    const q = searchQuery.toLowerCase();
    return scored.filter(({ post }) => {
      return (
        post.content.toLowerCase().includes(q) ||
        post.author_name.toLowerCase().includes(q) ||
        post.author_handle.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [preferences, activeCategory, searchQuery]);

  const onRefresh = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 800));
    setRefreshing(false);
  }, []);

  const currentMode =
    preferences.contentPreferences.feedAlgorithmMode || "for_you";

  const handleModeChange = async (mode: FeedSortMode) => {
    await Haptics.selectionAsync();
    setFeedAlgorithmMode(mode);
  };

  const hiddenCount = preferences.hiddenPostIds.length;
  const blockedCount = preferences.blockedTopics.length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={rankedItems}
        keyExtractor={(item) => item.post.id}
        renderItem={({ item }) => (
          <PostCard
            post={item.post}
            matchScore={item.matchPercentage}
            reasonLabel={item.reasonLabel}
          />
        )}
        contentContainerStyle={{
          paddingTop: 8,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={{ marginBottom: 12 }}>
            {/* Search Input Bar */}
            <View style={styles.searchBarContainer}>
              <View
                style={[
                  styles.searchBar,
                  {
                    backgroundColor: isDark ? colors.surface : colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons name="search" size={18} color={colors.muted} />
                <TextInput
                  style={{
                    flex: 1,
                    color: colors.text,
                    fontSize: 14,
                    fontFamily: "Inter_400Regular",
                  }}
                  placeholder="Search claims, topics, authors, or keywords..."
                  placeholderTextColor={colors.muted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery("")}>
                    <Ionicons name="close-circle" size={18} color={colors.muted} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Quick Content Submission & Audit Banner */}
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/content-preview");
              }}
              style={{
                marginHorizontal: 16,
                marginBottom: 10,
                backgroundColor: isDark ? "#1E293B" : "#F0FDF4",
                borderColor: isDark ? "#334155" : "#BBF7D0",
                borderWidth: 1,
                borderRadius: 14,
                padding: 12,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: Colors.primary + "20",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 10,
                }}
              >
                <Ionicons name="shield-checkmark" size={20} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  variant="subtext"
                  color={colors.text}
                  style={{ fontWeight: "700", fontSize: 13 }}
                >
                  Submit Social Link, Claim or Image
                </Text>
                <Text
                  variant="caption"
                  color={colors.subtext}
                  style={{ fontSize: 11 }}
                >
                  Pre-audit Instagram, X, Reddit posts or screenshots
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: Colors.primary,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 8,
                }}
              >
                <Text variant="caption" color="#FFFFFF" style={{ fontWeight: "700" }}>
                  Audit ⚡
                </Text>
              </View>
            </TouchableOpacity>

            {/* Mode selection pills */}
            <View style={styles.modeTabsRow}>
              <TouchableOpacity
                onPress={() => handleModeChange("for_you")}
                style={[
                  styles.modeTab,
                  {
                    backgroundColor:
                      currentMode === "for_you"
                        ? Colors.primary
                        : colors.card,
                    borderColor:
                      currentMode === "for_you"
                        ? Colors.primary
                        : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="sparkles"
                  size={13}
                  color={currentMode === "for_you" ? "#FFFFFF" : colors.muted}
                />
                <Text
                  variant="subtext"
                  color={currentMode === "for_you" ? "#FFFFFF" : colors.text}
                  style={{ fontWeight: "600" }}
                >
                  For You
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleModeChange("highest_trust")}
                style={[
                  styles.modeTab,
                  {
                    backgroundColor:
                      currentMode === "highest_trust"
                        ? Colors.trustHigh
                        : colors.card,
                    borderColor:
                      currentMode === "highest_trust"
                        ? Colors.trustHigh
                        : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="shield-checkmark"
                  size={13}
                  color={
                    currentMode === "highest_trust" ? "#FFFFFF" : colors.muted
                  }
                />
                <Text
                  variant="subtext"
                  color={
                    currentMode === "highest_trust" ? "#FFFFFF" : colors.text
                  }
                  style={{ fontWeight: "600" }}
                >
                  Highest Trust
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleModeChange("latest")}
                style={[
                  styles.modeTab,
                  {
                    backgroundColor:
                      currentMode === "latest" ? Colors.primary : colors.card,
                    borderColor:
                      currentMode === "latest"
                        ? Colors.primary
                        : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="time-outline"
                  size={13}
                  color={currentMode === "latest" ? "#FFFFFF" : colors.muted}
                />
                <Text
                  variant="subtext"
                  color={currentMode === "latest" ? "#FFFFFF" : colors.text}
                  style={{ fontWeight: "600" }}
                >
                  Latest
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleModeChange("science_tech")}
                style={[
                  styles.modeTab,
                  {
                    backgroundColor:
                      currentMode === "science_tech"
                        ? Colors.primary
                        : colors.card,
                    borderColor:
                      currentMode === "science_tech"
                        ? Colors.primary
                        : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="planet-outline"
                  size={13}
                  color={
                    currentMode === "science_tech" ? "#FFFFFF" : colors.muted
                  }
                />
                <Text
                  variant="subtext"
                  color={
                    currentMode === "science_tech" ? "#FFFFFF" : colors.text
                  }
                  style={{ fontWeight: "600" }}
                >
                  Sci & Tech
                </Text>
              </TouchableOpacity>
            </View>

            {/* Horizontal Category Filter scroll */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryScroll}
            >
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  setActiveCategory("all");
                }}
                style={[
                  styles.categoryPill,
                  {
                    backgroundColor:
                      activeCategory === "all"
                        ? Colors.primary + "20"
                        : colors.card,
                    borderColor:
                      activeCategory === "all"
                        ? Colors.primary
                        : colors.border,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={
                    activeCategory === "all" ? Colors.primary : colors.subtext
                  }
                >
                  All ({rankedItems.length})
                </Text>
              </TouchableOpacity>

              {ALL_INTEREST_OPTIONS.map((cat) => {
                const isSelected = activeCategory === cat.id;
                const isInterested = preferences.interests.includes(cat.id as any);
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setActiveCategory(cat.id);
                    }}
                    style={[
                      styles.categoryPill,
                      {
                        backgroundColor: isSelected
                          ? Colors.primary + "20"
                          : colors.card,
                        borderColor: isSelected
                          ? Colors.primary
                          : colors.border,
                      },
                    ]}
                  >
                    <Text
                      variant="caption"
                      color={isSelected ? Colors.primary : colors.subtext}
                    >
                      {cat.name} {isInterested ? "★" : ""}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Filter notices */}
            {(hiddenCount > 0 || blockedCount > 0) && (
              <View
                style={[
                  styles.filterNoticeBar,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color={Colors.primary}
                />
                <Text
                  variant="subtext"
                  color={colors.subtext}
                  style={{ flex: 1 }}
                >
                  {hiddenCount > 0 ? `${hiddenCount} hidden post(s)` : ""}
                  {hiddenCount > 0 && blockedCount > 0 ? " · " : ""}
                  {blockedCount > 0 ? `${blockedCount} blocked topic(s)` : ""}
                </Text>
                {hiddenCount > 0 && (
                  <TouchableOpacity onPress={unhideAllPosts}>
                    <Text variant="subtext" color={Colors.primary}>
                      Unhide all
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View
              style={[
                styles.emptyIconBox,
                { backgroundColor: Colors.primary + "18" },
              ]}
            >
              <Ionicons
                name="filter-circle-outline"
                size={48}
                color={Colors.primary}
              />
            </View>
            <Text variant="h3" style={{ textAlign: "center", marginTop: 14 }}>
              No Posts Match Your Filters
            </Text>
            <Text
              variant="caption"
              color={colors.subtext}
              style={{ textAlign: "center", marginTop: 6, maxWidth: 280 }}
            >
              Try clearing your search query or restoring default preferences.
            </Text>

            <View style={{ gap: 10, marginTop: 20, width: "100%", maxWidth: 240 }}>
              {searchQuery.length > 0 && (
                <Button
                  variant="secondary"
                  size="md"
                  onPress={() => setSearchQuery("")}
                >
                  Clear Search Query
                </Button>
              )}
              <Button
                variant="primary"
                size="md"
                onPress={() => setActiveCategory("all")}
              >
                Show All Categories
              </Button>
              <Button
                variant="ghost"
                size="md"
                onPress={async () => {
                  await resetPreferences();
                  Alert.alert("Preferences Reset", "Default settings restored!");
                }}
              >
                Reset Preferences
              </Button>
            </View>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchBarContainer: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modeTabsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 10,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 4,
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterNoticeBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 36,
    marginTop: 30,
  },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});
