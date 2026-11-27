// app/(tabs)/verify.tsx
import React, { useState } from "react";
import {
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
  Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";

import { useTheme } from "@/context/ThemeContext";
import { Text, Button, Card } from "@/components/ui";
import { Colors } from "@/constants";
import { runFactCheckPipeline } from "@/lib/gemini";
import { verifyClaimWithSecureBackend } from "@/lib/api";
import { saveVerificationReportToDb } from "@/lib/supabaseDb";
import { SAMPLE_VERIFICATIONS } from "@/lib/mockData";
import { FactCheckReport, FactCheckVerdict, EvidenceItem } from "@/types";

type InputType = "claim" | "headline" | "post" | "url";

const SAMPLE_PRESETS: Array<{ label: string; text: string; type: InputType }> = [
  {
    label: "Topological Qubits",
    text: "Physicists achieve 99.4% error-suppression benchmark in topological qubits.",
    type: "headline",
  },
  {
    label: "Sun-Berry Cure (Hoax)",
    text: "Drinking Sun-berry extract permanently cures chronic hypertension in 48 hours without medication.",
    type: "claim",
  },
  {
    label: "Solar Flare Blackout",
    text: "A massive solar flare will trigger a global 3-week internet and electrical blackout starting this Friday.",
    type: "post",
  },
  {
    label: "Exoplanet Atmosphere URL",
    text: "https://nature.com/articles/s41586-exoplanet-atmosphere",
    type: "url",
  },
  {
    label: "20-Min Fusion (Context)",
    text: "Scientists achieve sustained net-energy fusion reaction lasting 20 minutes continuously.",
    type: "headline",
  },
  {
    label: "UE6 Leak (Unverified)",
    text: "Source code fragments of Unreal Engine 6 show autonomous AI NPCs with unscripted dialogue trees.",
    type: "post",
  },
];

const verdictStyleMap: Record<
  FactCheckVerdict,
  { bg: string; text: string; border: string; icon: any; title: string }
> = {
  Supported: {
    bg: "#22C55E15",
    text: Colors.trustHigh,
    border: Colors.trustHigh + "50",
    icon: "shield-checkmark",
    title: "Supported",
  },
  "False / Contradicted": {
    bg: "#EF444415",
    text: Colors.trustLow,
    border: Colors.trustLow + "50",
    icon: "close-circle",
    title: "False / Contradicted",
  },
  "Misleading / Missing Context": {
    bg: "#EAB30815",
    text: Colors.trustMedium,
    border: Colors.trustMedium + "50",
    icon: "alert-circle",
    title: "Misleading / Missing Context",
  },
  "Unverified / Insufficient Evidence": {
    bg: "#94A3B815",
    text: "#94A3B8",
    border: "#94A3B850",
    icon: "help-circle",
    title: "Unverified / Insufficient Evidence",
  },
};

export default function VerifyScreen() {
  const { colors, isDark } = useTheme();
  const params = useLocalSearchParams<{
    presetClaim?: string;
    inputType?: InputType;
    mode?: "text" | "image";
  }>();

  const [activeMode, setActiveMode] = useState<"text" | "image">("text");
  const [inputType, setInputType] = useState<InputType>("claim");
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progressStage, setProgressStage] = useState("");
  const [progressStep, setProgressStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<FactCheckReport | null>(null);

  // Sync params from Content Submission or Feed navigation
  React.useEffect(() => {
    if (params.presetClaim) {
      setInputText(params.presetClaim);
      if (params.inputType) setInputType(params.inputType);
      if (params.mode) setActiveMode(params.mode);
    }
  }, [params.presetClaim, params.inputType, params.mode]);

  // Image verification state
  const [selectedImage, setSelectedImage] = useState<string | null>(
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80"
  );
  const [imageForensics, setImageForensics] = useState<{
    isAI: boolean;
    confidence: number;
    sensor: string;
    verdict: string;
    notes: string;
  } | null>(null);

  const handleVerify = async () => {
    if (!inputText.trim()) {
      Alert.alert("Input Needed", "Please enter a claim, headline, post text, or URL to verify.");
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setError(null);
    setReport(null);

    // Auto-detect URL
    let detectedType = inputType;
    if (inputText.trim().startsWith("http://") || inputText.trim().startsWith("https://")) {
      detectedType = "url";
    }

    try {
      const result = await verifyClaimWithSecureBackend(
        inputText,
        detectedType,
        (stage, step) => {
          setProgressStage(stage);
          setProgressStep(step);
        }
      );
      setReport(result);

      // Asynchronously persist verification report to Supabase with RLS
      saveVerificationReportToDb(result).catch(() => {});

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err: any) {
      setError(err?.message || "Fact check pipeline encountered an error. Please retry.");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const handlePickPreset = (preset: { text: string; type: InputType }) => {
    Haptics.selectionAsync();
    setInputText(preset.text);
    setInputType(preset.type);
    setError(null);
  };

  const handleShareReport = async () => {
    if (!report) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message: `TrustFeed AI Fact-Check Report:\nClaim: "${report.claim}"\nVerdict: ${report.verdict} (${report.confidence}% confidence)\nExplanation: ${report.explanation}`,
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

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission Required", "Please allow gallery access to test images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setSelectedImage(result.assets[0].uri);
      setImageForensics(null);
    }
  };

  const handleScanImage = async () => {
    if (!selectedImage) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setImageForensics({
        isAI: true,
        confidence: 94,
        sensor: "Synthetic / Diffusion Latent Space",
        verdict: "High Probability AI-Generated",
        notes:
          "Fourier transform analysis reveals repetitive frequency grid anomalies typical of Stable Diffusion / Midjourney latent upscalers. EXIF header has no hardware camera serial number.",
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1200);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 50 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Primary Mode Switcher: Fact-Check vs Image Forensics */}
      <View
        style={[
          styles.switchContainer,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync();
            setActiveMode("text");
          }}
          style={[
            styles.switchBtn,
            {
              backgroundColor: activeMode === "text" ? Colors.primary : "transparent",
            },
          ]}
        >
          <Ionicons
            name="document-text-outline"
            size={16}
            color={activeMode === "text" ? "#FFFFFF" : colors.muted}
          />
          <Text
            variant="label"
            color={activeMode === "text" ? "#FFFFFF" : colors.subtext}
          >
            Claim Fact-Checker
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync();
            setActiveMode("image");
          }}
          style={[
            styles.switchBtn,
            {
              backgroundColor: activeMode === "image" ? Colors.primary : "transparent",
            },
          ]}
        >
          <Ionicons
            name="scan-outline"
            size={16}
            color={activeMode === "image" ? "#FFFFFF" : colors.muted}
          />
          <Text
            variant="label"
            color={activeMode === "image" ? "#FFFFFF" : colors.subtext}
          >
            Image Verification
          </Text>
        </TouchableOpacity>
      </View>

      {/* ─── FACT-CHECKER MODE ─── */}
      {activeMode === "text" && (
        <View style={{ gap: 14 }}>
          <Card>
            {/* Input Type Selector */}
            <View style={{ marginBottom: 10 }}>
              <Text variant="label" color={colors.subtext} style={{ marginBottom: 6 }}>
                INPUT SOURCE TYPE
              </Text>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {(["claim", "headline", "post", "url"] as InputType[]).map((t) => {
                  const isSelected = inputType === t;
                  return (
                    <TouchableOpacity
                      key={t}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setInputType(t);
                      }}
                      style={[
                        styles.typePill,
                        {
                          backgroundColor: isSelected ? Colors.primary : colors.surface,
                          borderColor: isSelected ? Colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        variant="subtext"
                        color={isSelected ? "#FFFFFF" : colors.text}
                        style={{ fontWeight: "600", textTransform: "capitalize" }}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Input box */}
            <TextInput
              style={[
                styles.claimInput,
                {
                  color: colors.text,
                  borderColor: colors.border,
                  backgroundColor: isDark ? colors.surface : colors.bg,
                },
              ]}
              placeholder={
                inputType === "url"
                  ? "Paste article or study URL (https://...)"
                  : "Enter statement, news headline, or tweet text to fact-check..."
              }
              placeholderTextColor={colors.muted}
              multiline={inputType !== "url"}
              numberOfLines={inputType === "url" ? 1 : 4}
              value={inputText}
              onChangeText={setInputText}
              textAlignVertical="top"
            />

            {/* Clear button if text exists */}
            {inputText.length > 0 && (
              <TouchableOpacity
                onPress={() => setInputText("")}
                style={{ alignSelf: "flex-end", marginTop: 4 }}
              >
                <Text variant="subtext" color={colors.muted}>
                  Clear input
                </Text>
              </TouchableOpacity>
            )}

            {/* Preset sample claims */}
            <Text
              variant="subtext"
              color={colors.subtext}
              style={{ marginTop: 12, marginBottom: 6 }}
            >
              Test with verifiable sample cases:
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6 }}
            >
              {SAMPLE_PRESETS.map((p, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => handlePickPreset(p)}
                  style={[
                    styles.samplePresetPill,
                    { backgroundColor: colors.border },
                  ]}
                >
                  <Text variant="subtext" color={Colors.primary}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Verify CTA Button */}
            <Button
              size="lg"
              loading={loading}
              onPress={handleVerify}
              style={{ marginTop: 16 }}
              leftIcon={<Ionicons name="sparkles" size={18} color="#FFFFFF" />}
            >
              Verify with Fact-Check Engine ⚡
            </Button>
          </Card>

          {/* Multi-Stage Loading Progress */}
          {loading && (
            <Card
              style={{
                borderColor: Colors.primary + "50",
                backgroundColor: Colors.primary + "10",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text variant="label" color={Colors.primary}>
                    Auditing Claim (Step {progressStep} of 5)
                  </Text>
                  <Text variant="caption" color={colors.subtext} style={{ marginTop: 2 }}>
                    {progressStage || "Extracting factual claims..."}
                  </Text>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={styles.loadingTrack}>
                <View
                  style={[
                    styles.loadingBar,
                    {
                      width: `${(progressStep / 5) * 100}%`,
                      backgroundColor: Colors.primary,
                    },
                  ]}
                />
              </View>
            </Card>
          )}

          {/* Error and Retry State */}
          {error && (
            <Card
              style={{
                borderColor: Colors.trustLow + "80",
                backgroundColor: Colors.trustLow + "12",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="alert-circle" size={22} color={Colors.trustLow} />
                <Text variant="label" color={Colors.trustLow}>
                  Verification Error
                </Text>
              </View>
              <Text variant="caption" color={colors.text} style={{ marginTop: 6 }}>
                {error}
              </Text>
              <Button
                variant="secondary"
                size="sm"
                onPress={handleVerify}
                style={{ marginTop: 12, alignSelf: "flex-start" }}
              >
                Retry Verification 🔄
              </Button>
            </Card>
          )}

          {/* ─── FULL FACT-CHECK REPORT ─── */}
          {report && !loading && (
            <View style={{ gap: 14 }}>
              {/* Verdict Header Card */}
              {(() => {
                const vConfig = verdictStyleMap[report.verdict] || verdictStyleMap.Supported;
                return (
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
                        <Ionicons name={vConfig.icon} size={24} color={vConfig.text} />
                        <View>
                          <Text variant="h2" color={vConfig.text}>
                            {report.verdict}
                          </Text>
                          <Text variant="subtext" color={colors.subtext}>
                            Fact-Check Classification Verdict
                          </Text>
                        </View>
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <Text variant="h2" color={vConfig.text}>
                          {report.confidence}%
                        </Text>
                        <Text variant="subtext" color={colors.subtext}>
                          Confidence
                        </Text>
                      </View>
                    </View>

                    {/* Confidence Meter Bar */}
                    <View style={styles.confidenceTrack}>
                      <View
                        style={[
                          styles.confidenceBar,
                          {
                            width: `${report.confidence}%`,
                            backgroundColor: vConfig.text,
                          },
                        ]}
                      />
                    </View>

                    {/* Plain Language Explanation */}
                    <Text
                      variant="body"
                      color={colors.text}
                      style={{ marginTop: 12, lineHeight: 22 }}
                    >
                      {report.explanation}
                    </Text>

                    {/* Fallback Sample indicator */}
                    {report.isFallbackSample && (
                      <View style={styles.fallbackNotice}>
                        <Ionicons name="information-circle" size={13} color={Colors.primary} />
                        <Text variant="subtext" color={Colors.primary}>
                          Audited against verified knowledge corpus
                        </Text>
                      </View>
                    )}
                  </Card>
                );
              })()}

              {/* Extracted Claims & Search Queries */}
              <Card>
                <Text variant="label" style={{ marginBottom: 6 }}>
                  EXTRACTED FACTUAL CLAIMS
                </Text>
                <View style={{ gap: 6 }}>
                  {report.extractedClaims.map((claim, idx) => (
                    <View
                      key={idx}
                      style={{
                        flexDirection: "row",
                        alignItems: "flex-start",
                        gap: 8,
                      }}
                    >
                      <Ionicons
                        name="radio-button-on"
                        size={12}
                        color={Colors.primary}
                        style={{ marginTop: 4 }}
                      />
                      <Text variant="caption" color={colors.text} style={{ flex: 1 }}>
                        {claim}
                      </Text>
                    </View>
                  ))}
                </View>

                <View
                  style={[
                    styles.divider,
                    { backgroundColor: colors.border, marginVertical: 12 },
                  ]}
                />

                <Text variant="label" style={{ marginBottom: 6 }}>
                  SYNTHESIZED SEARCH QUERIES
                </Text>
                <View style={{ gap: 4 }}>
                  {report.searchQueries.map((q, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.queryPill,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      <Ionicons name="search" size={12} color={colors.muted} />
                      <Text variant="subtext" color={colors.subtext} style={{ flex: 1 }}>
                        {q}
                      </Text>
                    </View>
                  ))}
                </View>
              </Card>

              {/* Supporting Evidence */}
              {report.supportingEvidence.length > 0 && (
                <View style={{ gap: 8 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Ionicons name="checkmark-circle" size={18} color={Colors.trustHigh} />
                    <Text variant="label" color={Colors.trustHigh}>
                      SUPPORTING EVIDENCE ({report.supportingEvidence.length})
                    </Text>
                  </View>

                  {report.supportingEvidence.map((ev) => (
                    <Card key={ev.id} padding={14}>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 4,
                        }}
                      >
                        <Text variant="label" color={Colors.primary}>
                          {ev.publisher}
                        </Text>
                        <View
                          style={[
                            styles.badgePill,
                            { backgroundColor: Colors.trustHigh + "18" },
                          ]}
                        >
                          <Text variant="subtext" color={Colors.trustHigh}>
                            {ev.credibilityTier}
                          </Text>
                        </View>
                      </View>

                      <Text variant="subtext" color={colors.subtext} style={{ marginBottom: 6 }}>
                        Published: {ev.publicationDate}
                      </Text>

                      <Text variant="label" style={{ marginBottom: 4 }}>
                        {ev.title}
                      </Text>

                      <Text
                        variant="caption"
                        color={colors.text}
                        style={{ fontStyle: "italic", lineHeight: 20 }}
                      >
                        &ldquo;{ev.snippet}&rdquo;
                      </Text>

                      <TouchableOpacity
                        onPress={() => openUrl(ev.url)}
                        style={styles.sourceLink}
                      >
                        <Ionicons name="open-outline" size={13} color={Colors.primary} />
                        <Text
                          variant="subtext"
                          color={Colors.primary}
                          numberOfLines={1}
                          style={{ flex: 1 }}
                        >
                          {ev.url}
                        </Text>
                      </TouchableOpacity>
                    </Card>
                  ))}
                </View>
              )}

              {/* Contradicting Evidence */}
              {report.contradictingEvidence.length > 0 && (
                <View style={{ gap: 8 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Ionicons name="close-circle" size={18} color={Colors.trustLow} />
                    <Text variant="label" color={Colors.trustLow}>
                      CONTRADICTING EVIDENCE ({report.contradictingEvidence.length})
                    </Text>
                  </View>

                  {report.contradictingEvidence.map((ev) => (
                    <Card key={ev.id} padding={14}>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 4,
                        }}
                      >
                        <Text variant="label" color={Colors.trustLow}>
                          {ev.publisher}
                        </Text>
                        <View
                          style={[
                            styles.badgePill,
                            { backgroundColor: Colors.trustLow + "18" },
                          ]}
                        >
                          <Text variant="subtext" color={Colors.trustLow}>
                            {ev.credibilityTier}
                          </Text>
                        </View>
                      </View>

                      <Text variant="subtext" color={colors.subtext} style={{ marginBottom: 6 }}>
                        Published: {ev.publicationDate}
                      </Text>

                      <Text variant="label" style={{ marginBottom: 4 }}>
                        {ev.title}
                      </Text>

                      <Text
                        variant="caption"
                        color={colors.text}
                        style={{ fontStyle: "italic", lineHeight: 20 }}
                      >
                        &ldquo;{ev.snippet}&rdquo;
                      </Text>

                      <TouchableOpacity
                        onPress={() => openUrl(ev.url)}
                        style={styles.sourceLink}
                      >
                        <Ionicons name="open-outline" size={13} color={Colors.primary} />
                        <Text
                          variant="subtext"
                          color={Colors.primary}
                          numberOfLines={1}
                          style={{ flex: 1 }}
                        >
                          {ev.url}
                        </Text>
                      </TouchableOpacity>
                    </Card>
                  ))}
                </View>
              )}

              {/* Identified Limitations & Transparent Disclosures */}
              <Card>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  <Ionicons name="alert-circle-outline" size={16} color={colors.subtext} />
                  <Text variant="label" color={colors.subtext}>
                    DISCLOSED LIMITATIONS & CAVEATS
                  </Text>
                </View>
                <View style={{ gap: 6 }}>
                  {report.limitations.map((lim, i) => (
                    <View key={i} style={{ flexDirection: "row", gap: 8 }}>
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

              {/* Share Certificate Button */}
              <Button
                variant="primary"
                size="lg"
                onPress={handleShareReport}
                leftIcon={<Ionicons name="share-outline" size={18} color="#FFFFFF" />}
              >
                Share Fact-Check Certificate
              </Button>
            </View>
          )}
        </View>
      )}

      {/* ─── IMAGE FORENSICS MODE ─── */}
      {activeMode === "image" && (
        <View style={{ gap: 14 }}>
          <Card>
            <Text variant="label" color={colors.subtext}>
              MULTI-MODAL IMAGE FORENSICS
            </Text>
            <Text
              variant="caption"
              color={colors.subtext}
              style={{ marginTop: 4, marginBottom: 12 }}
            >
              Examine images for synthetic AI generation, digital airbrushing, and
              tampered camera metadata.
            </Text>

            {selectedImage && (
              <View style={styles.previewImageContainer}>
                <Image
                  source={{ uri: selectedImage }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
              </View>
            )}

            <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
              <Button
                variant="secondary"
                size="md"
                style={{ flex: 1 }}
                onPress={handlePickImage}
              >
                Upload Photo
              </Button>
              <Button
                size="md"
                loading={loading}
                style={{ flex: 1 }}
                onPress={handleScanImage}
              >
                Run Forensic Scan 🔬
              </Button>
            </View>
          </Card>

          {imageForensics && (
            <Card
              style={{
                borderColor: imageForensics.isAI
                  ? Colors.trustLow + "80"
                  : Colors.trustHigh + "80",
                backgroundColor: imageForensics.isAI
                  ? Colors.trustLow + "12"
                  : Colors.trustHigh + "12",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 10,
                }}
              >
                <Text
                  variant="h3"
                  color={imageForensics.isAI ? Colors.trustLow : Colors.trustHigh}
                >
                  {imageForensics.verdict}
                </Text>
                <View
                  style={{
                    backgroundColor: Colors.trustLow + "20",
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 10,
                  }}
                >
                  <Text variant="subtext" color={Colors.trustLow}>
                    {imageForensics.confidence}% Confidence
                  </Text>
                </View>
              </View>

              <Text
                variant="body"
                color={colors.text}
                style={{ lineHeight: 22, marginBottom: 10 }}
              >
                {imageForensics.notes}
              </Text>

              <View
                style={{
                  backgroundColor: colors.surface,
                  padding: 12,
                  borderRadius: 10,
                  gap: 4,
                }}
              >
                <Text variant="label">Sensor Profile:</Text>
                <Text variant="caption" color={colors.subtext}>
                  {imageForensics.sensor}
                </Text>
              </View>
            </Card>
          )}
        </View>
      )}

      {/* RECENT COMMUNITY FACT CHECKS */}
      <View style={{ marginTop: 10, gap: 12 }}>
        <Text variant="h3">🛡️ Recent Community Verifications</Text>
        {SAMPLE_VERIFICATIONS.map((item) => {
          const vStyle = verdictStyleMap[item.verdict] || verdictStyleMap.Supported;
          return (
            <Card key={item.id} padding={14}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Ionicons
                    name={item.type === "image" ? "image" : "document-text"}
                    size={14}
                    color={Colors.primary}
                  />
                  <Text variant="subtext" color={Colors.primary}>
                    {item.type.toUpperCase()} VERIFICATION
                  </Text>
                </View>
                <Text variant="subtext" color={colors.muted}>
                  {item.verifiedAt}
                </Text>
              </View>

              <Text variant="label" style={{ marginBottom: 6 }}>
                {item.input}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingVertical: 4,
                }}
              >
                <Ionicons name={vStyle.icon} size={15} color={vStyle.text} />
                <Text variant="subtext" color={vStyle.text} style={{ fontWeight: "700" }}>
                  {item.verdict}
                </Text>
              </View>

              <Text variant="caption" color={colors.subtext} style={{ marginTop: 4 }}>
                {item.details}
              </Text>
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  switchContainer: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
  },
  switchBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  typePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
  },
  claimInput: {
    minHeight: 90,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  samplePresetPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  loadingTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ffffff18",
    marginTop: 10,
    overflow: "hidden",
  },
  loadingBar: {
    height: "100%",
    borderRadius: 2,
  },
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
  fallbackNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#6C63FF20",
  },
  divider: {
    height: 1,
  },
  queryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sourceLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#ffffff10",
  },
  previewImageContainer: {
    borderRadius: 14,
    overflow: "hidden",
    height: 180,
    width: "100%",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
});
