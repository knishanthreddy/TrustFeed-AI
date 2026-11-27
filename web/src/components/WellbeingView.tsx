// src/components/WellbeingView.tsx
import React, { useState, useEffect } from "react";
import { ThemeConfig } from "../themes";
import {
  HeartPulse,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Smile,
  Bell,
  Sliders,
  CheckCircle,
  X,
  Play,
  RotateCcw,
} from "lucide-react";

interface Props {
  theme: ThemeConfig;
}

export const WellbeingView: React.FC<Props> = ({ theme }) => {
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(45);
  const [minutesUsed, setMinutesUsed] = useState(28);
  const [breakRemindersEnabled, setBreakRemindersEnabled] = useState(true);
  const [breatherModalOpen, setBreatherModalOpen] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Pause">("Inhale");
  const [breathSeconds, setBreathSeconds] = useState(4);

  const weeklyData = [
    { day: "Mon", minutes: 32, verified: 42, suspicious: 4 },
    { day: "Tue", minutes: 40, verified: 51, suspicious: 7 },
    { day: "Wed", minutes: 25, verified: 35, suspicious: 3 },
    { day: "Thu", minutes: 44, verified: 60, suspicious: 8 },
    { day: "Fri", minutes: 38, verified: 48, suspicious: 5 },
    { day: "Sat", minutes: 22, verified: 30, suspicious: 2 },
    { day: "Sun (Today)", minutes: 28, verified: 48, suspicious: 6 },
  ];

  // Box Breathing cycle (4-4-4-4)
  useEffect(() => {
    if (!breatherModalOpen) return;
    const interval = setInterval(() => {
      setBreathSeconds((prev) => {
        if (prev <= 1) {
          setBreathPhase((currentPhase) => {
            if (currentPhase === "Inhale") return "Hold";
            if (currentPhase === "Hold") return "Exhale";
            if (currentPhase === "Exhale") return "Pause";
            return "Inhale";
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [breatherModalOpen]);

  const percentage = Math.min(100, Math.round((minutesUsed / dailyGoalMinutes) * 100));

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div
        className="p-5 md:p-6 rounded-2xl border backdrop-blur-md"
        style={{
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          boxShadow: `0 8px 30px -10px ${theme.colors.primaryGlow}`,
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border"
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.primary + "40",
              }}
            >
              <HeartPulse size={20} style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold" style={{ color: theme.colors.text }}>
                Digital Wellbeing & Information Diet
              </h2>
              <p className="text-xs md:text-sm" style={{ color: theme.colors.textMuted }}>
                Track mindful consumption, factual exposure ratio & screen-time boundaries
              </p>
            </div>
          </div>

          <button
            onClick={() => setBreatherModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-transform active:scale-95 shadow-md cursor-pointer flex-shrink-0"
            style={{
              backgroundColor: theme.colors.primary,
              color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
            }}
          >
            <Smile size={15} />
            <span>2-Min Breather</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Usage Meter & Consumption Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Daily Usage Progress Meter */}
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              Daily Reading Screen-Time:
            </span>
            <span className="text-xs font-mono font-bold" style={{ color: theme.colors.primary }}>
              {minutesUsed}m / {dailyGoalMinutes}m
            </span>
          </div>

          {/* Meter Bar */}
          <div className="w-full h-3 rounded-full overflow-hidden bg-slate-800">
            <div
              className="h-full transition-all duration-500 rounded-full"
              style={{
                width: `${percentage}%`,
                backgroundColor: percentage > 90 ? "#EF4444" : theme.colors.primary,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-xs" style={{ color: theme.colors.textMuted }}>
            <span>{percentage}% of daily goal consumed</span>
            <span>{Math.max(0, dailyGoalMinutes - minutesUsed)}m remaining</span>
          </div>

          {/* Goal Selector Chips */}
          <div className="pt-2 border-t" style={{ borderColor: theme.colors.border }}>
            <span className="text-[11px] font-semibold" style={{ color: theme.colors.textMuted }}>
              Change daily goal limit:
            </span>
            <div className="flex gap-2 mt-1.5">
              {[15, 30, 45, 60, 90].map((mins) => (
                <button
                  key={mins}
                  onClick={() => setDailyGoalMinutes(mins)}
                  className="px-2.5 py-1 rounded-lg border text-xs font-semibold transition cursor-pointer"
                  style={{
                    backgroundColor: dailyGoalMinutes === mins ? theme.colors.primary : theme.colors.surface,
                    borderColor: dailyGoalMinutes === mins ? theme.colors.primary : theme.colors.border,
                    color: dailyGoalMinutes === mins ? (theme.id === "light" ? "#FFFFFF" : "#0B0E17") : theme.colors.textMuted,
                  }}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Factual Exposure Ratio */}
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
        >
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            Information Integrity Diet (Today):
          </span>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border bg-emerald-500/10 border-emerald-500/30">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs mb-1">
                <ShieldCheck size={15} />
                <span>Verified Clean</span>
              </div>
              <div className="text-2xl font-black font-mono text-emerald-400">48</div>
              <span className="text-[10px] text-emerald-300/80">Credible stories read</span>
            </div>

            <div className="p-3.5 rounded-xl border bg-red-500/10 border-red-500/30">
              <div className="flex items-center gap-1.5 text-red-400 font-bold text-xs mb-1">
                <AlertTriangle size={15} />
                <span>Flagged Misinfo</span>
              </div>
              <div className="text-2xl font-black font-mono text-red-400">6</div>
              <span className="text-[10px] text-red-300/80">Deceptions deflected</span>
            </div>
          </div>

          <div className="p-3 rounded-lg border text-xs leading-relaxed"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.textMuted }}
          >
            🛡️ <strong>88.8% Truth Ratio:</strong> Your information feed maintains high factual density with minimal sensationalist exposure today.
          </div>
        </div>
      </div>

      {/* 7-Day Weekly Usage Bar Chart */}
      <div
        className="p-6 md:p-8 rounded-2xl border space-y-4"
        style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            7-Day Screen Time History (Minutes):
          </span>
          <span className="text-xs font-mono" style={{ color: theme.colors.primary }}>
            Daily Avg: 31.8m
          </span>
        </div>

        {/* CSS Bar Chart */}
        <div className="h-44 flex items-end justify-between gap-2 pt-6 px-2">
          {weeklyData.map((d, idx) => {
            const barHeight = Math.min(100, Math.round((d.minutes / 60) * 100));
            const isToday = idx === weeklyData.length - 1;

            return (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[10px] font-mono opacity-0 group-hover:opacity-100 transition" style={{ color: theme.colors.primary }}>
                  {d.minutes}m
                </span>
                <div
                  className="w-full max-w-[36px] rounded-t-lg transition-all duration-300 group-hover:brightness-125"
                  style={{
                    height: `${barHeight}%`,
                    backgroundColor: isToday ? theme.colors.primary : theme.colors.surface,
                    border: `1px solid ${isToday ? theme.colors.primary : theme.colors.border}`,
                  }}
                />
                <span className="text-[11px] font-semibold" style={{ color: isToday ? theme.colors.primary : theme.colors.textMuted }}>
                  {d.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* MINDFUL BREATHER MODAL */}
      {breatherModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div
            className="relative w-full max-w-md rounded-2xl border p-8 flex flex-col items-center text-center shadow-2xl"
            style={{
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.primary + "60",
              boxShadow: `0 20px 50px -10px ${theme.colors.primaryGlow}`,
            }}
          >
            <button
              onClick={() => setBreatherModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-xl border text-xs opacity-70 hover:opacity-100 cursor-pointer"
              style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.textMuted }}
            >
              <X size={16} />
            </button>

            <h3 className="text-lg font-bold mb-1" style={{ color: theme.colors.text }}>
              Mindful 4-4-4-4 Box Breathing
            </h3>
            <p className="text-xs mb-8" style={{ color: theme.colors.textMuted }}>
              Reset cognitive overload from doomscrolling
            </p>

            {/* Breathing Animated Orb */}
            <div className="relative w-44 h-44 flex items-center justify-center mb-8">
              <div
                className="absolute inset-0 rounded-full transition-all duration-1000 border-2"
                style={{
                  backgroundColor: theme.colors.primary + "15",
                  borderColor: theme.colors.primary,
                  transform: breathPhase === "Inhale" || breathPhase === "Hold" ? "scale(1.15)" : "scale(0.85)",
                  boxShadow: `0 0 35px ${theme.colors.primaryGlow}`,
                }}
              />
              <div className="relative z-10 flex flex-col items-center">
                <span className="text-xl font-extrabold uppercase tracking-widest" style={{ color: theme.colors.text }}>
                  {breathPhase}
                </span>
                <span className="text-3xl font-black font-mono mt-1" style={{ color: theme.colors.primary }}>
                  {breathSeconds}s
                </span>
              </div>
            </div>

            <button
              onClick={() => setBreatherModalOpen(false)}
              className="px-6 py-2 rounded-xl text-xs font-bold border transition cursor-pointer"
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              }}
            >
              Done & Feel Refreshed
            </button>
          </div>
        </div>
      )}

      {/* Prototype Scope Notice */}
      <div className="p-4 rounded-xl border text-xs"
        style={{
          backgroundColor: theme.colors.bg,
          borderColor: theme.colors.border,
          color: theme.colors.textMuted,
        }}
      >
        ℹ️ <strong>Scope Disclosure:</strong> The Digital Wellbeing Dashboard tracks active usage within TrustFeed AI to promote mindful evaluation of verified news. It does not inspect external third-party applications.
      </div>
    </div>
  );
};
