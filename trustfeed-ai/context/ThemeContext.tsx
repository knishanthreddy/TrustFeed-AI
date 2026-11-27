// context/ThemeContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useColorScheme } from "react-native";
import { Colors } from "@/constants/theme";

type ThemeMode = "light" | "dark" | "system";

type ThemeColors = typeof Colors.dark | typeof Colors.light;

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: "light" | "dark";
  colors: ThemeColors;
  setMode: (m: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme() ?? "dark";
  const [mode, setMode] = useState<ThemeMode>("system");

  const resolvedTheme: "light" | "dark" =
    mode === "system" ? system : mode;
  const isDark = resolvedTheme === "dark";
  const colors = isDark ? Colors.dark : Colors.light;

  return (
    <ThemeContext.Provider value={{ mode, resolvedTheme, colors, setMode, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
