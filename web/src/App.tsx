// src/App.tsx
import React, { useState, useEffect } from "react";
import { THEMES } from "./themes";
import { ThemeMode, ActiveTab, TruthNode3D } from "./types";
import { SAMPLE_POSTS } from "./mockData";
import { Header } from "./components/Header";
import { ThreeDTruthSphere } from "./components/ThreeDTruthSphere";
import { FeedView } from "./components/FeedView";
import { VerifyView } from "./components/VerifyView";
import { ImageVerifierView } from "./components/ImageVerifierView";
import { ContentSubmissionView } from "./components/ContentSubmissionView";
import { WellbeingView } from "./components/WellbeingView";
import { SettingsView } from "./components/SettingsView";
import { BottomNav } from "./components/BottomNav";
import { PhoneConnectModal } from "./components/PhoneConnectModal";
import {
  Sparkles,
  Smartphone,
  ShieldCheck,
  Globe,
  Radio,
  FileCheck,
  Scan,
  HeartPulse,
  ExternalLink,
  Info,
} from "lucide-react";

export function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    return (localStorage.getItem("trustfeed_theme") as ThemeMode) || "cyberpunk";
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>("feed");
  const [claimToVerify, setClaimToVerify] = useState<string>("");
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);

  const theme = THEMES[themeMode];

  useEffect(() => {
    localStorage.setItem("trustfeed_theme", themeMode);
    document.body.style.backgroundColor = theme.colors.bg;
    document.body.style.color = theme.colors.text;
  }, [themeMode, theme]);

  const handleVerifyFromAnywhere = (claim: string) => {
    setClaimToVerify(claim);
    setActiveTab("verify");
  };

  const handleSelect3DNode = (node: TruthNode3D) => {
    setClaimToVerify(node.claim);
    setActiveTab("verify");
  };

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-300"
      style={{ backgroundColor: theme.colors.bg }}
    >
      {/* Sticky Header */}
      <Header
        theme={theme}
        onSelectTheme={setThemeMode}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenPhoneConnect={() => setPhoneModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 pb-24 lg:pb-12 space-y-8">
        {/* Quick Announcement / Mobile Connect Banner */}
        <div
          className="p-3.5 md:p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.primary + "40",
            boxShadow: `0 4px 20px -5px ${theme.colors.primaryGlow}`,
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold" style={{ color: theme.colors.primary }}>
              Active 3D Truth Mesh:
            </span>
            <span style={{ color: theme.colors.text }}>
              8 Authoritative Node Clusters Online · Mobile Web Sync Active
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("orbit3d")}
              className="px-3 py-1 rounded-lg border text-xs font-semibold transition cursor-pointer"
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              }}
            >
              <span>Explore 3D Truth Sphere</span>
            </button>
            <button
              onClick={() => setPhoneModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
              style={{
                backgroundColor: theme.colors.primary,
                color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
              }}
            >
              <Smartphone size={13} />
              <span>Connect Phone</span>
            </button>
          </div>
        </div>

        {/* TAB 1: 3D TRUTH SPHERE HERO VIEW */}
        {activeTab === "orbit3d" && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h1 className="text-xl md:text-2xl font-black" style={{ color: theme.colors.text }}>
                3D Holographic Truth Sphere
              </h1>
              <p className="text-xs md:text-sm" style={{ color: theme.colors.textMuted }}>
                Orbit, inspect and filter real-time information nodes classified by forensic evidence
              </p>
            </div>

            {/* 3D WebGL Canvas */}
            <ThreeDTruthSphere theme={theme} onSelectNode={handleSelect3DNode} />

            {/* 3D Cluster Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div
                className="p-4 rounded-xl border text-center space-y-1"
                style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
              >
                <div className="text-xl font-bold font-mono text-emerald-400">3 Nodes</div>
                <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.colors.textMuted }}>
                  🟢 Supported Claims
                </div>
              </div>

              <div
                className="p-4 rounded-xl border text-center space-y-1"
                style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
              >
                <div className="text-xl font-bold font-mono text-red-400">2 Nodes</div>
                <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.colors.textMuted }}>
                  🔴 Contradicted Hoaxes
                </div>
              </div>

              <div
                className="p-4 rounded-xl border text-center space-y-1"
                style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
              >
                <div className="text-xl font-bold font-mono text-amber-400">2 Nodes</div>
                <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.colors.textMuted }}>
                  🟡 Misleading Context
                </div>
              </div>

              <div
                className="p-4 rounded-xl border text-center space-y-1"
                style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
              >
                <div className="text-xl font-bold font-mono text-sky-400">1 Node</div>
                <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.colors.textMuted }}>
                  🔵 Unverified Leak
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FEED VIEW */}
        {activeTab === "feed" && (
          <div className="space-y-8 animate-fade-in">
            {/* Optional Mini 3D Preview Widget on Feed */}
            <div className="hidden lg:block">
              <ThreeDTruthSphere theme={theme} onSelectNode={handleSelect3DNode} />
            </div>

            {/* Social Feed List */}
            <FeedView
              theme={theme}
              posts={SAMPLE_POSTS}
              onVerifyClaim={handleVerifyFromAnywhere}
              onOpenSubmit={() => setActiveTab("submit")}
            />
          </div>
        )}

        {/* TAB 3: FACT-CHECKER VIEW */}
        {activeTab === "verify" && (
          <VerifyView theme={theme} initialClaim={claimToVerify} />
        )}

        {/* TAB 4: IMAGE FORENSIC LAB VIEW */}
        {activeTab === "image" && <ImageVerifierView theme={theme} />}

        {/* TAB 5: CONTENT SUBMISSION & BOUNDARIES VIEW */}
        {activeTab === "submit" && (
          <ContentSubmissionView theme={theme} onProceedToVerify={handleVerifyFromAnywhere} />
        )}

        {/* TAB 6: DIGITAL WELLBEING VIEW */}
        {activeTab === "wellbeing" && <WellbeingView theme={theme} />}

        {/* TAB 7: PROFILE & SETTINGS VIEW */}
        {activeTab === "profile" && (
          <SettingsView
            theme={theme}
            currentThemeMode={themeMode}
            onSelectTheme={setThemeMode}
            onOpenPhoneConnect={() => setPhoneModalOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer
        className="w-full border-t py-6 text-xs text-center transition-colors"
        style={{
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          color: theme.colors.textMuted,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold" style={{ color: theme.colors.text }}>
              TrustFeed AI Web 3D
            </span>
            <span>· Multi-Source Fact Checking & Image Forensics</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Theme: <strong>{theme.name}</strong></span>
            <span>Local Web Sync: <strong>http://10.253.241.190:5173</strong></span>
            <span>Zero-Scraping Privacy Protocol</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (Visible on mobile screens) */}
      <BottomNav theme={theme} activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Phone Connect Modal (With Live QR Code) */}
      <PhoneConnectModal
        theme={theme}
        isOpen={phoneModalOpen}
        onClose={() => setPhoneModalOpen(false)}
        lanIp={
          typeof window !== "undefined" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1"
            ? window.location.hostname
            : "10.253.241.190"
        }
        port={5173}
      />
    </div>
  );
}

export default App;
