// src/components/SettingsView.tsx
import React, { useState } from "react";
import { ThemeConfig, THEMES } from "../themes";
import { ThemeMode, InterestCategory } from "../types";
import {
  User,
  Shield,
  Palette,
  Sliders,
  Bell,
  Trash2,
  Plus,
  CheckCircle,
  Smartphone,
  Check,
} from "lucide-react";

interface Props {
  theme: ThemeConfig;
  currentThemeMode: ThemeMode;
  onSelectTheme: (mode: ThemeMode) => void;
  onOpenPhoneConnect: () => void;
}

export const SettingsView: React.FC<Props> = ({
  theme,
  currentThemeMode,
  onSelectTheme,
  onOpenPhoneConnect,
}) => {
  const [minTrustScore, setMinTrustScore] = useState(40);
  const [filterFlags, setFilterFlags] = useState(true);
  const [blockedTopics, setBlockedTopics] = useState<string[]>([
    "Clickbait Headlines",
    "Celebrity Tabloid Gossip",
    "Unverified Stock Tips",
  ]);
  const [newTopicInput, setNewTopicInput] = useState("");

  const [interests, setInterests] = useState<InterestCategory[]>([
    "technology",
    "science",
    "health",
    "education",
  ]);

  const allCategories: InterestCategory[] = [
    "technology",
    "science",
    "health",
    "education",
    "business",
    "gaming",
    "sports",
    "entertainment",
    "politics",
  ];

  const handleToggleInterest = (cat: InterestCategory) => {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleAddBlockedTopic = () => {
    if (newTopicInput.trim() && !blockedTopics.includes(newTopicInput.trim())) {
      setBlockedTopics([...blockedTopics, newTopicInput.trim()]);
      setNewTopicInput("");
    }
  };

  const handleRemoveBlockedTopic = (topic: string) => {
    setBlockedTopics(blockedTopics.filter((t) => t !== topic));
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Profile Header Card */}
      <div
        className="p-6 md:p-8 rounded-2xl border space-y-5"
        style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-xl border shadow-lg"
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.primary + "60",
                color: theme.colors.primary,
              }}
            >
              AS
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold" style={{ color: theme.colors.text }}>
                  Aarav Sharma
                </h3>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/15 border border-sky-500/30 text-sky-400">
                  <Shield size={11} /> Verified Auditor
                </span>
              </div>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                @aarav_truthseeker · Member since 2024
              </p>
            </div>
          </div>

          {/* Trust Reputation Score */}
          <div
            className="p-3.5 rounded-xl border flex items-center gap-3"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            <div>
              <div className="text-2xl font-black font-mono text-emerald-400">88%</div>
              <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.colors.textMuted }}>
                Trust Reputation
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-3 pt-3 border-t" style={{ borderColor: theme.colors.border }}>
          <div className="p-3 rounded-xl border text-center"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            <div className="text-base font-bold font-mono" style={{ color: theme.colors.primary }}>
              14
            </div>
            <span className="text-[10px] uppercase" style={{ color: theme.colors.textMuted }}>
              Audits Conducted
            </span>
          </div>

          <div className="p-3 rounded-xl border text-center"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            <div className="text-base font-bold font-mono" style={{ color: theme.colors.primary }}>
              {interests.length}
            </div>
            <span className="text-[10px] uppercase" style={{ color: theme.colors.textMuted }}>
              Subscribed Interests
            </span>
          </div>

          <div className="p-3 rounded-xl border text-center"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            <div className="text-base font-bold font-mono text-emerald-400">96.2%</div>
            <span className="text-[10px] uppercase" style={{ color: theme.colors.textMuted }}>
              Accuracy Rating
            </span>
          </div>
        </div>
      </div>

      {/* Visual Theme Selection Cards */}
      <div
        className="p-6 md:p-8 rounded-2xl border space-y-4"
        style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
      >
        <div className="flex items-center gap-2">
          <Palette size={18} style={{ color: theme.colors.primary }} />
          <h3 className="text-base font-bold" style={{ color: theme.colors.text }}>
            Visual Atmosphere & Color Themes (5 Presets)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {(Object.keys(THEMES) as ThemeMode[]).map((mode) => {
            const t = THEMES[mode];
            const isSelected = currentThemeMode === mode;

            return (
              <div
                key={mode}
                onClick={() => onSelectTheme(mode)}
                className="p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group"
                style={{
                  backgroundColor: t.colors.card,
                  borderColor: isSelected ? t.colors.primary : t.colors.border,
                  boxShadow: isSelected ? `0 6px 20px ${t.colors.primaryGlow}` : "none",
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{t.icon}</span>
                    <span className="text-xs font-bold" style={{ color: t.colors.text }}>
                      {t.name}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="p-1 rounded-full text-black" style={{ backgroundColor: t.colors.primary }}>
                      <Check size={11} />
                    </span>
                  )}
                </div>

                <p className="text-[11px] leading-tight mb-3" style={{ color: t.colors.textMuted }}>
                  {t.tagline}
                </p>

                {/* Color swatches preview */}
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full" style={{ backgroundColor: t.colors.primary }} />
                  <span className="w-4 h-4 rounded-full" style={{ backgroundColor: t.colors.secondary }} />
                  <span className="w-4 h-4 rounded-full" style={{ backgroundColor: t.colors.accent }} />
                  <span className="w-4 h-4 rounded-full" style={{ backgroundColor: t.colors.surface }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subscribed Interests Picker */}
      <div
        className="p-6 md:p-8 rounded-2xl border space-y-4"
        style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
      >
        <h3 className="text-base font-bold" style={{ color: theme.colors.text }}>
          Personalized Feed Interests ({interests.length}/9 Active)
        </h3>

        <div className="flex flex-wrap gap-2">
          {allCategories.map((cat) => {
            const isSubscribed = interests.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => handleToggleInterest(cat)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer"
                style={{
                  backgroundColor: isSubscribed ? theme.colors.primary + "20" : theme.colors.surface,
                  borderColor: isSubscribed ? theme.colors.primary : theme.colors.border,
                  color: isSubscribed ? theme.colors.primary : theme.colors.textMuted,
                }}
              >
                {isSubscribed && <CheckCircle size={13} />}
                <span className="capitalize">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Blocked Topics & Noise Cancellation */}
      <div
        className="p-6 md:p-8 rounded-2xl border space-y-4"
        style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
      >
        <h3 className="text-base font-bold" style={{ color: theme.colors.text }}>
          Noise Filter & Blocked Topics
        </h3>

        <div className="flex gap-2">
          <input
            type="text"
            value={newTopicInput}
            onChange={(e) => setNewTopicInput(e.target.value)}
            placeholder="Add topic keyword to suppress..."
            className="flex-1 px-4 py-2 rounded-xl border text-xs focus:outline-none"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }}
          />
          <button
            onClick={handleAddBlockedTopic}
            className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: theme.colors.primary,
              color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
            }}
          >
            <Plus size={14} />
            <span>Block</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {blockedTopics.map((topic) => (
            <span
              key={topic}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs"
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                color: theme.colors.textMuted,
              }}
            >
              <span>{topic}</span>
              <button
                onClick={() => handleRemoveBlockedTopic(topic)}
                className="hover:text-red-400 cursor-pointer"
              >
                <Trash2 size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Mobile Connect CTA */}
      <div
        className="p-6 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4"
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.primary + "40",
        }}
      >
        <div className="flex items-center gap-3">
          <Smartphone size={24} style={{ color: theme.colors.primary }} />
          <div>
            <h4 className="text-sm font-bold" style={{ color: theme.colors.text }}>
              Open on Your Smartphone Browser
            </h4>
            <p className="text-xs" style={{ color: theme.colors.textMuted }}>
              Zero-install instant mobile web access with 3D touch interaction
            </p>
          </div>
        </div>

        <button
          onClick={onOpenPhoneConnect}
          className="px-5 py-2.5 rounded-xl text-xs font-bold transition shadow-md cursor-pointer flex-shrink-0"
          style={{
            backgroundColor: theme.colors.primary,
            color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
          }}
        >
          View Mobile QR Code 📱
        </button>
      </div>
    </div>
  );
};
