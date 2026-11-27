// src/components/BottomNav.tsx
import React from "react";
import { ThemeConfig } from "../themes";
import { ActiveTab } from "../types";
import {
  Globe,
  Sparkles,
  FileCheck,
  Scan,
  HeartPulse,
} from "lucide-react";

interface Props {
  theme: ThemeConfig;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export const BottomNav: React.FC<Props> = ({ theme, activeTab, onSelectTab }) => {
  const tabs: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: "feed", label: "Feed", icon: <Globe size={18} /> },
    { id: "orbit3d", label: "3D Orbit", icon: <Sparkles size={18} /> },
    { id: "verify", label: "Verify", icon: <FileCheck size={18} /> },
    { id: "image", label: "Vision", icon: <Scan size={18} /> },
    { id: "wellbeing", label: "Wellbeing", icon: <HeartPulse size={18} /> },
  ];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t backdrop-blur-xl px-2 py-1.5 transition-all duration-300"
      style={{
        backgroundColor: theme.colors.card + "F2",
        borderColor: theme.colors.border,
      }}
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className="flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all cursor-pointer"
              style={{
                color: isActive ? theme.colors.primary : theme.colors.textMuted,
              }}
            >
              <div
                className={`p-1 rounded-lg transition-transform ${
                  isActive ? "scale-110 shadow-sm" : ""
                }`}
                style={{
                  backgroundColor: isActive ? theme.colors.primary + "20" : "transparent",
                }}
              >
                {tab.icon}
              </div>
              <span className="text-[10px] font-bold mt-0.5 tracking-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
