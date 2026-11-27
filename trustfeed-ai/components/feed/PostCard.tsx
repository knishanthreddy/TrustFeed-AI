// components/feed/PostCard.tsx
import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  Image,
  Modal,
  StyleSheet,
  Alert,
  Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import { Card, Text, Avatar, TrustBadge, Button } from "@/components/ui";
import { useTheme } from "@/context/ThemeContext";
import { usePreferences } from "@/context/PreferencesContext";
import { Colors } from "@/constants/theme";
import { Post, FactCheckVerdict } from "@/types";

interface Props {
  post: Post;
  matchScore?: number;
  reasonLabel?: string;
  onLike?: (id: string) => void;
  onSave?: (id: string) => void;
  onShare?: (id: string) => void;
}

const verdictColorMap: Record<FactCheckVerdict, { bg: string; text: string; icon: any }> = {
  Supported: {
    bg: "#22C55E20",
    text: Colors.trustHigh,
    icon: "shield-checkmark",
  },
  "False / Contradicted": {
    bg: "#EF444420",
    text: Colors.trustLow,
    icon: "close-circle",
  },
  "Misleading / Missing Context": {
    bg: "#EAB30820",
    text: Colors.trustMedium,
    icon: "alert-circle",
  },
  "Unverified / Insufficient Evidence": {
    bg: "#94A3B820",
    text: "#94A3B8",
    icon: "help-circle",
  },
};

