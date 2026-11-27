// app/fact-check-detail.tsx
import React, { useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Share,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/context/ThemeContext";
import { Text, Card, Button, TrustBadge } from "@/components/ui";
import { Colors } from "@/constants";
import { SAMPLE_POSTS } from "@/lib/mockData";
import { runFactCheckPipeline } from "@/lib/gemini";
import { FactCheckVerdict } from "@/types";

const verdictStyleMap: Record<
  FactCheckVerdict,
  { bg: string; text: string; border: string; icon: any; label: string }
> = {
  Supported: {
    bg: "#22C55E15",
    text: Colors.trustHigh,
    border: Colors.trustHigh + "50",
    icon: "shield-checkmark",
    label: "Supported",
  },
  "False / Contradicted": {
    bg: "#EF444415",
    text: Colors.trustLow,
    border: Colors.trustLow + "50",
    icon: "close-circle",
    label: "False / Contradicted",
  },
  "Misleading / Missing Context": {
    bg: "#EAB30815",
    text: Colors.trustMedium,
    border: Colors.trustMedium + "50",
    icon: "alert-circle",
    label: "Misleading / Missing Context",
  },
  "Unverified / Insufficient Evidence": {
    bg: "#94A3B815",
    text: "#94A3B8",
    border: "#94A3B850",
    icon: "help-circle",
    label: "Unverified / Insufficient Evidence",
  },
};

export default function FactCheckDetailScreen() {
  const { colors, isDark } = useTheme();
  const { postId } = useLocalSearchParams<{ postId: string }>();

  const post =
    SAMPLE_POSTS.find((p) => p.id === postId) || SAMPLE_POSTS[0];

  const [reVerifying, setReVerifying] = useState(false);
  const [pipelineProgress, setPipelineProgress] = useState("");

  const handleShareReport = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `[TrustFeed AI Audit Certificate]\nClaim by ${post.author_name} (@${post.author_handle}):\n"${post.content}"\n\nVerdict: ${post.trust_status}\nTrust Score: ${post.trust_score.score}%\nExplanation: ${post.trust_score.reasoning}`,
      });
    } catch (e) {
      // Ignored
    }
  };

  const openUrl = (url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert("Link", `Unable to open: ${url}`);
    });
  };

  const handleReverify = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setReVerifying(true);
    try {
      await runFactCheckPipeline(post.content, "post", (stage) => {
        setPipelineProgress(stage);
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Audit Complete", "Evidence cross-referenced against institutional sources.");
    } catch (err: any) {
      Alert.alert("Audit Error", err?.message || "Failed to complete audit.");
    } finally {
      setReVerifying(false);
    }
  };

  const vConfig =
    verdictStyleMap[post.trust_status] || verdictStyleMap.Supported;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 50 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Target Post Quote Card */}
      <Card>
        <Text variant="subtext" color={colors.subtext} style={{ marginBottom: 4 }}>
          AUDITED STATEMENT / POST
        </Text>
        <Text variant="body" style={{ fontStyle: "italic", lineHeight: 22 }}>
          &ldquo;{post.content}&rdquo;
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginTop: 8,
          }}
        >
          <Text variant="subtext" color={colors.subtext}>
            Authored by {post.author_name} ({post.author_handle}) · Category: #{post.category}
          </Text>
        </View>
      </Card>

      {/* Main Verdict & Confidence Card */}
      <Card
        style={{
          borderColor: vConfig.border,
          backgroundColor: vConfig.bg,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons name={vConfig.icon} size={26} color={vConfig.text} />
            <View>
              <Text variant="h2" color={vConfig.text}>
                {post.trust_status}
              </Text>
              <Text variant="subtext" color={colors.subtext}>
                Official Classification Verdict
              </Text>
            </View>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text variant="h1" color={vConfig.text}>
              {post.trust_score.score}%
            </Text>
            <Text variant="subtext" color={colors.subtext}>
              Trust Score
            </Text>
          </View>
        </View>

        {/* Confidence track */}
        <View style={styles.confidenceTrack}>
          <View
            style={[
              styles.confidenceBar,
              {
                width: `${post.trust_score.score}%`,
                backgroundColor: vConfig.text,
              },
            ]}
          />
        </View>

        <Text
          variant="body"
          color={colors.text}
          style={{ marginTop: 12, lineHeight: 22 }}
        >
          {post.trust_score.reasoning}
        </Text>
      </Card>

      {/* Primary Fact Analysis & Flags */}
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <Ionicons name="bulb-outline" size={18} color={Colors.primary} />
          <Text variant="label">AI LOGICAL AUDIT & REASONING</Text>
        </View>
        <Text variant="body" style={{ lineHeight: 22 }}>
          {post.trust_score.reasoning}
        </Text>

        {post.trust_score.flags.length > 0 ? (
          <View style={{ marginTop: 12 }}>
            <Text variant="label" style={{ marginBottom: 6 }}>
              Detected Flags & Anomalies:
            </Text>
            <View style={{ gap: 6 }}>
              {post.trust_score.flags.map((flag, i) => (
                <View
                  key={i}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Ionicons name="warning" size={14} color={Colors.trustLow} />
                  <Text variant="caption" color={Colors.trustLow}>
                    {flag}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              marginTop: 10,
            }}
          >
            <Ionicons name="checkmark-done" size={16} color={Colors.trustHigh} />
            <Text variant="caption" color={Colors.trustHigh}>
              No manipulation flags, conspiratorial tropes, or unverified claims detected.
            </Text>
          </View>
        )}
      </Card>

      {/* Corroborating Verified Citations */}
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <Ionicons name="library-outline" size={18} color={Colors.trustHigh} />
          <Text variant="label">CORROBORATING CITATIONS & SOURCES</Text>
        </View>

        {post.fact_check_sources && post.fact_check_sources.length > 0 ? (
          <View style={{ gap: 8 }}>
            {post.fact_check_sources.map((s, idx) => (
              <View
                key={idx}
                style={[
                  styles.sourceItem,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text variant="label">{s.name}</Text>
                  <TouchableOpacity onPress={() => openUrl(s.url)}>
                    <Text variant="subtext" color={Colors.primary} numberOfLines={1}>
                      {s.url}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View
                  style={[
                    styles.tierBadge,
                    { backgroundColor: Colors.trustHigh + "20" },
                  ]}
                >
                  <Text variant="subtext" color={Colors.trustHigh}>
                    {s.credibility} Tier
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text variant="caption" color={colors.subtext}>
            No external citations required for this personal observation.
          </Text>
        )}
      </Card>

      {/* Disclosed Limitations */}
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 }}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.subtext} />
          <Text variant="label" color={colors.subtext}>
            DISCLOSED AUDIT LIMITATIONS
          </Text>
        </View>
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: "row", gap: 6 }}>
            <Text variant="subtext" color={colors.subtext}>
              •
            </Text>
            <Text variant="caption" color={colors.subtext} style={{ flex: 1 }}>
              Evaluated using multi-source consensus cross-referencing. Primary institutional records take precedence over social media posts.
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 6 }}>
            <Text variant="subtext" color={colors.subtext}>
              •
            </Text>
            <Text variant="caption" color={colors.subtext} style={{ flex: 1 }}>
              Never relies on fabricated claims or unverified secondary blog posts.
            </Text>
          </View>
        </View>
      </Card>

      {/* Re-verify loading indicator if active */}
      {reVerifying && (
        <Card
          style={{
            borderColor: Colors.primary + "60",
            backgroundColor: Colors.primary + "12",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text variant="caption" color={Colors.primary}>
              {pipelineProgress || "Cross-referencing claims against live evidence..."}
            </Text>
          </View>
        </Card>
      )}

      {/* Action Buttons */}
      <View style={{ gap: 10 }}>
        <Button
          size="lg"
          variant="primary"
          leftIcon={<Ionicons name="share-outline" size={18} color="#FFFFFF" />}
          onPress={handleShareReport}
        >
          Share Fact-Check Certificate
        </Button>

        <Button
          size="md"
          variant="secondary"
          loading={reVerifying}
          leftIcon={<Ionicons name="refresh" size={16} color={colors.text} />}
          onPress={handleReverify}
        >
          Re-Audit with Gemini Pipeline
        </Button>

        <Button
          size="md"
          variant="ghost"
          onPress={() => router.back()}
        >
          Return to Feed
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  confidenceTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ffffff20",
    overflow: "hidden",
    marginVertical: 4,
  },
  confidenceBar: {
    height: "100%",
    borderRadius: 3,
  },
  sourceItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
});
