// src/components/Header.tsx
import React, { useState } from "react";
import { ThemeConfig, THEMES } from "../themes";
import { ThemeMode, ActiveTab } from "../types";
import {
  ShieldCheck,
  Smartphone,
  Palette,
  Sparkles,
  Flame,
  Globe,
  Radio,
  FileCheck,
  Scan,
  HeartPulse,
  Settings,
  ChevronDown,
} from "lucide-react";

interface Props {
  theme: ThemeConfig;
  onSelectTheme: (mode: ThemeMode) => void;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenPhoneConnect: () => void;
}

export const Header: React.FC<Props> = ({
  theme,
  onSelectTheme,
  activeTab,
  onSelectTab,
  onOpenPhoneConnect,
}) => {
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: "feed", label: "Feed", icon: <Globe size={15} /> },
    { id: "orbit3d", label: "3D Truth Sphere", icon: <Sparkles size={15} /> },
    { id: "verify", label: "Fact-Checker", icon: <FileCheck size={15} /> },
    { id: "image", label: "Image Forensics", icon: <Scan size={15} /> },
    { id: "submit", label: "Submit Link", icon: <Radio size={15} /> },
    { id: "wellbeing", label: "Wellbeing", icon: <HeartPulse size={15} /> },
    { id: "profile", label: "Profile", icon: <Settings size={15} /> },
  ];

  return (
    <header
      className="sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-all duration-300"
      style={{
        backgroundColor: theme.colors.card + "E6",
        borderColor: theme.colors.border,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div
          onClick={() => onSelectTab("feed")}
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-105 shadow-md"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primary + "60",
              boxShadow: `0 4px 14px ${theme.colors.primaryGlow}`,
            }}
          >
            <ShieldCheck size={22} style={{ color: theme.colors.primary }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base md:text-lg tracking-tight" style={{ color: theme.colors.text }}>
                TrustFeed
              </span>
              <span
                className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold tracking-wider uppercase border"
                style={{
                  backgroundColor: theme.colors.primary + "20",
                  borderColor: theme.colors.primary + "40",
                  color: theme.colors.primary,
                }}
              >
                AI 3D
              </span>
            </div>
            <p className="text-[10px] tracking-wider hidden sm:block" style={{ color: theme.colors.textMuted }}>
              Decentralized Truth & Forensic AI
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive ? "shadow-sm" : "hover:opacity-80"
                }`}
                style={{
                  backgroundColor: isActive ? theme.colors.primary : "transparent",
                  color: isActive
                    ? theme.id === "light"
                      ? "#FFFFFF"
                      : "#0B0E17"
                    : theme.colors.textMuted,
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Phone Connect Button */}
          <button
            onClick={onOpenPhoneConnect}
            className="flex items-center gap-1.5 px-3 md:px-3.5 py-1.5 md:py-2 rounded-xl text-xs font-bold border transition-all duration-200 active:scale-95 cursor-pointer shadow-sm"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primary + "60",
              color: theme.colors.primary,
            }}
            title="Scan QR to open on your phone browser"
          >
            <Smartphone size={15} />
            <span className="hidden sm:inline">Connect Phone</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
          </button>

          {/* Theme Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 md:py-2 rounded-xl border text-xs font-medium transition cursor-pointer"
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              }}
              title="Change Theme"
            >
              <Palette size={15} style={{ color: theme.colors.primary }} />
              <span className="hidden md:inline">{theme.name}</span>
              <ChevronDown size={13} style={{ color: theme.colors.textMuted }} />
            </button>

            {themeDropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-56 rounded-2xl border p-2 shadow-2xl backdrop-blur-2xl z-50 animate-fade-in"
                style={{
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  boxShadow: `0 12px 30px -5px ${theme.colors.primaryGlow}`,
                }}
              >
                <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border-b mb-1"
                  style={{ color: theme.colors.textMuted, borderColor: theme.colors.border }}
                >
                  Select Color Theme
                </div>
                {(Object.keys(THEMES) as ThemeMode[]).map((mode) => {
                  const t = THEMES[mode];
                  const isCurrent = theme.id === mode;
                  return (
                    <button
                      key={mode}
                      onClick={() => {
                        onSelectTheme(mode);
                        setThemeDropdownOpen(false);
                      }}
                      className="w-full flex items-center justify-between p-2 rounded-xl text-xs font-medium transition-colors cursor-pointer text-left"
                      style={{
                        backgroundColor: isCurrent ? theme.colors.primary + "20" : "transparent",
                        color: isCurrent ? theme.colors.primary : theme.colors.text,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span>{t.icon}</span>
                        <span>{t.name}</span>
                      </div>
                      <div
                        className="w-3.5 h-3.5 rounded-full border"
                        style={{
                          backgroundColor: t.colors.primary,
                          borderColor: t.colors.border,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
