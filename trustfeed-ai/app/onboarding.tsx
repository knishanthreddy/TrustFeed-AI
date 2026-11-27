// app/onboarding.tsx
import React, { useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Switch,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/context/ThemeContext";
import { usePreferences } from "@/context/PreferencesContext";
import { Text, Button, Card } from "@/components/ui";
import { Colors } from "@/constants";
import {
  ALL_INTEREST_OPTIONS,
  UNWANTED_TOPIC_OPTIONS,
  LANGUAGE_OPTIONS,
} from "@/lib/mockData";
import { InterestCategory } from "@/types";

const { width } = Dimensions.get("window");

export default function OnboardingScreen() {
  const { colors, isDark } = useTheme();
  const {
    preferences,
    toggleInterest,
    setInterests,
    toggleUnwantedTopic,
    toggleLanguage,
    updateContentPreferences,
    completeOnboarding,
  } = usePreferences();

  const [step, setStep] = useState(0);

  const nextStep = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      await completeOnboarding();
      router.replace("/(tabs)/feed");
    }
  };

  const prevStep = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step > 0) {
      setStep((s) => s - 1);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Header with step progress indicator */}
      <View style={styles.topBar}>
        {step > 0 ? (
          <TouchableOpacity onPress={prevStep} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}

        {/* Progress pills */}
        <View style={styles.progressContainer}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.progressPill,
                {
                  backgroundColor:
                    i <= step ? Colors.primary : colors.border,
                  width: i === step ? 28 : 12,
                },
              ]}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={async () => {
            await completeOnboarding();
            router.replace("/(tabs)/feed");
          }}
          style={styles.skipBtn}
        >
          <Text variant="subtext" color={colors.subtext}>
            Skip
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* STEP 0: Welcome & Concept */}
        {step === 0 && (
          <View style={styles.stepContainer}>
            <View style={styles.heroIconBox}>
              <Ionicons name="shield-checkmark" size={50} color={Colors.primary} />
            </View>

            <Text variant="h1" style={{ textAlign: "center", marginTop: 20 }}>
              Social Media{"\n"}
              <Text variant="h1" color={Colors.primary}>
                Ranked by Truth
              </Text>
            </Text>

            <Text
              variant="body"
              color={colors.subtext}
              style={{ textAlign: "center", marginTop: 12, lineHeight: 24 }}
            >
              Traditional algorithms optimize for anger and sensationalism. TrustFeed AI
              evaluates every claim with Gemini AI and ranks your feed by accuracy,
              freshness, and your chosen interests.
            </Text>

            <View style={{ gap: 12, marginTop: 32, width: "100%" }}>
              <Card padding={14}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Ionicons name="sparkles" size={22} color={Colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text variant="label">AI Trust Scoring</Text>
                    <Text variant="caption" color={colors.subtext}>
                      Real-time fact-checks and source credibility badges.
                    </Text>
                  </View>
                </View>
              </Card>

              <Card padding={14}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Ionicons name="options" size={22} color={Colors.trustHigh} />
                  <View style={{ flex: 1 }}>
                    <Text variant="label">You Control the Algorithm</Text>
                    <Text variant="caption" color={colors.subtext}>
                      Select wanted topics, block unwanted tropes, tune trust thresholds.
                    </Text>
                  </View>
                </View>
              </Card>

              <Card padding={14}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Ionicons name="heart-circle" size={22} color={Colors.accent} />
                  <View style={{ flex: 1 }}>
                    <Text variant="label">Digital Wellbeing Built-in</Text>
                    <Text variant="caption" color={colors.subtext}>
                      Mindful reading meters and misinformation exposure tracking.
                    </Text>
                  </View>
                </View>
              </Card>
            </View>
          </View>
        )}

        {/* STEP 1: Core Interests Selection (9 topics required) */}
        {step === 1 && (
          <View style={styles.stepContainer}>
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <Text variant="h2" style={{ textAlign: "center" }}>
                Select Your Interests
              </Text>
              <Text
                variant="body"
                color={colors.subtext}
                style={{ textAlign: "center", marginTop: 6 }}
              >
                Choose topics you care about. Our ranking algorithm gives priority
                to authentic stories in these domains.
              </Text>
              <View
                style={[
                  styles.countBadge,
                  { backgroundColor: Colors.primary + "18" },
                ]}
              >
                <Text variant="caption" color={Colors.primary}>
                  {preferences.interests.length} of 9 selected
                </Text>
              </View>
            </View>

            <View style={styles.grid}>
              {ALL_INTEREST_OPTIONS.map((item) => {
                const isSelected = preferences.interests.includes(
                  item.id as InterestCategory
                );
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={async () => {
                      await Haptics.impactAsync(
                        Haptics.ImpactFeedbackStyle.Light
                      );
                      toggleInterest(item.id as InterestCategory);
                    }}
                    style={[
                      styles.interestCard,
                      {
                        backgroundColor: isSelected
                          ? Colors.primary + (isDark ? "26" : "18")
                          : colors.card,
                        borderColor: isSelected ? Colors.primary : colors.border,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <View style={styles.interestHeader}>
                      <View
                        style={[
                          styles.iconCircle,
                          {
                            backgroundColor: isSelected
                              ? Colors.primary
                              : colors.border,
                          },
                        ]}
                      >
                        <Ionicons
                          name={item.icon as any}
                          size={18}
                          color={isSelected ? "#FFFFFF" : colors.muted}
                        />
                      </View>
                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color={Colors.primary}
                        />
                      )}
                    </View>
                    <Text
                      variant="label"
                      color={isSelected ? Colors.primary : colors.text}
                      style={{ marginTop: 8 }}
                    >
                      {item.name}
                    </Text>
                    <Text
                      variant="subtext"
                      color={colors.subtext}
                      numberOfLines={2}
                      style={{ marginTop: 2 }}
                    >
                      {item.description}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Quick action buttons */}
            <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
              <TouchableOpacity
                onPress={() =>
                  setInterests(
                    ALL_INTEREST_OPTIONS.map((i) => i.id as InterestCategory)
                  )
                }
              >
                <Text variant="caption" color={Colors.primary}>
                  Select All
                </Text>
              </TouchableOpacity>
              <Text variant="caption" color={colors.muted}>
                ·
              </Text>
              <TouchableOpacity onPress={() => setInterests([])}>
                <Text variant="caption" color={colors.subtext}>
                  Clear All
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP 2: Unwanted Topics & Guardrails */}
        {step === 2 && (
          <View style={styles.stepContainer}>
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <Text variant="h2" style={{ textAlign: "center" }}>
                Filter Unwanted Topics
              </Text>
              <Text
                variant="body"
                color={colors.subtext}
                style={{ textAlign: "center", marginTop: 6 }}
              >
                Select content types you want suppressed or completely filtered
                from your feed.
              </Text>
            </View>

            <View style={{ width: "100%", gap: 10 }}>
              {UNWANTED_TOPIC_OPTIONS.map((topic) => {
                const isSelected = preferences.unwantedTopics.includes(topic);
                return (
                  <TouchableOpacity
                    key={topic}
                    onPress={async () => {
                      await Haptics.impactAsync(
                        Haptics.ImpactFeedbackStyle.Light
                      );
                      toggleUnwantedTopic(topic);
                    }}
                    style={[
                      styles.unwantedRow,
                      {
                        backgroundColor: isSelected
                          ? Colors.trustLow + "18"
                          : colors.card,
                        borderColor: isSelected
                          ? Colors.trustLow + "60"
                          : colors.border,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={isSelected ? "ban" : "ellipse-outline"}
                      size={20}
                      color={isSelected ? Colors.trustLow : colors.muted}
                    />
                    <Text
                      variant="body"
                      color={isSelected ? Colors.trustLow : colors.text}
                      style={{ flex: 1, marginLeft: 12 }}
                    >
                      {topic}
                    </Text>
                    {isSelected && (
                      <View
                        style={{
                          backgroundColor: Colors.trustLow + "20",
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          borderRadius: 8,
                        }}
                      >
                        <Text variant="subtext" color={Colors.trustLow}>
                          Blocked
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* STEP 3: Languages & Quality Preferences */}
        {step === 3 && (
          <View style={styles.stepContainer}>
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              <Text variant="h2" style={{ textAlign: "center" }}>
                Preferences & Languages
              </Text>
              <Text
                variant="body"
                color={colors.subtext}
                style={{ textAlign: "center", marginTop: 6 }}
              >
                Finalize your content languages and trust sensitivity.
              </Text>
            </View>

            {/* Language Selection */}
            <View style={{ width: "100%", marginBottom: 20 }}>
              <Text variant="label" style={{ marginBottom: 10 }}>
                Preferred Languages
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {LANGUAGE_OPTIONS.map((lang) => {
                  const isSelected = preferences.languages.includes(lang.code);
                  return (
                    <TouchableOpacity
                      key={lang.code}
                      onPress={async () => {
                        await Haptics.impactAsync(
                          Haptics.ImpactFeedbackStyle.Light
                        );
                        toggleLanguage(lang.code);
                      }}
                      style={[
                        styles.langPill,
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
                        variant="label"
                        color={isSelected ? "#FFFFFF" : colors.text}
                      >
                        {lang.name}
                      </Text>
                      <Text
                        variant="subtext"
                        color={isSelected ? "#FFFFFFAA" : colors.subtext}
                      >
                        ({lang.region})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Trust sensitivity switches */}
            <View style={{ width: "100%", gap: 12 }}>
              <Text variant="label">Algorithm Safeguards</Text>

              <Card padding={14}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text variant="label">Filter Extreme Flags</Text>
                    <Text variant="caption" color={colors.subtext}>
                      Auto-hide posts flagged with extreme medical or conspiracy
                      misinformation.
                    </Text>
                  </View>
                  <Switch
                    value={preferences.contentPreferences.filterExtremeFlags}
                    onValueChange={(val) =>
                      updateContentPreferences({ filterExtremeFlags: val })
                    }
                    trackColor={{
                      false: colors.border,
                      true: Colors.primary + "90",
                    }}
                    thumbColor={
                      preferences.contentPreferences.filterExtremeFlags
                        ? Colors.primary
                        : colors.muted
                    }
                  />
                </View>
              </Card>

              <Card padding={14}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text variant="label">Show Fact-Check Badges</Text>
                    <Text variant="caption" color={colors.subtext}>
                      Always display trust rating and reasoning card inline on
                      every post.
                    </Text>
                  </View>
                  <Switch
                    value={preferences.contentPreferences.showFactCheckBadges}
                    onValueChange={(val) =>
                      updateContentPreferences({ showFactCheckBadges: val })
                    }
                    trackColor={{
                      false: colors.border,
                      true: Colors.primary + "90",
                    }}
                    thumbColor={
                      preferences.contentPreferences.showFactCheckBadges
                        ? Colors.primary
                        : colors.muted
                    }
                  />
                </View>
              </Card>

              <Card padding={14}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text variant="label">Mindful Break Reminders</Text>
                    <Text variant="caption" color={colors.subtext}>
                      Prompt a gentle breather after 25 minutes of continuous
                      reading.
                    </Text>
                  </View>
                  <Switch
                    value={preferences.contentPreferences.mindfulBreaksEnabled}
                    onValueChange={(val) =>
                      updateContentPreferences({ mindfulBreaksEnabled: val })
                    }
                    trackColor={{
                      false: colors.border,
                      true: Colors.primary + "90",
                    }}
                    thumbColor={
                      preferences.contentPreferences.mindfulBreaksEnabled
                        ? Colors.primary
                        : colors.muted
                    }
                  />
                </View>
              </Card>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom action button */}
      <View style={[styles.bottomBar, { borderTopColor: colors.border }]}>
        <Button size="lg" onPress={nextStep}>
          {step === 3 ? "Generate My Trusted Feed 🚀" : "Continue"}
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  skipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  progressPill: {
    height: 6,
    borderRadius: 3,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  stepContainer: {
    alignItems: "center",
  },
  heroIconBox: {
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: Colors.primary + "20",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    marginTop: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
  },
  interestCard: {
    width: (width - 52) / 2,
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 14,
  },
  interestHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  unwantedRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
});
