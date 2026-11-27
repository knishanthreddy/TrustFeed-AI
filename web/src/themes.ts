// src/themes.ts
import { ThemeMode } from "./types";

export interface ThemeConfig {
  id: ThemeMode;
  name: string;
  tagline: string;
  icon: string;
  colors: {
    bg: string;
    bgSubtle: string;
    surface: string;
    surfaceHover: string;
    card: string;
    border: string;
    borderGlow: string;
    primary: string;
    primaryGlow: string;
    secondary: string;
    accent: string;
    text: string;
    textMuted: string;
    trustHigh: string;
    trustMedium: string;
    trustLow: string;
    trustUnverified: string;
  };
}

export const THEMES: Record<ThemeMode, ThemeConfig> = {
  cyberpunk: {
    id: "cyberpunk",
    name: "Cyberpunk Neon",
    tagline: "High-contrast neon matrix with electric cyan & hot magenta",
    icon: "⚡",
    colors: {
      bg: "#0B0E17",
      bgSubtle: "#121826",
      surface: "#182032",
      surfaceHover: "#1F2B45",
      card: "#151C2C",
      border: "#233352",
      borderGlow: "rgba(0, 240, 255, 0.4)",
      primary: "#00F0FF",
      primaryGlow: "rgba(0, 240, 255, 0.25)",
      secondary: "#FF007F",
      accent: "#FFE600",
      text: "#F1F5F9",
      textMuted: "#8E9EB5",
      trustHigh: "#10B981",
      trustMedium: "#F59E0B",
      trustLow: "#EF4444",
      trustUnverified: "#94A3B8",
    },
  },
  aurora: {
    id: "aurora",
    name: "Midnight Aurora",
    tagline: "Atmospheric deep indigo with cosmic violet & teal shimmer",
    icon: "🌌",
    colors: {
      bg: "#0C091C",
      bgSubtle: "#14102B",
      surface: "#1D173D",
      surfaceHover: "#282054",
      card: "#181335",
      border: "#2D245E",
      borderGlow: "rgba(168, 85, 247, 0.4)",
      primary: "#A855F7",
      primaryGlow: "rgba(168, 85, 247, 0.25)",
      secondary: "#06B6D4",
      accent: "#EC4899",
      text: "#F8FAFC",
      textMuted: "#9CA3AF",
      trustHigh: "#34D399",
      trustMedium: "#FBBF24",
      trustLow: "#F87171",
      trustUnverified: "#A1A1AA",
    },
  },
  biotech: {
    id: "biotech",
    name: "Bio-Tech Matrix",
    tagline: "Deep carbon obsidian with bioluminescent emerald & mint",
    icon: "🧬",
    colors: {
      bg: "#09120F",
      bgSubtle: "#101D19",
      surface: "#162823",
      surfaceHover: "#1E352F",
      card: "#12211C",
      border: "#203E35",
      borderGlow: "rgba(16, 185, 129, 0.4)",
      primary: "#10B981",
      primaryGlow: "rgba(16, 185, 129, 0.25)",
      secondary: "#06B6D4",
      accent: "#A7F3D0",
      text: "#ECFDF5",
      textMuted: "#6EE7B7",
      trustHigh: "#10B981",
      trustMedium: "#F59E0B",
      trustLow: "#EF4444",
      trustUnverified: "#94A3B8",
    },
  },
  solar: {
    id: "solar",
    name: "Solar Flare",
    tagline: "Industrial carbon black with radiant solar gold & ember",
    icon: "☀️",
    colors: {
      bg: "#120F0D",
      bgSubtle: "#1C1714",
      surface: "#29211D",
      surfaceHover: "#382D27",
      card: "#201A16",
      border: "#40332C",
      borderGlow: "rgba(245, 158, 11, 0.4)",
      primary: "#F59E0B",
      primaryGlow: "rgba(245, 158, 11, 0.25)",
      secondary: "#F97316",
      accent: "#FDE68A",
      text: "#FFFBEB",
      textMuted: "#D97706",
      trustHigh: "#10B981",
      trustMedium: "#F59E0B",
      trustLow: "#EF4444",
      trustUnverified: "#94A3B8",
    },
  },
  light: {
    id: "light",
    name: "Minimalist Light",
    tagline: "Pristine white canvas with slate typography & indigo precision",
    icon: "⚪",
    colors: {
      bg: "#F8FAFC",
      bgSubtle: "#F1F5F9",
      surface: "#FFFFFF",
      surfaceHover: "#E2E8F0",
      card: "#FFFFFF",
      border: "#CBD5E1",
      borderGlow: "rgba(79, 70, 229, 0.25)",
      primary: "#4F46E5",
      primaryGlow: "rgba(79, 70, 229, 0.15)",
      secondary: "#0284C7",
      accent: "#6366F1",
      text: "#0F172A",
      textMuted: "#64748B",
      trustHigh: "#059669",
      trustMedium: "#D97706",
      trustLow: "#DC2626",
      trustUnverified: "#64748B",
    },
  },
};
