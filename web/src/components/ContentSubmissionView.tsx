// src/components/ContentSubmissionView.tsx
import React, { useState } from "react";
import { ThemeConfig } from "../themes";
import {
  Link as LinkIcon,
  FileText,
  Image as ImageIcon,
  Shield,
  Lock,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Globe,
} from "lucide-react";

interface Props {
  theme: ThemeConfig;
  onProceedToVerify: (claimText: string) => void;
}

export const ContentSubmissionView: React.FC<Props> = ({ theme, onProceedToVerify }) => {
  const [submissionMode, setSubmissionMode] = useState<"url" | "text" | "image">("url");
  const [urlInput, setUrlInput] = useState("");
  const [textInput, setTextInput] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [platformInfo, setPlatformInfo] = useState<{
    platform: string;
    isRestricted: boolean;
    reason?: string;
    extractedClaim?: string;
  } | null>(null);

  const sampleLinks = [
    { label: "X / Twitter", url: "https://x.com/tech_insider/status/1882001928" },
    { label: "Instagram (Gated)", url: "https://www.instagram.com/p/C9kM9s9L1A/" },
    { label: "Reddit", url: "https://reddit.com/r/science/comments/topological_qubits" },
    { label: "News Publication", url: "https://reuters.com/technology/ai-breakthrough-2026" },
  ];

  const handleInspectUrl = (targetUrl?: string) => {
    const link = (targetUrl || urlInput).trim().toLowerCase();
    if (!link) return;

    if (link.includes("instagram.com")) {
      setPlatformInfo({
        platform: "Instagram",
        isRestricted: true,
        reason:
          "Instagram enforces authentication barriers and strict anti-scraping walls. To uphold user privacy and comply with platform terms, TrustFeed AI never bypasses login walls, bypasses session tokens, or scrapes private accounts.",
        extractedClaim: "Statement or caption from Instagram post.",
      });
    } else if (link.includes("facebook.com") || link.includes("fb.com")) {
      setPlatformInfo({
        platform: "Facebook",
        isRestricted: true,
        reason:
          "Facebook requires account authentication and protects private groups. TrustFeed AI respects privacy controls and cannot read content behind login gates.",
        extractedClaim: "Statement from Facebook post.",
      });
    } else if (link.includes("x.com") || link.includes("twitter.com")) {
      setPlatformInfo({
        platform: "X (Twitter)",
        isRestricted: false,
        extractedClaim: "Public statement submitted for verification from X link.",
      });
      setTextInput("Topological qubit experiment achieves 99.4% error-suppression benchmark under non-Abelian anyon braiding.");
    } else if (link.includes("reddit.com")) {
      setPlatformInfo({
        platform: "Reddit",
        isRestricted: false,
        extractedClaim: "Reddit community assertion submitted for factual cross-referencing.",
      });
      setTextInput("Scientists achieve sustained net-energy fusion reaction lasting 20 continuous minutes.");
    } else {
      setPlatformInfo({
        platform: "Web Publication / News",
        isRestricted: false,
        extractedClaim: "Article claim submitted via web link.",
      });
      setTextInput("James Webb Space Telescope detects heavy carbon dioxide and methane spectral lines on LHS 1140 b.");
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
        setTextInput("Forensic photo audit payload submitted for anomaly inspection.");
      };
      reader.readAsDataURL(file);
    }
  };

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
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center border"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primary + "40",
            }}
          >
            <LinkIcon size={20} style={{ color: theme.colors.primary }} />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold" style={{ color: theme.colors.text }}>
              Content Submission & Pre-Audit
            </h2>
            <p className="text-xs md:text-sm" style={{ color: theme.colors.textMuted }}>
              Inspect viral social links, statements, or screenshots with platform boundary safeguards
            </p>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div
        className="flex items-center gap-2 p-1.5 rounded-2xl border"
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        }}
      >
        <button
          onClick={() => setSubmissionMode("url")}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
          style={{
            backgroundColor: submissionMode === "url" ? theme.colors.primary : "transparent",
            color: submissionMode === "url" ? (theme.id === "light" ? "#FFFFFF" : "#0B0E17") : theme.colors.textMuted,
          }}
        >
          <LinkIcon size={14} />
          <span>Social Link / URL</span>
        </button>

        <button
          onClick={() => setSubmissionMode("text")}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
          style={{
            backgroundColor: submissionMode === "text" ? theme.colors.primary : "transparent",
            color: submissionMode === "text" ? (theme.id === "light" ? "#FFFFFF" : "#0B0E17") : theme.colors.textMuted,
          }}
        >
          <FileText size={14} />
          <span>Direct Text / Claim</span>
        </button>

        <button
          onClick={() => setSubmissionMode("image")}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
          style={{
            backgroundColor: submissionMode === "image" ? theme.colors.primary : "transparent",
            color: submissionMode === "image" ? (theme.id === "light" ? "#FFFFFF" : "#0B0E17") : theme.colors.textMuted,
          }}
        >
          <ImageIcon size={14} />
          <span>Screenshot / Photo</span>
        </button>
      </div>

      {/* Mode 1: URL Input */}
      {submissionMode === "url" && (
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
        >
          <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            Paste Social Media or News URL:
          </h4>

          <div className="flex gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setPlatformInfo(null);
              }}
              placeholder="e.g. https://x.com/..., https://instagram.com/..., https://reddit.com/..."
              className="flex-1 px-4 py-2.5 rounded-xl border text-sm transition focus:outline-none"
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              }}
            />
            <button
              onClick={() => handleInspectUrl()}
              className="px-5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex-shrink-0"
              style={{
                backgroundColor: theme.colors.primary,
                color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
              }}
            >
              Inspect Link
            </button>
          </div>

          {/* Sample Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold" style={{ color: theme.colors.textMuted }}>
              Try sample platform links:
            </span>
            <div className="flex flex-wrap gap-2">
              {sampleLinks.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setUrlInput(s.url);
                    handleInspectUrl(s.url);
                  }}
                  className="px-3 py-1 rounded-lg border text-xs transition cursor-pointer"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Text Input */}
      {submissionMode === "text" && (
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
        >
          <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            Enter Statement or Caption Text:
          </h4>
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            rows={4}
            placeholder="Type or paste the specific statement, rumor or headline to audit..."
            className="w-full p-4 rounded-xl border text-sm transition focus:outline-none resize-none"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }}
          />
        </div>
      )}

      {/* Mode 3: Image Input */}
      {submissionMode === "image" && (
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
        >
          <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            Upload Social Post Screenshot:
          </h4>
          <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl"
            style={{ borderColor: theme.colors.primary + "60", backgroundColor: theme.colors.primary + "06" }}
          >
            <ImageIcon size={32} style={{ color: theme.colors.primary }} className="mb-2" />
            <span className="text-xs font-bold" style={{ color: theme.colors.text }}>
              Select screenshot or image (JPG, PNG, WEBP ≤ 10MB)
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mt-3 text-xs cursor-pointer"
            />
          </div>
          {imagePreview && (
            <img src={imagePreview} alt="Uploaded screenshot preview" className="w-full max-h-60 object-contain rounded-xl border" />
          )}
        </div>
      )}

      {/* PLATFORM RESTRICTION BANNER (Ethical Guardrail) */}
      {platformInfo?.isRestricted && (
        <div className="p-5 rounded-2xl border bg-amber-500/10 border-amber-500/40 space-y-3">
          <div className="flex items-center gap-2 font-bold text-amber-400">
            <Lock size={18} />
            <span>Platform Access Boundary: {platformInfo.platform}</span>
          </div>
          <p className="text-xs leading-relaxed text-amber-200/90">
            {platformInfo.reason}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => setSubmissionMode("text")}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-black cursor-pointer"
            >
              📝 Paste Text Caption Instead
            </button>
            <button
              onClick={() => setSubmissionMode("image")}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold border border-amber-500/40 text-amber-300 cursor-pointer"
            >
              📷 Upload Screenshot Instead
            </button>
          </div>
        </div>
      )}

      {/* PRE-VERIFICATION PREVIEW CARD */}
      {(textInput.trim() || imagePreview || platformInfo) && (
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.primary + "50",
            boxShadow: `0 8px 30px -10px ${theme.colors.primaryGlow}`,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border"
              style={{
                backgroundColor: theme.colors.primary + "15",
                borderColor: theme.colors.primary + "40",
                color: theme.colors.primary,
              }}
            >
              Pre-Audit Inspection Preview
            </span>
            <span className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
              Target: {platformInfo?.platform || "Direct Submission"}
            </span>
          </div>

          <p className="text-base font-semibold" style={{ color: theme.colors.text }}>
            "{textInput.trim() || "Image payload submitted for optical forensic audit."}"
          </p>

          <button
            onClick={() => onProceedToVerify(textInput.trim() || "Attached content payload")}
            className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-98 shadow-lg cursor-pointer"
            style={{
              backgroundColor: theme.colors.primary,
              color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
            }}
          >
            <span>Proceed to AI Fact-Check Engine ⚡</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
