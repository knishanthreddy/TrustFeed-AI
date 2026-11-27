// constants/theme.ts
// Design tokens that map to Tailwind classes — use these for
// programmatic StyleSheet values where className is not available.

export const Colors = {
  primary: "#6C63FF",
  primaryLight: "#867FFF",
  primaryDark: "#3029E0",
  accent: "#FF6584",
  accentLight: "#FFB3C1",

  trustHigh: "#22C55E",
  trustMedium: "#EAB308",
  trustLow: "#EF4444",

  dark: {
    bg:      "#0F0F1A",
    surface: "#1A1A2E",
    card:    "#16213E",
    border:  "#2D2D4A",
    muted:   "#6B6B8A",
    text:    "#E8E8F0",
    subtext: "#9B9BC0",
  },

  light: {
    bg:      "#F5F5FF",
    surface: "#FFFFFF",
    card:    "#FAFAFF",
    border:  "#E8E8F5",
    muted:   "#C0C0D8",
    text:    "#1A1A2E",
    subtext: "#6B6B8A",
  },
} as const;

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
} as const;

export const Radius = {
  sm:  8,
  md:  12,
  lg:  16,
  xl:  24,
  full: 9999,
} as const;

export const FontSize = {
  xs:  11,
  sm:  13,
  base:15,
  md:  17,
  lg:  20,
  xl:  24,
  xxl: 30,
  xxxl:36,
} as const;
