// app/content-preview.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";
import { Colors } from "@/constants";
import { inspectSocialUrl, PlatformInspectionResult } from "@/lib/api";
import { validateImageFile } from "@/lib/geminiVision";

type InputMode = "url" | "text" | "image";

const SAMPLE_URLS = [
  { label: "X / Twitter", url: "https://x.com/tech_insider/status/1882001928" },
  { label: "Instagram (Gated)", url: "https://www.instagram.com/p/C9kM9s9L1A/" },
  { label: "Reddit", url: "https://reddit.com/r/science/comments/new_discovery" },
  { label: "News Publication", url: "https://reuters.com/technology/ai-breakthrough-2025" },
];

export default function ContentPreviewScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    sharedUrl?: string;
    sharedText?: string;
    sharedImage?: string;
  }>();

  const [mode, setMode] = useState<InputMode>("url");
  const [urlInput, setUrlInput] = useState(params.sharedUrl || "");
  const [textInput, setTextInput] = useState(params.sharedText || "");
  const [selectedImage, setSelectedImage] = useState<ImagePicker.ImagePickerAsset | null>(null);

  const [isInspecting, setIsInspecting] = useState(false);
  const [inspectionResult, setInspectionResult] = useState<PlatformInspectionResult | null>(null);

  // Handle incoming shared params from Android Share Intent / Deep Link
  useEffect(() => {
    if (params.sharedUrl) {
      setMode("url");
      setUrlInput(params.sharedUrl);
      handleInspectUrl(params.sharedUrl);
    } else if (params.sharedText) {
      setMode("text");
      setTextInput(params.sharedText);
    } else if (params.sharedImage) {
      setMode("image");
      setSelectedImage({
        uri: params.sharedImage,
        width: 1080,
        height: 1080,
      } as ImagePicker.ImagePickerAsset);
    }
  }, [params.sharedUrl, params.sharedText, params.sharedImage]);

  const handleInspectUrl = async (targetUrl?: string) => {
    const urlToTest = targetUrl || urlInput;
    if (!urlToTest.trim()) {
      Alert.alert("URL Required", "Please enter a web link or social media post URL.");
      return;
    }

    try {
      Haptics.selectionAsync();
    } catch {}

    setIsInspecting(true);
    try {
      const res = await inspectSocialUrl(urlToTest);
      setInspectionResult(res);
      if (res.extractedClaim && !textInput) {
        setTextInput(res.extractedClaim);
      }
    } catch (e: any) {
      Alert.alert("Inspection Error", e.message || "Failed to analyze link.");
    } finally {
      setIsInspecting(false);
    }
  };

  const pickImageFromGallery = async () => {
    try {
      Haptics.selectionAsync();
    } catch {}

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "TrustFeed AI requires photo library access to inspect images for tampering and visual anomalies."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.9,
      base64: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) return;

    const asset = result.assets[0];
    const validation = validateImageFile(asset);

    if (!validation.valid) {
      Alert.alert("Invalid File", validation.error || "Unsupported image format or file size exceeded.");
      return;
    }

    setSelectedImage(asset);
  };

  const handleProceedToVerify = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    if (mode === "image" && selectedImage) {
      router.push({
        pathname: "/image-verifier",
        params: { initialUri: selectedImage.uri },
      });
      return;
    }

    const claimToVerify = textInput.trim() || urlInput.trim();
    if (!claimToVerify) {
      Alert.alert("Missing Content", "Please enter a claim or URL before initiating verification.");
      return;
    }

    // Direct user to verify tab with prefilled parameters
    router.push({
      pathname: "/(tabs)/verify",
      params: {
        presetClaim: claimToVerify,
        inputType: mode === "url" ? "url" : "claim",
      },
    });
  };

  const handleShareToFeed = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}

    const content = textInput.trim() || urlInput.trim();
    router.push({
      pathname: "/compose",
      params: {
        initialContent: content,
        initialImage: selectedImage?.uri || "",
      },
    });
  };

  const handleClear = () => {
    setUrlInput("");
    setTextInput("");
    setSelectedImage(null);
    setInspectionResult(null);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header Banner */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 20,
          padding: 18,
          marginBottom: 16,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              backgroundColor: Colors.primary + "15",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 10,
            }}
          >
            <Ionicons name="shield-checkmark" size={22} color={Colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: 18, fontFamily: "Inter_700Bold" }}>
              Content Submission & Preview
            </Text>
            <Text style={{ color: colors.subtext, fontSize: 13, fontFamily: "Inter_400Regular" }}>
              Pre-audit social media links, text statements, or screenshots
            </Text>
          </View>
        </View>
      </View>

      {/* Mode Switcher Tabs */}
      <View
        style={{
          flexDirection: "row",
          backgroundColor: colors.surface,
          borderRadius: 14,
          padding: 4,
          marginBottom: 16,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <TouchableOpacity
          onPress={() => setMode("url")}
          style={{
            flex: 1,
            paddingVertical: 10,
            borderRadius: 10,
            alignItems: "center",
            backgroundColor: mode === "url" ? Colors.primary : "transparent",
            flexDirection: "row",
            justifyContent: "center",
          }}
        >
          <Ionicons
            name="link-outline"
            size={16}
            color={mode === "url" ? "#FFFFFF" : colors.subtext}
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              color: mode === "url" ? "#FFFFFF" : colors.subtext,
              fontFamily: "Inter_600SemiBold",
              fontSize: 13,
            }}
          >
            Social Link
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setMode("text")}
          style={{
            flex: 1,
            paddingVertical: 10,
            borderRadius: 10,
            alignItems: "center",
            backgroundColor: mode === "text" ? Colors.primary : "transparent",
            flexDirection: "row",
            justifyContent: "center",
          }}
        >
          <Ionicons
            name="document-text-outline"
            size={16}
            color={mode === "text" ? "#FFFFFF" : colors.subtext}
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              color: mode === "text" ? "#FFFFFF" : colors.subtext,
              fontFamily: "Inter_600SemiBold",
              fontSize: 13,
            }}
          >
            Text / Claim
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setMode("image")}
          style={{
            flex: 1,
            paddingVertical: 10,
            borderRadius: 10,
            alignItems: "center",
            backgroundColor: mode === "image" ? Colors.primary : "transparent",
            flexDirection: "row",
            justifyContent: "center",
          }}
        >
          <Ionicons
            name="image-outline"
            size={16}
            color={mode === "image" ? "#FFFFFF" : colors.subtext}
            style={{ marginRight: 6 }}
          />
          <Text
            style={{
              color: mode === "image" ? "#FFFFFF" : colors.subtext,
              fontFamily: "Inter_600SemiBold",
              fontSize: 13,
            }}
          >
            Screenshot
          </Text>
        </TouchableOpacity>
      </View>

      {/* Mode 1: URL Input */}
      {mode === "url" && (
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 14,
              fontFamily: "Inter_600SemiBold",
              marginBottom: 8,
            }}
          >
            Paste Social Media or News URL:
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 12,
              marginBottom: 12,
            }}
          >
            <Ionicons name="globe-outline" size={18} color={colors.muted} />
            <TextInput
              value={urlInput}
              onChangeText={(txt) => {
                setUrlInput(txt);
                setInspectionResult(null);
              }}
              placeholder="e.g. https://x.com/..., https://reddit.com/..."
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              keyboardType="url"
              style={{
                flex: 1,
                paddingVertical: 12,
                paddingHorizontal: 10,
                color: colors.text,
                fontSize: 14,
                fontFamily: "Inter_400Regular",
              }}
            />
            {urlInput.length > 0 && (
              <TouchableOpacity onPress={() => setUrlInput("")}>
                <Ionicons name="close-circle" size={18} color={colors.muted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Quick Sample Link Chips */}
          <View style={{ marginBottom: 12 }}>
            <Text
              style={{
                color: colors.subtext,
                fontSize: 12,
                fontFamily: "Inter_500Medium",
                marginBottom: 6,
              }}
            >
              Test with sample platforms:
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {SAMPLE_URLS.map((sample, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    setUrlInput(sample.url);
                    handleInspectUrl(sample.url);
                  }}
                  style={{
                    backgroundColor: isDark ? "#2D3748" : "#E2E8F0",
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 20,
                    marginRight: 8,
                  }}
                >
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 12,
                      fontFamily: "Inter_500Medium",
                    }}
                  >
                    {sample.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <TouchableOpacity
            onPress={() => handleInspectUrl()}
            disabled={isInspecting || !urlInput.trim()}
            style={{
              backgroundColor: isInspecting || !urlInput.trim() ? colors.border : Colors.primary,
              borderRadius: 12,
              paddingVertical: 12,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {isInspecting ? (
              <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
            ) : (
              <Ionicons name="search" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
            )}
            <Text style={{ color: "#FFFFFF", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
              {isInspecting ? "Inspecting Platform Security..." : "Inspect & Extract Claims"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Mode 2: Text / Headline Input */}
      {mode === "text" && (
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 14,
              fontFamily: "Inter_600SemiBold",
              marginBottom: 8,
            }}
          >
            Claim, Headline, or Post Text:
          </Text>

          <TextInput
            value={textInput}
            onChangeText={setTextInput}
            multiline
            numberOfLines={5}
            placeholder="Type or paste the specific statement, post caption, or news headline you want to evaluate..."
            placeholderTextColor={colors.muted}
            style={{
              backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 12,
              color: colors.text,
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              minHeight: 110,
              textAlignVertical: "top",
              marginBottom: 10,
            }}
          />

          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: colors.subtext, fontSize: 11, fontFamily: "Inter_400Regular" }}>
              {textInput.length} characters
            </Text>
            {textInput.length > 0 && (
              <TouchableOpacity onPress={() => setTextInput("")}>
                <Text style={{ color: "#EF4444", fontSize: 12, fontFamily: "Inter_500Medium" }}>
                  Clear Text
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Mode 3: Image / Screenshot Upload */}
      {mode === "image" && (
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 14,
              fontFamily: "Inter_600SemiBold",
              marginBottom: 8,
            }}
          >
            Upload Social Media Screenshot or Photo:
          </Text>

          {selectedImage ? (
            <View style={{ marginBottom: 12 }}>
              <Image
                source={{ uri: selectedImage.uri }}
                style={{
                  width: "100%",
                  height: 220,
                  borderRadius: 12,
                  resizeMode: "cover",
                  marginBottom: 10,
                }}
              />
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <Text
                    style={{
                      color: "#10B981",
                      fontSize: 12,
                      fontFamily: "Inter_500Medium",
                      marginLeft: 4,
                    }}
                  >
                    Image Validated (JPG/PNG/WEBP ≤ 10MB)
                  </Text>
                </View>
                <TouchableOpacity onPress={pickImageFromGallery}>
                  <Text
                    style={{
                      color: Colors.primary,
                      fontSize: 13,
                      fontFamily: "Inter_600SemiBold",
                    }}
                  >
                    Change Image
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              onPress={pickImageFromGallery}
              style={{
                borderWidth: 2,
                borderColor: Colors.primary + "60",
                borderStyle: "dashed",
                borderRadius: 14,
                paddingVertical: 36,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: Colors.primary + "08",
                marginBottom: 10,
              }}
            >
              <Ionicons name="cloud-upload-outline" size={36} color={Colors.primary} />
              <Text
                style={{
                  color: colors.text,
                  fontSize: 15,
                  fontFamily: "Inter_600SemiBold",
                  marginTop: 8,
                }}
              >
                Tap to Select from Gallery
              </Text>
              <Text
                style={{
                  color: colors.subtext,
                  fontSize: 12,
                  fontFamily: "Inter_400Regular",
                  marginTop: 4,
                }}
              >
                Supports JPG, PNG, WEBP (Max 10 MB)
              </Text>
            </TouchableOpacity>
          )}

          {/* Optional Context for Image */}
          <Text
            style={{
              color: colors.subtext,
              fontSize: 12,
              fontFamily: "Inter_500Medium",
              marginBottom: 4,
              marginTop: 6,
            }}
          >
            Context or Accompanying Claim (Optional):
          </Text>
          <TextInput
            value={textInput}
            onChangeText={setTextInput}
            placeholder="e.g. This photo claims to show a protest in Paris yesterday..."
            placeholderTextColor={colors.muted}
            style={{
              backgroundColor: isDark ? "#1E293B" : "#F8FAFC",
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 10,
              color: colors.text,
              fontSize: 13,
              fontFamily: "Inter_400Regular",
            }}
          />
        </View>
      )}

      {/* PLATFORM ACCESS RESTRICTION BANNER (Ethical Guardrail) */}
      {inspectionResult?.isRestricted && (
        <View
          style={{
            backgroundColor: isDark ? "#451A03" : "#FFFBEB",
            borderColor: "#F59E0B",
            borderWidth: 1.5,
            borderRadius: 16,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <Ionicons name="lock-closed" size={20} color="#D97706" style={{ marginRight: 8 }} />
            <Text
              style={{
                color: isDark ? "#FDE68A" : "#B45309",
                fontSize: 15,
                fontFamily: "Inter_700Bold",
              }}
            >
              Platform Access Boundary: {inspectionResult.platform}
            </Text>
          </View>

          <Text
            style={{
              color: isDark ? "#FEF3C7" : "#92400E",
              fontSize: 13,
              fontFamily: "Inter_400Regular",
              lineHeight: 19,
              marginBottom: 12,
            }}
          >
            {inspectionResult.reason}
          </Text>

          <View
            style={{
              backgroundColor: isDark ? "#291807" : "#FEF3C7",
              borderRadius: 12,
              padding: 10,
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                color: isDark ? "#FDE68A" : "#78350F",
                fontSize: 12,
                fontFamily: "Inter_600SemiBold",
                marginBottom: 4,
              }}
            >
              Recommended Compliance Workflow:
            </Text>
            <Text
              style={{
                color: isDark ? "#FCD34D" : "#92400E",
                fontSize: 12,
                fontFamily: "Inter_400Regular",
              }}
            >
              {inspectionResult.recommendation}
            </Text>
          </View>

          {/* Quick Fallback Action Buttons */}
          <View style={{ flexDirection: "row", gap: 10 }}>
            <TouchableOpacity
              onPress={() => setMode("text")}
              style={{
                flex: 1,
                backgroundColor: isDark ? "#78350F" : "#F59E0B",
                borderRadius: 10,
                paddingVertical: 10,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
              }}
            >
              <Ionicons name="create-outline" size={15} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={{ color: "#FFFFFF", fontSize: 12, fontFamily: "Inter_600SemiBold" }}>
                Paste Text Caption
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setMode("image");
                pickImageFromGallery();
              }}
              style={{
                flex: 1,
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 10,
                paddingVertical: 10,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
              }}
            >
              <Ionicons name="camera-outline" size={15} color={colors.text} style={{ marginRight: 6 }} />
              <Text style={{ color: colors.text, fontSize: 12, fontFamily: "Inter_600SemiBold" }}>
                Upload Screenshot
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* CONTENT PREVIEW CARD (Visible when content exists) */}
      {(textInput.trim().length > 0 || selectedImage || inspectionResult) && (
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 18,
            padding: 16,
            borderWidth: 1.5,
            borderColor: Colors.primary + "40",
            marginBottom: 20,
            shadowColor: Colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 10,
            elevation: 3,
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
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  backgroundColor: Colors.primary + "20",
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 6,
                  marginRight: 8,
                }}
              >
                <Text
                  style={{
                    color: Colors.primary,
                    fontSize: 11,
                    fontFamily: "Inter_700Bold",
                    textTransform: "uppercase",
                  }}
                >
                  {inspectionResult?.platform || (mode === "image" ? "Image Audit" : "Direct Input")}
                </Text>
              </View>
              <Text style={{ color: colors.subtext, fontSize: 12, fontFamily: "Inter_500Medium" }}>
                Pre-Verification Stage
              </Text>
            </View>

            <TouchableOpacity onPress={handleClear}>
              <Text style={{ color: colors.subtext, fontSize: 12, fontFamily: "Inter_500Medium" }}>
                Reset
              </Text>
            </TouchableOpacity>
          </View>

          {/* Editable Preview Claim */}
          <Text
            style={{
              color: colors.text,
              fontSize: 15,
              fontFamily: "Inter_600SemiBold",
              lineHeight: 22,
              marginBottom: 12,
            }}
          >
            "{textInput.trim() || inspectionResult?.extractedClaim || "Attached image verification payload"}"
          </Text>

          {/* Attached Image Thumbnail */}
          {selectedImage && (
            <Image
              source={{ uri: selectedImage.uri }}
              style={{
                width: "100%",
                height: 160,
                borderRadius: 10,
                resizeMode: "cover",
                marginBottom: 12,
              }}
            />
          )}

          {/* Core Trust Assertion Tags */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
            <View
              style={{
                backgroundColor: isDark ? "#1E293B" : "#F1F5F9",
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: colors.subtext, fontSize: 11, fontFamily: "Inter_500Medium" }}>
                🔍 Claim Extraction Active
              </Text>
            </View>
            <View
              style={{
                backgroundColor: isDark ? "#1E293B" : "#F1F5F9",
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: colors.subtext, fontSize: 11, fontFamily: "Inter_500Medium" }}>
                🛡️ Multi-Source Corroboration
              </Text>
            </View>
            <View
              style={{
                backgroundColor: isDark ? "#1E293B" : "#F1F5F9",
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: colors.subtext, fontSize: 11, fontFamily: "Inter_500Medium" }}>
                🔒 Zero Private Scraping
              </Text>
            </View>
          </View>

          {/* Primary Action: Run AI Verification */}
          <TouchableOpacity
            onPress={handleProceedToVerify}
            style={{
              backgroundColor: Colors.primary,
              borderRadius: 12,
              paddingVertical: 14,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Ionicons name="sparkles" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={{ color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_700Bold" }}>
              {mode === "image" ? "Inspect Image Forensics 🔬" : "Audit & Verify with AI ⚡"}
            </Text>
          </TouchableOpacity>

          {/* Secondary Action: Share to TrustFeed Community */}
          <TouchableOpacity
            onPress={handleShareToFeed}
            style={{
              backgroundColor: "transparent",
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 12,
              paddingVertical: 11,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Ionicons name="paper-plane-outline" size={16} color={colors.text} style={{ marginRight: 6 }} />
            <Text style={{ color: colors.text, fontSize: 13, fontFamily: "Inter_600SemiBold" }}>
              Publish to TrustFeed Community
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Ethical Standards & Compliance Footer */}
      <View
        style={{
          backgroundColor: isDark ? "#0F172A" : "#F8FAFC",
          borderRadius: 14,
          padding: 14,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
          <Ionicons name="shield-outline" size={16} color={colors.subtext} style={{ marginRight: 6 }} />
          <Text style={{ color: colors.subtext, fontSize: 12, fontFamily: "Inter_600SemiBold" }}>
            TrustFeed Anti-Scraping & Privacy Policy
          </Text>
        </View>
        <Text style={{ color: colors.subtext, fontSize: 11, fontFamily: "Inter_400Regular", lineHeight: 16 }}>
          TrustFeed AI respects digital boundaries and platform terms of service. We never bypass password screens, session tokens, or private group restrictions. For gated media, users maintain full control through direct caption entry and manual screenshot submission.
        </Text>
      </View>
    </ScrollView>
  );
}
