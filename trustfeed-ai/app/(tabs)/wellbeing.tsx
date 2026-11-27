// app/(tabs)/wellbeing.tsx
import React, { useState } from "react";
import {
  View,
  ScrollView,
  Switch,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/context/ThemeContext";
import { usePreferences } from "@/context/PreferencesContext";
import { Text, Card, Button } from "@/components/ui";
import { Colors } from "@/constants";

const WEEKLY_DEMO_DATA = [
  { day: "Mon", minutes: 28, verifiedPercent: 92 },
  { day: "Tue", minutes: 35, verifiedPercent: 88 },
  { day: "Wed", minutes: 42, verifiedPercent: 94 },
  { day: "Thu", minutes: 25, verifiedPercent: 90 },
  { day: "Fri", minutes: 38, verifiedPercent: 86 },
  { day: "Sat", minutes: 48, verifiedPercent: 95 },
  { day: "Sun", minutes: 34, verifiedPercent: 91 },
];

const CATEGORY_STATS = [
  { name: "Technology", percent: 38, minutes: 13, color: Colors.primary },
  { name: "Science", percent: 26, minutes: 9, color: "#38BDF8" },
  { name: "Health", percent: 18, minutes: 6, color: Colors.trustHigh },
  { name: "Education", percent: 12, minutes: 4, color: "#F59E0B" },
  { name: "Other", percent: 6, minutes: 2, color: "#A855F7" },
];

const GOAL_OPTIONS = [15, 30, 45, 60, 90];
const REMINDER_INTERVALS = [15, 20, 25, 35, 45];

export default function WellbeingScreen() {
  const { colors, isDark } = useTheme();
  const {
    preferences,
    setDailyScreenTimeGoal,
    setBreakReminder,
  } = usePreferences();

  const [breakModalVisible, setBreakModalVisible] = useState(false);

  const screenTime = preferences.todayScreenTimeMinutes || 34;
  const dailyGoal = preferences.dailyScreenTimeGoalMinutes || 45;
  const breakMinutes = preferences.breakReminderMinutes || 25;
  const breakEnabled = preferences.breakRemindersEnabled ?? true;

  const progressPercent = Math.min(100, Math.round((screenTime / dailyGoal) * 100));
  const isOverGoal = screenTime > dailyGoal;

  const handleSelectGoal = async (minutes: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDailyScreenTimeGoal(minutes);
  };

  const handleSelectInterval = async (minutes: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setBreakReminder(minutes, breakEnabled);
  };

  const handleToggleBreakReminder = async (val: boolean) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setBreakReminder(breakMinutes, val);
  };

  const triggerBreatherModal = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setBreakModalVisible(true);
  };

  const maxWeeklyMinutes = Math.max(...WEEKLY_DEMO_DATA.map((d) => d.minutes), dailyGoal);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ─── PROTOTYPE SCOPE CLARIFICATION BANNER ─── */}
      <Card
        style={{
          borderColor: Colors.primary + "40",
          backgroundColor: Colors.primary + "12",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
          <Ionicons name="information-circle" size={20} color={Colors.primary} style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text variant="label" color={Colors.primary}>
              PROTOTYPE USAGE SCOPE NOTICE
            </Text>
            <Text variant="subtext" color={colors.subtext} style={{ marginTop: 4, lineHeight: 18 }}>
              This digital wellbeing dashboard tracks active engagement and feed reading time strictly inside{" "}
              <Text variant="subtext" color={colors.text} style={{ fontWeight: "700" }}>
                TrustFeed AI
              </Text>
              . In compliance with mobile OS sandboxing and privacy limits, it does not monitor external device screen
              time or usage across third-party social media apps.
            </Text>
          </View>
        </View>
      </Card>

      {/* ─── DAILY APP USAGE METER ─── */}
      <Card
        style={{
          borderColor: isOverGoal ? Colors.accent + "80" : Colors.trustHigh + "40",
          backgroundColor: isOverGoal ? Colors.accent + "12" : Colors.trustHigh + "10",
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View>
            <Text variant="subtext" color={colors.subtext}>
              TODAY&apos;S TRUSTFEED USAGE
            </Text>
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6, marginTop: 4 }}>
              <Text variant="h1" color={isOverGoal ? Colors.accent : colors.text}>
                {screenTime}
              </Text>
              <Text variant="body" color={colors.subtext}>
                minutes
              </Text>
            </View>
          </View>

          <View style={{ alignItems: "flex-end" }}>
            <Text variant="subtext" color={colors.subtext}>
              DAILY MINDFUL GOAL
            </Text>
            <Text variant="h3" color={Colors.primary} style={{ marginTop: 4 }}>
              {dailyGoal} mins
            </Text>
          </View>
        </View>

        {/* Progress track */}
        <View style={[styles.progressTrack, { backgroundColor: isDark ? "#2D2D4A" : "#E2E2F0" }]}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${progressPercent}%`,
                backgroundColor: isOverGoal ? Colors.accent : Colors.trustHigh,
              },
            ]}
          />
        </View>

        <Text variant="caption" color={colors.subtext} style={{ marginTop: 8 }}>
          {isOverGoal
            ? `You have exceeded your daily mindful goal by ${screenTime - dailyGoal} minutes. Consider a screen break.`
            : `You have ${dailyGoal - screenTime} minutes remaining within your mindful reading target.`}
        </Text>
      </Card>

      {/* ─── WEEKLY USAGE GRAPH (MON - SUN) ─── */}
      <Card>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <View>
            <Text variant="label">WEEKLY USAGE TREND</Text>
            <Text variant="subtext" color={colors.subtext}>
              Daily active minutes on TrustFeed AI (Last 7 Days)
            </Text>
          </View>
          <View style={styles.avgBadge}>
            <Text variant="subtext" color={Colors.primary} style={{ fontWeight: "700" }}>
              Avg: 35.7m/d
            </Text>
          </View>
        </View>

        {/* Bar chart */}
        <View style={styles.chartContainer}>
          {WEEKLY_DEMO_DATA.map((item, idx) => {
            const barHeight = Math.max(16, (item.minutes / maxWeeklyMinutes) * 110);
            const isToday = item.day === "Sun";
            const reachedGoal = item.minutes <= dailyGoal;

            return (
              <View key={idx} style={styles.chartCol}>
                <Text variant="subtext" color={colors.muted} style={{ fontSize: 10 }}>
                  {item.minutes}m
                </Text>

                <View style={[styles.barWrap, { height: 110 }]}>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height: barHeight,
                        backgroundColor: isToday
                          ? Colors.primary
                          : reachedGoal
                          ? Colors.trustHigh + "CC"
                          : Colors.accent + "CC",
                      },
                    ]}
                  />
                </View>

                <Text
                  variant="subtext"
                  color={isToday ? Colors.primary : colors.subtext}
                  style={{ fontWeight: isToday ? "700" : "500", marginTop: 4 }}
                >
                  {item.day}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Goal reference legend */}
        <View style={styles.chartLegend}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={[styles.legendDot, { backgroundColor: Colors.trustHigh }]} />
            <Text variant="subtext" color={colors.subtext}>
              Within Goal (≤ {dailyGoal}m)
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={[styles.legendDot, { backgroundColor: Colors.accent }]} />
            <Text variant="subtext" color={colors.subtext}>
              Exceeded Goal
            </Text>
          </View>
        </View>
      </Card>

      {/* ─── VERIFIED VS SUSPICIOUS POST COUNTS & CONTENT STATS ─── */}
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Card style={{ flex: 1 }} padding={14}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="shield-checkmark" size={18} color={Colors.trustHigh} />
            <Text variant="subtext" color={Colors.trustHigh} style={{ fontWeight: "700" }}>
              VERIFIED READ
            </Text>
          </View>
          <Text variant="h1" style={{ marginTop: 6 }}>
            {preferences.verifiedPostsViewedCount || 48}
          </Text>
          <Text variant="caption" color={colors.subtext} style={{ marginTop: 2 }}>
            High-trust peer-reviewed & official posts viewed.
          </Text>
        </Card>

        <Card style={{ flex: 1 }} padding={14}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="warning" size={18} color={Colors.trustLow} />
            <Text variant="subtext" color={Colors.trustLow} style={{ fontWeight: "700" }}>
              SUSPICIOUS
            </Text>
          </View>
          <Text variant="h1" style={{ marginTop: 6 }}>
            {preferences.suspiciousPostsViewedCount || 6}
          </Text>
          <Text variant="caption" color={colors.subtext} style={{ marginTop: 2 }}>
            Flagged or debunked claims neutralized.
          </Text>
        </Card>
      </View>

      {/* ─── CONTENT CONSUMPTION & MOST VIEWED CATEGORIES ─── */}
      <Card>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <Text variant="label">MOST VIEWED CATEGORIES</Text>
          <Text variant="subtext" color={colors.subtext}>
            Today&apos;s Topic Distribution
          </Text>
        </View>

        {/* Multi-segment progress bar */}
        <View style={styles.segmentedProgress}>
          {CATEGORY_STATS.map((cat, i) => (
            <View
              key={i}
              style={{
                width: `${cat.percent}%`,
                height: "100%",
                backgroundColor: cat.color,
              }}
            />
          ))}
        </View>

        {/* Category breakdown list */}
        <View style={{ gap: 8, marginTop: 12 }}>
          {CATEGORY_STATS.map((cat, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={[styles.legendDot, { backgroundColor: cat.color }]} />
                <Text variant="caption" color={colors.text}>
                  {cat.name}
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text variant="subtext" color={colors.subtext}>
                  {cat.minutes} mins
                </Text>
                <Text variant="caption" color={colors.text} style={{ fontWeight: "700", minWidth: 32, textAlign: "right" }}>
                  {cat.percent}%
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

      {/* ─── SET DAILY SCREEN-TIME GOAL ─── */}
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <Ionicons name="flag-outline" size={18} color={Colors.primary} />
          <Text variant="label">ADJUST DAILY SCREEN-TIME GOAL</Text>
        </View>
        <Text variant="caption" color={colors.subtext} style={{ marginBottom: 12 }}>
          Set your daily consumption boundary. TrustFeed AI alerts you when your session approaches this threshold:
        </Text>

        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          {GOAL_OPTIONS.map((mins) => {
            const isSelected = dailyGoal === mins;
            return (
              <TouchableOpacity
                key={mins}
                onPress={() => handleSelectGoal(mins)}
                style={[
                  styles.optionPill,
                  {
                    backgroundColor: isSelected ? Colors.primary : colors.surface,
                    borderColor: isSelected ? Colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={isSelected ? "#FFFFFF" : colors.text}
                  style={{ fontWeight: isSelected ? "700" : "500" }}
                >
                  {mins} mins
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </Card>

      {/* ─── BREAK REMINDERS & INTERVAL SETTINGS ─── */}
      <Card>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Ionicons name="timer-outline" size={18} color={Colors.trustHigh} />
            <Text variant="label">MINDFUL BREAK REMINDERS</Text>
          </View>
          <Switch
            value={breakEnabled}
            onValueChange={handleToggleBreakReminder}
            trackColor={{ false: colors.border, true: Colors.trustHigh + "80" }}
            thumbColor={breakEnabled ? Colors.trustHigh : colors.muted}
          />
        </View>

        <Text variant="caption" color={colors.subtext} style={{ marginBottom: 12 }}>
          Receive gentle prompts to rest your eyes and breathe after continuous reading:
        </Text>

        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          {REMINDER_INTERVALS.map((intv) => {
            const isSelected = breakMinutes === intv && breakEnabled;
            return (
              <TouchableOpacity
                key={intv}
                disabled={!breakEnabled}
                onPress={() => handleSelectInterval(intv)}
                style={[
                  styles.optionPill,
                  {
                    opacity: breakEnabled ? 1 : 0.4,
                    backgroundColor: isSelected ? Colors.trustHigh : colors.surface,
                    borderColor: isSelected ? Colors.trustHigh : colors.border,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={isSelected ? "#FFFFFF" : colors.text}
                  style={{ fontWeight: isSelected ? "700" : "500" }}
                >
                  Every {intv}m
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Test Prompt Button */}
        <Button
          variant="secondary"
          size="sm"
          onPress={triggerBreatherModal}
          style={{ marginTop: 12 }}
          leftIcon={<Ionicons name="leaf-outline" size={16} color={colors.text} />}
        >
          Test Mindful Breather Prompt 🧘
        </Button>
      </Card>

      {/* ─── ACTIONABLE WELLBEING RECOMMENDATIONS ─── */}
      <View style={{ gap: 10 }}>
        <Text variant="h3">Personalized Recommendations</Text>

        <Card padding={14}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
            <Ionicons name="cafe-outline" size={20} color={Colors.primary} style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text variant="label">Take a 5-minute cognitive rest</Text>
              <Text variant="caption" color={colors.subtext} style={{ marginTop: 2, lineHeight: 18 }}>
                You have analyzed 3 dense technical publications today. Looking 20 feet away for 20 seconds eases
                ocular fatigue.
              </Text>
            </View>
          </View>
        </Card>

        <Card padding={14}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
            <Ionicons name="compass-outline" size={20} color="#38BDF8" style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text variant="label">Diversify topic consumption</Text>
              <Text variant="caption" color={colors.subtext} style={{ marginTop: 2, lineHeight: 18 }}>
                Your reading was 38% Technology. Exploring accredited Open Education or astronomy repos helps build a
                balanced worldview.
              </Text>
            </View>
          </View>
        </Card>

        <Card padding={14}>
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
            <Ionicons name="moon-outline" size={20} color="#A855F7" style={{ marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text variant="label">Nighttime Truth Filter</Text>
              <Text variant="caption" color={colors.subtext} style={{ marginTop: 2, lineHeight: 18 }}>
                Enable High-Trust Mode in Settings before bed to automatically hide contentious political debates.
              </Text>
            </View>
          </View>
        </Card>
      </View>

      {/* ─── MINDFUL BREATHER MODAL ─── */}
      <Modal
        visible={breakModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setBreakModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.breatherCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.breatherIconCircle}>
              <Ionicons name="leaf" size={40} color={Colors.trustHigh} />
            </View>

            <Text variant="h2" style={{ textAlign: "center", marginTop: 14 }}>
              Mindful Pause
            </Text>
            <Text variant="body" color={colors.subtext} style={{ textAlign: "center", marginTop: 6, lineHeight: 22 }}>
              Take a slow, deep breath in... hold for 4 seconds... and gently release.
            </Text>

            <Text variant="subtext" color={Colors.primary} style={{ marginTop: 12, textAlign: "center" }}>
              Continuous reading session paused. Ready to return whenever you are.
            </Text>

            <Button
              size="lg"
              variant="primary"
              style={{ width: "100%", marginTop: 20 }}
              onPress={() => setBreakModalVisible(false)}
            >
              Resume Reading
            </Button>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  progressTrack: {
    height: 8,
    borderRadius: 4,
    marginTop: 12,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
  avgBadge: {
    backgroundColor: Colors.primary + "18",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 140,
    paddingTop: 10,
    paddingBottom: 4,
  },
  chartCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barWrap: {
    width: 22,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  chartBar: {
    width: 14,
    borderRadius: 7,
  },
  chartLegend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#ffffff10",
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  segmentedProgress: {
    flexDirection: "row",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    width: "100%",
  },
  optionPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  breatherCard: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },
  breatherIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.trustHigh + "20",
    alignItems: "center",
    justifyContent: "center",
  },
});
