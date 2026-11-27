// app/(tabs)/explore.tsx
import React, { useState, useMemo } from "react";
import {
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/context/ThemeContext";
import { usePreferences } from "@/context/PreferencesContext";
import { Text, Card } from "@/components/ui";
import { PostCard } from "@/components/feed";
import { Colors } from "@/constants";
import {
  SAMPLE_POSTS,
  ALL_INTEREST_OPTIONS,
  SAMPLE_VERIFICATIONS,
} from "@/lib/mockData";

export default function ExploreScreen() {
  const { colors, isDark } = useTheme();
  const { preferences, toggleInterest } = usePreferences();
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Filter posts based on query or tag
  const filteredPosts = useMemo(() => {
    return SAMPLE_POSTS.filter((post) => {
      if (selectedTag && !post.tags.includes(selectedTag)) {
        return false;
      }
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        post.content.toLowerCase().includes(q) ||
        post.author_name.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, selectedTag]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Search bar */}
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
            fontSize: 15,
            fontFamily: "Inter_400Regular",
          }}
          placeholder="Search claims, scientific topics, authors..."
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Content Submission & Pre-Audit Quick Card */}
      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push("/content-preview");
        }}
        style={{
          backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 16,
          padding: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", flex: 1, marginRight: 10 }}>
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              backgroundColor: Colors.primary + "18",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <Ionicons name="link-outline" size={20} color={Colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="label">Submit External Post or Link</Text>
            <Text variant="caption" color={colors.subtext}>
              Audit claims from X, Instagram, Reddit or screenshots
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </TouchableOpacity>

      {/* Quick Explore Tag Chips */}
      <View style={{ gap: 8 }}>
        <Text variant="label" color={colors.subtext}>
          TRENDING VERIFIED TAGS
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {["#QuantumComputing", "#JamesWebb", "#CleanEnergy", "#ElectionLaw", "#OpenScience"].map(
            (tag) => {
              const isSelected = selectedTag === tag;
              return (
                <TouchableOpacity
                  key={tag}
                  onPress={async () => {
                    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedTag(isSelected ? null : tag);
                  }}
                  style={[
                    styles.tagChip,
                    {
                      backgroundColor: isSelected
                        ? Colors.primary
                        : colors.card,
                      borderColor: isSelected
                        ? Colors.primary
                        : colors.border,
                    },
                  ]}
                >
                  <Text
                    variant="caption"
                    color={isSelected ? "#FFFFFF" : colors.text}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            }
          )}
        </ScrollView>
      </View>

      {/* Featured AI Fact-Check Investigation banner */}
      <Card
        style={{
          borderColor: Colors.primary + "50",
          backgroundColor: Colors.primary + "12",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <Ionicons name="sparkles" size={18} color={Colors.primary} />
          <Text variant="label" color={Colors.primary}>
            TRUST RADAR · DEVELOPING INVESTIGATION
          </Text>
        </View>
        <Text variant="h3">Deepfake Voice Cloning in State Elections</Text>
        <Text
          variant="caption"
          color={colors.subtext}
          style={{ marginTop: 6, lineHeight: 20 }}
        >
          Independent audio engineers and the TrustFeed AI fact engine have
          identified an active cluster of synthetic audio clips spreading across
          regional messaging apps.
        </Text>
        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: "/fact-check-detail",
              params: { postId: "post-politics-1" },
            })
          }
          style={[styles.radarBtn, { backgroundColor: Colors.primary }]}
        >
          <Text variant="label" color="#FFFFFF">
            Read Forensic Report →
          </Text>
        </TouchableOpacity>
      </Card>

      {/* Categories Grid with Average Trust Ratings */}
      <View style={{ gap: 10 }}>
        <Text variant="h3">Explore by Category</Text>
        <View style={styles.catGrid}>
          {ALL_INTEREST_OPTIONS.map((cat) => {
            const isSubscribed = preferences.interests.includes(cat.id as any);
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleInterest(cat.id as any);
                }}
                style={[
                  styles.catCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isSubscribed
                      ? Colors.primary
                      : colors.border,
                  },
                ]}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={22}
                    color={isSubscribed ? Colors.primary : colors.muted}
                  />
                  {isSubscribed ? (
                    <View
                      style={[
                        styles.subscribedBadge,
                        { backgroundColor: Colors.primary + "20" },
                      ]}
                    >
                      <Text variant="subtext" color={Colors.primary}>
                        Active
                      </Text>
                    </View>
                  ) : (
                    <Ionicons
                      name="add-circle-outline"
                      size={18}
                      color={colors.muted}
                    />
                  )}
                </View>
                <Text variant="label" style={{ marginTop: 10 }}>
                  {cat.name}
                </Text>
                <Text variant="subtext" color={colors.subtext}>
                  {cat.description}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Search & Topic Results Section */}
      <View style={{ gap: 12 }}>
        <Text variant="h3">
          {query || selectedTag
            ? `Matching Stories (${filteredPosts.length})`
            : "Featured Authentic Stories"}
        </Text>

        {filteredPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  tagChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  radarBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 12,
  },
  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  catCard: {
    width: "48%",
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 12,
  },
  subscribedBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
});