export function PostCard({
  post,
  matchScore,
  reasonLabel,
  onLike,
  onSave,
  onShare,
}: Props) {
  const { colors, isDark } = useTheme();
  const { hidePost, blockTopic } = usePreferences();

  const [liked, setLiked] = useState(post.is_liked ?? false);
  const [bookmarked, setBookmarked] = useState(post.is_bookmarked ?? false);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [menuVisible, setMenuVisible] = useState(false);

  const handleLike = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLiked((v) => !v);
    setLikesCount((n) => (liked ? n - 1 : n + 1));
    onLike?.(post.id);
  };

  const handleSave = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const nextState = !bookmarked;
    setBookmarked(nextState);
    onSave?.(post.id);
  };

  const handleShare = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `[TrustFeed AI - ${post.trust_status.toUpperCase()}]: ${post.author_name} (@${post.author_handle})\n\n"${post.content}"\n\nTrust Score: ${post.trust_score.score}%`,
      });
      onShare?.(post.id);
    } catch (e) {
      // Ignored
    }
  };

  const handleVerifyPost = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Navigate to fact check inspection
    router.push({
      pathname: "/fact-check-detail",
      params: { postId: post.id },
    });
  };

  const handleHide = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMenuVisible(false);
    hidePost(post.id);
  };

  const handleBlockTopic = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setMenuVisible(false);
    blockTopic(post.category);
    Alert.alert(
      "Topic Blocked",
      `Stories categorized under "${post.category}" will no longer appear in your feed. You can unblock this in Settings.`
    );
  };

  const timeAgo = formatDistanceToNow(new Date(post.created_at), {
    addSuffix: true,
  });

  const vConfig = verdictColorMap[post.trust_status] || verdictColorMap["Supported"];

  return (
    <Card style={{ marginHorizontal: 16, marginBottom: 14 }}>
      {/* Algorithm match header */}
      {reasonLabel && (
        <View style={styles.algoTagRow}>
          <Ionicons name="sparkles" size={12} color={Colors.primary} />
          <Text variant="subtext" color={Colors.primary} style={{ flex: 1 }}>
            {reasonLabel}
          </Text>
          {matchScore !== undefined && (
            <View
              style={[
                styles.matchPill,
                { backgroundColor: Colors.primary + "18" },
              ]}
            >
              <Text variant="subtext" color={Colors.primary}>
                {matchScore}% match
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Author and metadata */}
      <View style={styles.authorRow}>
        <Avatar
          uri={post.author_avatar}
          name={post.author_name}
          size={42}
        />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Text variant="label">{post.author_name}</Text>
            {post.author_verified && (
              <Ionicons
                name="checkmark-circle"
                size={14}
                color={Colors.primary}
              />
            )}
            <View
              style={[
                styles.categoryChip,
                { backgroundColor: colors.border },
              ]}
            >
              <Text variant="subtext" color={colors.subtext}>
                {post.category}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text variant="subtext" color={colors.subtext}>
              {post.author_handle}
            </Text>
            <Text variant="subtext" color={colors.muted}>
              ·
            </Text>
            <Text variant="subtext" color={colors.subtext}>
              {timeAgo}
            </Text>
          </View>
        </View>

        {/* 3-dots post options */}
        <TouchableOpacity
          onPress={() => setMenuVisible(true)}
          style={styles.moreBtn}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.muted} />
        </TouchableOpacity>
      </View>

      {/* Trust Status Banner */}
      <View
        style={[
          styles.verdictBanner,
          {
            backgroundColor: vConfig.bg,
            borderColor: vConfig.text + "40",
          },
        ]}
      >
        <Ionicons name={vConfig.icon} size={15} color={vConfig.text} />
        <Text variant="subtext" color={vConfig.text} style={{ fontWeight: "700" }}>
          {post.trust_status}
        </Text>
        <View style={{ flex: 1 }} />
        <Text variant="subtext" color={vConfig.text} style={{ fontWeight: "600" }}>
          Trust Score: {post.trust_score.score}%
        </Text>
      </View>

      {/* Post text content */}
      <Text variant="body" style={styles.content}>
        {post.content}
      </Text>

      {/* Media image if present */}
      {post.image_url && (
        <View style={styles.mediaContainer}>
          <Image
            source={{ uri: post.image_url }}
            style={styles.postImage}
            resizeMode="cover"
          />
          {post.image_forensics && (
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/image-verifier",
                  params: {
                    imageUrl: post.image_url,
                    headline: post.content.slice(0, 70),
                  },
                })
              }
              style={[
                styles.imageVerificationBadge,
                {
                  backgroundColor: post.image_forensics.is_ai_generated
                    ? Colors.trustLow + "EE"
                    : Colors.trustHigh + "EE",
                },
              ]}
            >
              <Ionicons
                name={
                  post.image_forensics.is_ai_generated
                    ? "warning"
                    : "shield-checkmark"
                }
                size={12}
                color="#FFFFFF"
              />
              <Text
                variant="subtext"
                color="#FFFFFF"
                style={{ fontWeight: "700" }}
              >
                {post.image_forensics.is_ai_generated
                  ? "AI-Generated Media"
                  : "Verified Authentic Image"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Trust breakdown card */}
      {post.trust_score && (
        <View style={{ marginTop: 8 }}>
          <TrustBadge trust={post.trust_score} />
        </View>
      )}

      {/* Cited Sources */}
      {post.fact_check_sources && post.fact_check_sources.length > 0 && (
        <View style={styles.sourcesContainer}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Ionicons name="link" size={12} color={colors.subtext} />
            <Text variant="subtext" color={colors.subtext}>
              Corroborated by:
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
            {post.fact_check_sources.map((s, idx) => (
              <View
                key={idx}
                style={[
                  styles.sourceTag,
                  { backgroundColor: colors.border },
                ]}
              >
                <Text variant="subtext" color={Colors.primary}>
                  {s.name} ({s.credibility})
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Divider */}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Action buttons: Like, Save, Share, Verify Post, Hide */}
      <View style={styles.actionRow}>
        {/* Like */}
        <TouchableOpacity
          onPress={handleLike}
          style={styles.actionBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name={liked ? "heart" : "heart-outline"}
            size={20}
            color={liked ? Colors.accent : colors.muted}
          />
          <Text
            variant="caption"
            color={liked ? Colors.accent : colors.muted}
          >
            {likesCount}
          </Text>
        </TouchableOpacity>

        {/* Save / Bookmark */}
        <TouchableOpacity
          onPress={handleSave}
          style={styles.actionBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name={bookmarked ? "bookmark" : "bookmark-outline"}
            size={19}
            color={bookmarked ? Colors.primary : colors.muted}
          />
          <Text
            variant="caption"
            color={bookmarked ? Colors.primary : colors.muted}
          >
            {bookmarked ? "Saved" : "Save"}
          </Text>
        </TouchableOpacity>

        {/* Share */}
        <TouchableOpacity
          onPress={handleShare}
          style={styles.actionBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="share-social-outline"
            size={19}
            color={colors.muted}
          />
          <Text variant="caption" color={colors.muted}>
            Share
          </Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }} />

        {/* Explicit 'Verify Post' Button */}
        <TouchableOpacity
          onPress={handleVerifyPost}
          style={[styles.verifyPostBtn, { backgroundColor: Colors.primary + "18" }]}
          activeOpacity={0.8}
        >
          <Ionicons name="shield-checkmark" size={14} color={Colors.primary} />
          <Text variant="subtext" color={Colors.primary} style={{ fontWeight: "700" }}>
            Verify Post
          </Text>
        </TouchableOpacity>

        {/* Quick Hide Post Button */}
        <TouchableOpacity
          onPress={handleHide}
          style={[styles.hidePostBtn, { backgroundColor: colors.border }]}
          activeOpacity={0.8}
        >
          <Ionicons name="eye-off-outline" size={14} color={colors.subtext} />
        </TouchableOpacity>
      </View>

      {/* Modal Actions Menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.sheetHandle} />

            <Text variant="h3" style={{ marginBottom: 16 }}>
              Post Options
            </Text>

            <TouchableOpacity
              onPress={handleVerifyPost}
              style={[styles.menuOption, { borderBottomColor: colors.border }]}
            >
              <Ionicons name="shield-checkmark-outline" size={20} color={Colors.primary} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text variant="label">Verify Post with Gemini AI</Text>
                <Text variant="subtext" color={colors.subtext}>
                  Examine citations, evidence, and logical breakdown
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleHide}
              style={[styles.menuOption, { borderBottomColor: colors.border }]}
            >
              <Ionicons name="eye-off-outline" size={20} color={colors.text} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text variant="label">Hide this post</Text>
                <Text variant="subtext" color={colors.subtext}>
                  Remove from my feed
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleBlockTopic}
              style={[styles.menuOption, { borderBottomColor: colors.border }]}
            >
              <Ionicons name="ban-outline" size={20} color={Colors.trustLow} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text variant="label" color={Colors.trustLow}>
                  Block category &ldquo;{post.category}&rdquo;
                </Text>
                <Text variant="subtext" color={colors.subtext}>
                  Suppress stories in this category
                </Text>
              </View>
            </TouchableOpacity>

            <Button
              variant="secondary"
              size="md"
              style={{ marginTop: 16 }}
              onPress={() => setMenuVisible(false)}
            >
              Cancel
            </Button>
          </View>
        </TouchableOpacity>
      </Modal>
    </Card>
  );
}

const styles = StyleSheet.create({
  algoTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#6C63FF18",
  },
  matchPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  categoryChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 4,
  },
  moreBtn: {
    padding: 6,
    marginLeft: 2,
  },
  verdictBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
  },
  content: {
    lineHeight: 22,
    marginBottom: 10,
  },
  mediaContainer: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 10,
    position: "relative",
  },
  postImage: {
    width: "100%",
    height: 190,
  },
  imageVerificationBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sourcesContainer: {
    marginTop: 8,
    paddingTop: 8,
  },
  sourceTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  divider: {
    height: 1,
    marginTop: 12,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
  },
  verifyPostBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  hidePostBtn: {
    padding: 6,
    borderRadius: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    paddingBottom: 36,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#666",
    alignSelf: "center",
    marginBottom: 16,
  },
  menuOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
});
