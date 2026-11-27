// context/PreferencesContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserPreferences, InterestCategory, FeedSortMode } from "@/types";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

const STORAGE_KEY = "@trustfeed_user_preferences_v3";

const DEFAULT_PREFERENCES: UserPreferences = {
  onboardingCompleted: false,
  interests: ["technology", "science", "health", "education"],
  unwantedTopics: ["Clickbait Headlines", "Sensationalist Rumors"],
  languages: ["en"],
  contentPreferences: {
    minTrustScore: 30,
    showFactCheckBadges: true,
    filterExtremeFlags: true,
    aiExplanationsExpanded: false,
    feedAlgorithmMode: "for_you",
    mindfulBreaksEnabled: true,
    mindfulBreakMinutes: 25,
  },
  hiddenPostIds: [],
  blockedTopics: [],
  todayScreenTimeMinutes: 34,
  dailyScreenTimeGoalMinutes: 45,
  breakReminderMinutes: 25,
  breakRemindersEnabled: true,
  verifiedPostsViewedCount: 48,
  suspiciousPostsViewedCount: 6,
  factChecksCompletedCount: 14,
};

interface PreferencesContextValue {
  preferences: UserPreferences;
  isLoading: boolean;
  toggleInterest: (interest: InterestCategory) => void;
  setInterests: (interests: InterestCategory[]) => void;
  toggleUnwantedTopic: (topic: string) => void;
  setUnwantedTopics: (topics: string[]) => void;
  toggleLanguage: (lang: string) => void;
  setLanguages: (languages: string[]) => void;
  updateContentPreferences: (partial: Partial<UserPreferences["contentPreferences"]>) => void;
  setFeedAlgorithmMode: (mode: FeedSortMode) => void;
  hidePost: (postId: string) => void;
  unhidePost: (postId: string) => void;
  unhideAllPosts: () => void;
  blockTopic: (topic: string) => void;
  unblockTopic: (topic: string) => void;
  setDailyScreenTimeGoal: (minutes: number) => void;
  setBreakReminder: (minutes: number, enabled: boolean) => void;
  resetPreferences: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  saveToSupabase: () => Promise<{ success: boolean; message: string }>;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);
  const { session } = useAuth();

  useEffect(() => {
    async function loadStored() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setPreferences((prev) => ({
            ...prev,
            ...parsed,
            contentPreferences: {
              ...prev.contentPreferences,
              ...(parsed.contentPreferences || {}),
            },
          }));
        }
      } catch (e) {
        console.warn("Failed to load user preferences from AsyncStorage", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadStored();
  }, []);

  const persist = async (next: UserPreferences) => {
    setPreferences(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      console.warn("Failed to save preferences to AsyncStorage", e);
    }
  };

  const toggleInterest = (interest: InterestCategory) => {
    const exists = preferences.interests.includes(interest);
    const nextInterests = exists
      ? preferences.interests.filter((i) => i !== interest)
      : [...preferences.interests, interest];
    persist({ ...preferences, interests: nextInterests });
  };

  const setInterests = (interests: InterestCategory[]) => {
    persist({ ...preferences, interests });
  };

  const toggleUnwantedTopic = (topic: string) => {
    const exists = preferences.unwantedTopics.includes(topic);
    const next = exists
      ? preferences.unwantedTopics.filter((t) => t !== topic)
      : [...preferences.unwantedTopics, topic];
    persist({ ...preferences, unwantedTopics: next });
  };

  const setUnwantedTopics = (unwantedTopics: string[]) => {
    persist({ ...preferences, unwantedTopics });
  };

  const toggleLanguage = (lang: string) => {
    const exists = preferences.languages.includes(lang);
    const next = exists
      ? preferences.languages.filter((l) => l !== lang)
      : [...preferences.languages, lang];
    persist({ ...preferences, languages: next });
  };

  const setLanguages = (languages: string[]) => {
    persist({ ...preferences, languages });
  };

  const updateContentPreferences = (
    partial: Partial<UserPreferences["contentPreferences"]>
  ) => {
    const next = {
      ...preferences,
      contentPreferences: {
        ...preferences.contentPreferences,
        ...partial,
      },
    };
    persist(next);
  };

  const setFeedAlgorithmMode = (feedAlgorithmMode: FeedSortMode) => {
    updateContentPreferences({ feedAlgorithmMode });
  };

  const hidePost = (postId: string) => {
    if (!preferences.hiddenPostIds.includes(postId)) {
      persist({
        ...preferences,
        hiddenPostIds: [...preferences.hiddenPostIds, postId],
      });
    }
  };

  const unhidePost = (postId: string) => {
    persist({
      ...preferences,
      hiddenPostIds: preferences.hiddenPostIds.filter((id) => id !== postId),
    });
  };

  const unhideAllPosts = () => {
    persist({ ...preferences, hiddenPostIds: [] });
  };

  const blockTopic = (topic: string) => {
    if (!preferences.blockedTopics.includes(topic)) {
      persist({
        ...preferences,
        blockedTopics: [...preferences.blockedTopics, topic],
      });
    }
  };

  const unblockTopic = (topic: string) => {
    persist({
      ...preferences,
      blockedTopics: preferences.blockedTopics.filter((t) => t !== topic),
    });
  };

  const setDailyScreenTimeGoal = (dailyScreenTimeGoalMinutes: number) => {
    persist({ ...preferences, dailyScreenTimeGoalMinutes });
  };

  const setBreakReminder = (breakReminderMinutes: number, breakRemindersEnabled: boolean) => {
    persist({
      ...preferences,
      breakReminderMinutes,
      breakRemindersEnabled,
      contentPreferences: {
        ...preferences.contentPreferences,
        mindfulBreaksEnabled: breakRemindersEnabled,
        mindfulBreakMinutes: breakReminderMinutes,
      },
    });
  };

  const resetPreferences = async () => {
    const resetState: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      onboardingCompleted: preferences.onboardingCompleted,
      hiddenPostIds: [],
      blockedTopics: [],
    };
    await persist(resetState);
  };

  const completeOnboarding = async () => {
    await persist({ ...preferences, onboardingCompleted: true });
  };

  const resetOnboarding = async () => {
    await persist({ ...preferences, onboardingCompleted: false });
  };

  const saveToSupabase = async () => {
    try {
      if (!session?.user?.id) {
        return {
          success: false,
          message: "Saved locally! Sign in to sync preferences to Supabase cloud.",
        };
      }
      const { error } = await supabase
        .from("profiles")
        .update({
          preferences: preferences,
          updated_at: new Date().toISOString(),
        })
        .eq("id", session.user.id);

      if (error) throw error;
      return { success: true, message: "Preferences synchronized with Supabase cloud!" };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || "Failed to sync to Supabase. Kept safe locally.",
      };
    }
  };

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        isLoading,
        toggleInterest,
        setInterests,
        toggleUnwantedTopic,
        setUnwantedTopics,
        toggleLanguage,
        setLanguages,
        updateContentPreferences,
        setFeedAlgorithmMode,
        hidePost,
        unhidePost,
        unhideAllPosts,
        blockTopic,
        unblockTopic,
        setDailyScreenTimeGoal,
        setBreakReminder,
        resetPreferences,
        completeOnboarding,
        resetOnboarding,
        saveToSupabase,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within <PreferencesProvider>");
  }
  return ctx;
}
