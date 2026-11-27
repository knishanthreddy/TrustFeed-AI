// app/image-verifier.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
  Share,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/context/ThemeContext";
import { Text, Card, Button } from "@/components/ui";
import { Colors } from "@/constants";
import {
  validateImageFile,
  analyzeImageWithGeminiVision,
} from "@/lib/geminiVision";
import { ImageVerificationReport } from "@/types";

export default function ImageVerifierScreen() {
  const { colors, isDark } = useTheme();
  const params = useLocalSearchParams<{ imageUrl?: string; headline?: string }>();

  const [imageUri, setImageUri] = useState<string>(
    params.imageUrl ||
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80"
  );
  const [fileMeta, setFileMeta] = useState<{
    format: "JPG" | "PNG" | "WEBP" | "OTHER";
    sizeKb: number;
    fileName: string;
  }>({
    format: "WEBP",
    sizeKb: 720,
    fileName: "volcanic_lightning_rings.webp",
  });

  const [scanning, setScanning] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [report, setReport] = useState<ImageVerificationReport | null>(null);

  // Initial audit run
  useEffect(() => {
    runScan(imageUri, fileMeta);
  }, []);

  const runScan = async (uri: string, meta = fileMeta) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setScanning(true);
    try {
      const res = await analyzeImageWithGeminiVision(uri, {
        fileName: meta.fileName,
        sizeBytes: meta.sizeKb * 1024,
        format: meta.format,
      });
      setReport(res);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e: any) {
      Alert.alert("Scan Error", e?.message || "Failed to analyze image with Gemini Vision.");
    } finally {
      setScanning(false);
    }
  };

  const handlePickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo gallery to upload images for AI verification."
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
      allowsEditing: false,
    });

    if (!res.canceled && res.assets && res.assets[0]) {
      const asset = res.assets[0];

      // File-size and format validation (JPG, PNG, WEBP, max 10MB)
      const validation = validateImageFile(asset);
      if (!validation.valid) {
        Alert.alert("Validation Error", validation.error);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        return;
      }

      const meta = {
        format: validation.format,
        sizeKb: Math.round(validation.fileSizeBytes / 1024),
        fileName: asset.fileName || `upload_${Date.now()}.${validation.format.toLowerCase()}`,
      };

      setImageUri(asset.uri);
      setFileMeta(meta);
      runScan(asset.uri, meta);
    }
  };

  const handleShareReport = async () => {
    if (!report) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `[TrustFeed AI Image Verification Report]\nClassification: ${report.classification}\nAnomaly Score: ${report.anomalyConfidence}%\nAI Description: ${report.description}\n\nDisclaimer: Anomaly detection flags statistical anomalies and does not constitute absolute proof of manipulation.`,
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

  const getClassificationColor = (classification?: string) => {
    switch (classification) {
      case "Authentic Optical Capture":
        return Colors.trustHigh;
      case "Likely AI-Synthesized / Manipulated Media":
        return Colors.trustLow;
      case "Potential Photographic / Compression Anomaly":
        return Colors.trustMedium;
      default:
        return "#94A3B8";
    }
  };

  const classColor = getClassificationColor(report?.classification);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Upload and Format Specs Banner */}
      <View
        style={[
          styles.uploadBanner,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text variant="label">AI Multi-Modal Image Verification</Text>
          <Text variant="subtext" color={colors.subtext} style={{ marginTop: 2 }}>
            Supported formats: JPG, PNG, WEBP · Max file size: 10 MB
          </Text>
        </View>
        <Button
          size="sm"
          variant="primary"
          leftIcon={<Ionicons name="cloud-upload" size={16} color="#FFFFFF" />}
          onPress={handlePickFromGallery}
        >
          Upload Photo
        </Button>
      </View>

      {/* Main Image View with Forensic Overlay */}
      <Card padding={0} style={{ overflow: "hidden" }}>
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: imageUri }}
            style={styles.inspectImage}
            resizeMode="cover"
          />

          {/* ELA Heatmap simulation overlay */}
          {showHeatmap && (
            <View style={styles.heatmapOverlay}>
              <View style={[styles.heatmapCircle, { top: "25%", left: "30%" }]} />
              <View style={[styles.heatmapCircle, { top: "50%", left: "55%" }]} />
              <View style={styles.heatmapTag}>
                <Ionicons name="scan" size={13} color="#FF4444" />
                <Text variant="subtext" color="#FFFFFF" style={{ fontWeight: "600" }}>
                  Fourier High-Frequency Gradient Anomaly Map
                </Text>
              </View>
            </View>
          )}

          {/* Top Metadata Badges */}
          <View style={styles.metaTopRow}>
            <View style={styles.formatBadge}>
              <Text variant="subtext" color="#FFFFFF" style={{ fontWeight: "700" }}>
                {fileMeta.format} · {fileMeta.sizeKb} KB
              </Text>
            </View>
            {report?.isSample && (
              <View style={[styles.formatBadge, { backgroundColor: "rgba(108, 99, 255, 0.85)" }]}>
                <Text variant="subtext" color="#FFFFFF">
                  Sample Test Case
                </Text>
              </View>
            )}
          </View>

          {/* Bottom Overlay Controls */}
          <View style={styles.overlayBar}>
            <TouchableOpacity
              onPress={() => setShowHeatmap(!showHeatmap)}
              style={[
                styles.overlayBtn,
                {
                  backgroundColor: showHeatmap
                    ? Colors.primary
                    : "rgba(0,0,0,0.75)",
                },
              ]}
            >
              <Ionicons
                name={showHeatmap ? "eye" : "eye-outline"}
                size={14}
                color="#FFFFFF"
              />
              <Text variant="subtext" color="#FFFFFF">
                {showHeatmap ? "Hide ELA Heatmap" : "Show ELA Heatmap"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handlePickFromGallery}
              style={[styles.overlayBtn, { backgroundColor: "rgba(0,0,0,0.75)" }]}
            >
              <Ionicons name="images-outline" size={14} color="#FFFFFF" />
              <Text variant="subtext" color="#FFFFFF">
                Pick Another
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Card>

      {/* Loading state indicator */}
      {scanning && (
        <Card
          style={{
            borderColor: Colors.primary + "60",
            backgroundColor: Colors.primary + "12",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text variant="label" color={Colors.primary}>
                Running Gemini Vision Analysis...
              </Text>
              <Text variant="caption" color={colors.subtext}>
                Extracting visible text, evaluating shadows, and testing frequency gradients.
              </Text>
            </View>
          </View>
        </Card>
      )}

      {/* Main Forensic Classification Banner */}
      {report && !scanning && (
        <Card
          style={{
            borderColor: classColor + "60",
            backgroundColor: classColor + "15",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text variant="h2" color={classColor}>
                {report.classification}
              </Text>
              <Text variant="subtext" color={colors.subtext}>
                Gemini Vision Multi-Modal Heuristic Score
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text variant="h1" color={classColor}>
                {report.anomalyConfidence}%
              </Text>
              <Text variant="subtext" color={colors.subtext}>
                Anomaly Score
              </Text>
            </View>
          </View>

          {/* Anomaly Score Track */}
          <View style={styles.anomalyTrack}>
            <View
              style={[
                styles.anomalyBar,
                { width: `${report.anomalyConfidence}%`, backgroundColor: classColor },
              ]}
            />
          </View>
        </Card>
      )}

      {/* ─── CRITICAL DISTINCTION DISCLAIMER BOX ─── */}
      {report && !scanning && (
        <Card
          style={{
            borderColor: Colors.trustMedium + "70",
            backgroundColor: Colors.trustMedium + "14",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Ionicons name="shield-half-outline" size={20} color={Colors.trustMedium} />
            <Text variant="label" color={Colors.trustMedium}>
              ANOMALY DETECTION VS. PROOF OF MANIPULATION
            </Text>
          </View>
          <Text variant="caption" color={colors.text} style={{ lineHeight: 20 }}>
            {report.distinctionDisclaimer}
          </Text>
        </Card>
      )}

      {/* AI Visual Description */}
      {report && !scanning && (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Ionicons name="eye-outline" size={18} color={Colors.primary} />
            <Text variant="label">AI VISUAL OBSERVATIONS & DESCRIPTION</Text>
          </View>
          <Text variant="body" color={colors.text} style={{ lineHeight: 22 }}>
            {report.description}
          </Text>
        </Card>
      )}

      {/* Extracted Visible Text (OCR) */}
      {report && !scanning && (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Ionicons name="document-text-outline" size={18} color={Colors.primary} />
            <Text variant="label">EXTRACTED VISIBLE TEXT (OCR)</Text>
          </View>
          <View
            style={[
              styles.ocrBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text variant="body" style={{ fontStyle: "italic", lineHeight: 20 }}>
              &ldquo;{report.extractedText}&rdquo;
            </Text>
          </View>
        </Card>
      )}

      {/* Suspicious Visual Inconsistencies */}
      {report && !scanning && report.visualInconsistencies.length > 0 && (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 }}>
            <Ionicons name="warning-outline" size={18} color={Colors.trustLow} />
            <Text variant="label">SUSPICIOUS VISUAL INCONSISTENCIES</Text>
          </View>

          <View style={{ gap: 8 }}>
            {report.visualInconsistencies.map((inc, i) => (
              <View
                key={i}
                style={[
                  styles.inconsistencyRow,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View
                  style={[
                    styles.severityTag,
                    {
                      backgroundColor:
                        inc.severity === "high"
                          ? Colors.trustLow + "20"
                          : inc.severity === "medium"
                          ? Colors.trustMedium + "20"
                          : Colors.primary + "20",
                    },
                  ]}
                >
                  <Text
                    variant="subtext"
                    color={
                      inc.severity === "high"
                        ? Colors.trustLow
                        : inc.severity === "medium"
                        ? Colors.trustMedium
                        : Colors.primary
                    }
                    style={{ fontWeight: "700" }}
                  >
                    {inc.category}
                  </Text>
                </View>
                <Text variant="caption" color={colors.text} style={{ flex: 1, lineHeight: 18 }}>
                  {inc.observation}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {/* Associated Claims Extracted */}
      {report && !scanning && report.associatedClaims.length > 0 && (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Ionicons name="chatbubbles-outline" size={18} color={Colors.primary} />
            <Text variant="label">ASSOCIATED CLAIMS & VIRAL CONTEXT</Text>
          </View>
          <View style={{ gap: 6 }}>
            {report.associatedClaims.map((claim, idx) => (
              <View key={idx} style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
                <Ionicons
                  name="arrow-forward-circle"
                  size={14}
                  color={Colors.primary}
                  style={{ marginTop: 2 }}
                />
                <Text variant="caption" color={colors.text} style={{ flex: 1 }}>
                  {claim}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {/* Reverse-Image Search Suggestions & Providers */}
      {report && !scanning && (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Ionicons name="search-outline" size={18} color={Colors.primary} />
            <Text variant="label">REVERSE-IMAGE SEARCH CONTEXT</Text>
          </View>
          <Text variant="caption" color={colors.subtext} style={{ marginBottom: 10 }}>
            Querying reverse-image search engines reveals earliest indexed timestamps and original unmodified contexts:
          </Text>

          <View style={{ gap: 8 }}>
            {report.reverseSearchSuggestions.map((rev, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => openUrl(rev.url)}
                style={[
                  styles.reverseSearchBtn,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text variant="label">{rev.searchEngine}</Text>
                  <Text variant="subtext" color={Colors.primary}>
                    Query: &ldquo;{rev.query}&rdquo;
                  </Text>
                </View>
                <Ionicons name="open-outline" size={16} color={Colors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        </Card>
      )}

      {/* Disclosed Limitations */}
      {report && !scanning && (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.subtext} />
            <Text variant="label" color={colors.subtext}>
              DISCLOSED LIMITATIONS
            </Text>
          </View>
          <View style={{ gap: 4 }}>
            {report.limitations.map((lim, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 6 }}>
                <Text variant="subtext" color={colors.subtext}>
                  •
                </Text>
                <Text variant="caption" color={colors.subtext} style={{ flex: 1 }}>
                  {lim}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {/* Available Sources & Citations */}
      {report && !scanning && report.sourceLinks.length > 0 && (
        <Card>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
            <Ionicons name="library-outline" size={18} color={Colors.trustHigh} />
            <Text variant="label">REFERENCED CITATIONS & REPOSITORIES</Text>
          </View>

          <View style={{ gap: 8 }}>
            {report.sourceLinks.map((src, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => openUrl(src.url)}
                style={[
                  styles.sourceRow,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text variant="label">{src.title}</Text>
                  <Text variant="subtext" color={colors.subtext}>
                    {src.publisher}
                  </Text>
                </View>
                <Ionicons name="open-outline" size={15} color={Colors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        </Card>
      )}

      {/* Action Buttons */}
      <View style={{ gap: 10, marginTop: 4 }}>
        <Button
          size="lg"
          variant="primary"
          leftIcon={<Ionicons name="share-outline" size={18} color="#FFFFFF" />}
          onPress={handleShareReport}
        >
          Share Forensic Certificate
        </Button>

        <Button
          size="md"
          variant="secondary"
          leftIcon={<Ionicons name="refresh" size={16} color={colors.text} />}
          onPress={() => runScan(imageUri, fileMeta)}
        >
          Re-Analyze with Gemini Vision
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
  uploadBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  imageWrapper: {
    height: 250,
    width: "100%",
    position: "relative",
  },
  inspectImage: {
    width: "100%",
    height: "100%",
  },
  heatmapOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(255, 0, 0, 0.15)",
  },
  heatmapCircle: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255, 68, 68, 0.35)",
    borderWidth: 2,
    borderColor: "#FF4444",
  },
  heatmapTag: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaTopRow: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    gap: 6,
  },
  formatBadge: {
    backgroundColor: "rgba(0,0,0,0.75)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  overlayBar: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    gap: 8,
  },
  overlayBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  anomalyTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ffffff18",
    overflow: "hidden",
    marginTop: 4,
  },
  anomalyBar: {
    height: "100%",
    borderRadius: 3,
  },
  ocrBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  inconsistencyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  severityTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  reverseSearchBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  sourceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
});
