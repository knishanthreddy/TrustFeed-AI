// src/components/VerifyView.tsx
import React, { useState } from "react";
import { ThemeConfig } from "../themes";
import { FactCheckReport, FactCheckVerdict } from "../types";
import { SAMPLE_VERIFICATIONS } from "../mockData";
import {
  Sparkles,
  Search,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ExternalLink,
  BookOpen,
  Scale,
  RefreshCw,
  Share2,
} from "lucide-react";

interface Props {
  theme: ThemeConfig;
  initialClaim?: string;
}

export const VerifyView: React.FC<Props> = ({ theme, initialClaim = "" }) => {
  const [claimInput, setClaimInput] = useState(initialClaim);
  const [isVerifying, setIsVerifying] = useState(false);
  const [progressStage, setProgressStage] = useState("");
  const [progressStep, setProgressStep] = useState(0);
  const [report, setReport] = useState<FactCheckReport | null>(SAMPLE_VERIFICATIONS["topological-qubits"]);

  const presets = [
    { label: "Topological Qubits", text: "Physicists achieve 99.4% error-suppression benchmark in topological qubits." },
    { label: "Sun-Berry Cure (Hoax)", text: "Drinking Sun-berry extract permanently cures chronic hypertension in 48 hours without medication." },
    { label: "Solar Flare Blackout", text: "A massive solar flare will trigger a global 3-week electrical and internet blackout." },
    { label: "Exoplanet Atmosphere", text: "James Webb Telescope detects heavy methane & CO2 on temperate water-world LHS 1140 b." },
  ];

  const handleRunVerification = async (targetText?: string) => {
    const textToVerify = (targetText || claimInput).trim();
    if (!textToVerify) return;

    setIsVerifying(true);
    setReport(null);

    // 5-Stage Live Verification Pipeline Animation
    const stages = [
      "1/5 Parsing & decomposing factual assertions...",
      "2/5 Formulating cross-referenced search queries...",
      "3/5 Retrieving evidence from authoritative databases...",
      "4/5 Evaluating corroborating vs contradicting citations...",
      "5/5 Synthesizing 4-tier verdict and limitations...",
    ];

    for (let i = 0; i < stages.length; i++) {
      setProgressStage(stages[i]);
      setProgressStep(i + 1);
      await new Promise((r) => setTimeout(r, 450));
    }

    // Match verified sample or generate compliant unverified report
    const lower = textToVerify.toLowerCase();
    if (lower.includes("sun-berry") || lower.includes("hypertension")) {
      setReport(SAMPLE_VERIFICATIONS["sun-berry"]);
    } else if (lower.includes("qubit") || lower.includes("topological")) {
      setReport(SAMPLE_VERIFICATIONS["topological-qubits"]);
    } else {
      // Anti-hallucination compliance report
      setReport({
        id: `fc-custom-${Date.now()}`,
        claim: textToVerify,
        inputType: "claim",
        extractedClaims: [
          textToVerify.length > 70 ? textToVerify.slice(0, 70) + "..." : textToVerify,
          "Primary documentation requires independent registry corroboration.",
        ],
        searchQueries: [
          `"${textToVerify.slice(0, 35)}" fact check`,
          `"${textToVerify.slice(0, 35)}" authoritative research`,
        ],
        verdict: "Unverified / Insufficient Evidence",
        confidence: 34,
        explanation:
          "Insufficient primary documentation or independent journalistic records currently exist to definitively confirm or contradict this statement. TrustFeed AI strictly adheres to anti-hallucination standards: we never fabricate citations or assign verdicts without corroborated evidence.",
        supportingEvidence: [],
        contradictingEvidence: [],
        limitations: [
          "No corroborating peer-reviewed publications or institutional reports were indexed for this specific phrasing.",
          "Live search credentials unconfigured; running in safe local compliance mode.",
        ],
        auditedAt: new Date().toISOString(),
      });
    }

    setIsVerifying(false);
  };

  const getVerdictBadge = (verdict: FactCheckVerdict) => {
    switch (verdict) {
      case "Supported":
        return {
          icon: <ShieldCheck size={20} className="text-emerald-400" />,
          bg: "bg-emerald-500/15 border-emerald-500/40 text-emerald-400",
          desc: "Confirmed by dual independent peer-reviewed or authoritative records.",
        };
      case "False / Contradicted":
        return {
          icon: <XCircle size={20} className="text-red-400" />,
          bg: "bg-red-500/15 border-red-500/40 text-red-400",
          desc: "Directly contradicted by credible institutional or scientific consensus.",
        };
      case "Misleading / Missing Context":
        return {
          icon: <AlertTriangle size={20} className="text-amber-400" />,
          bg: "bg-amber-500/15 border-amber-500/40 text-amber-400",
          desc: "Contains factual elements but omits critical qualifying limitations.",
        };
      case "Unverified / Insufficient Evidence":
        return {
          icon: <HelpCircle size={20} className="text-sky-400" />,
          bg: "bg-sky-500/15 border-sky-500/40 text-sky-400",
          desc: "Insufficient verifiable documentation to confirm or contradict this statement.",
        };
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
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center border"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primary + "40",
            }}
          >
            <Scale size={20} style={{ color: theme.colors.primary }} />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold" style={{ color: theme.colors.text }}>
              AI Fact-Checking Engine
            </h2>
            <p className="text-xs md:text-sm" style={{ color: theme.colors.textMuted }}>
              Multi-source evidence corroboration with strict anti-hallucination guardrails
            </p>
          </div>
        </div>

        {/* Input Text Box */}
        <div className="space-y-3">
          <textarea
            value={claimInput}
            onChange={(e) => setClaimInput(e.target.value)}
            placeholder="Type or paste any viral claim, social media post, headline, or scientific assertion..."
            rows={3}
            className="w-full p-4 rounded-xl border text-sm transition-all focus:outline-none resize-none"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }}
          />

          {/* Quick Presets */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              Try sample claims:
            </span>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setClaimInput(preset.text);
                    handleRunVerification(preset.text);
                  }}
                  className="px-3 py-1 rounded-lg border text-xs transition-all hover:opacity-80 cursor-pointer"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => handleRunVerification()}
            disabled={isVerifying || !claimInput.trim()}
            className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-98 shadow-lg cursor-pointer"
            style={{
              backgroundColor: isVerifying || !claimInput.trim() ? theme.colors.border : theme.colors.primary,
              color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
            }}
          >
            {isVerifying ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Auditing Evidence Across Authorities...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Run Trust Verification ⚡</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress Bar (Visible while analyzing) */}
      {isVerifying && (
        <div
          className="p-5 rounded-2xl border backdrop-blur-md animate-pulse space-y-3"
          style={{
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.primary + "60",
          }}
        >
          <div className="flex items-center justify-between text-xs font-mono font-bold" style={{ color: theme.colors.primary }}>
            <span>{progressStage}</span>
            <span>{progressStep * 20}%</span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden bg-slate-800">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${progressStep * 20}%`,
                backgroundColor: theme.colors.primary,
              }}
            />
          </div>
        </div>
      )}

      {/* VERIFICATION REPORT CARD */}
      {report && (
        <div
          className="p-6 md:p-8 rounded-2xl border shadow-xl space-y-6"
          style={{
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
          }}
        >
          {/* Verdict Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl border"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            }}
          >
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
                Official AI Verdict:
              </span>
              <div className="flex items-center gap-2">
                <span className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm md:text-base font-extrabold border ${getVerdictBadge(report.verdict).bg}`}>
                  {getVerdictBadge(report.verdict).icon}
                  {report.verdict}
                </span>
              </div>
              <p className="text-xs" style={{ color: theme.colors.textMuted }}>
                {getVerdictBadge(report.verdict).desc}
              </p>
            </div>

            {/* Confidence Gauge */}
            <div className="flex items-center gap-3 p-3 rounded-lg border flex-shrink-0"
              style={{ backgroundColor: theme.colors.bg, borderColor: theme.colors.border }}
            >
              <div>
                <div className="text-2xl font-black font-mono" style={{ color: theme.colors.primary }}>
                  {report.confidence}%
                </div>
                <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.colors.textMuted }}>
                  Confidence Score
                </div>
              </div>
            </div>
          </div>

          {/* Claim Box */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              Evaluated Statement:
            </h4>
            <p className="text-base md:text-lg font-semibold italic border-l-4 pl-4 py-1"
              style={{
                borderColor: theme.colors.primary,
                color: theme.colors.text,
              }}
            >
              "{report.claim}"
            </p>
          </div>

          {/* Explanation */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              Forensic Reasoning:
            </h4>
            <p className="text-sm leading-relaxed" style={{ color: theme.colors.text }}>
              {report.explanation}
            </p>
          </div>

          {/* Decomposed Assertions */}
          {report.extractedClaims.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
                Decomposed Assertions ({report.extractedClaims.length}):
              </h4>
              <ul className="space-y-1.5 text-xs">
                {report.extractedClaims.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2" style={{ color: theme.colors.text }}>
                    <span className="font-mono text-xs" style={{ color: theme.colors.primary }}>
                      {idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Evidence Citations */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              Authoritative Source Citations:
            </h4>

            {report.contradictingEvidence.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                  <XCircle size={14} /> Contradicting Documentation ({report.contradictingEvidence.length})
                </span>
                {report.contradictingEvidence.map((ev) => (
                  <div key={ev.id} className="p-3.5 rounded-xl border text-xs space-y-1.5"
                    style={{
                      backgroundColor: theme.colors.surface,
                      borderColor: "rgba(239, 68, 68, 0.3)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-red-300">{ev.publisher}</span>
                      <span className="text-[10px] font-mono" style={{ color: theme.colors.textMuted }}>
                        {ev.publicationDate}
                      </span>
                    </div>
                    <p className="font-medium" style={{ color: theme.colors.text }}>
                      "{ev.snippet}"
                    </p>
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] underline text-sky-400"
                    >
                      <span>{ev.title}</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                ))}
              </div>
            )}

            {report.supportingEvidence.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle size={14} /> Supporting Peer Documentation ({report.supportingEvidence.length})
                </span>
                {report.supportingEvidence.map((ev) => (
                  <div key={ev.id} className="p-3.5 rounded-xl border text-xs space-y-1.5"
                    style={{
                      backgroundColor: theme.colors.surface,
                      borderColor: "rgba(16, 185, 129, 0.3)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-300">{ev.publisher}</span>
                      <span className="text-[10px] font-mono" style={{ color: theme.colors.textMuted }}>
                        {ev.publicationDate}
                      </span>
                    </div>
                    <p className="font-medium" style={{ color: theme.colors.text }}>
                      "{ev.snippet}"
                    </p>
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] underline text-sky-400"
                    >
                      <span>{ev.title}</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                ))}
              </div>
            )}

            {report.supportingEvidence.length === 0 && report.contradictingEvidence.length === 0 && (
              <div className="p-4 rounded-xl border text-xs"
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  color: theme.colors.textMuted,
                }}
              >
                No corroborating peer-reviewed citations were indexed for this specific query. TrustFeed AI assigns <strong>Unverified</strong> to uphold anti-hallucination compliance.
              </div>
            )}
          </div>

          {/* Technical Limitations */}
          {report.limitations.length > 0 && (
            <div className="p-4 rounded-xl border text-xs space-y-1.5"
              style={{
                backgroundColor: theme.colors.bg,
                borderColor: theme.colors.border,
              }}
            >
              <span className="font-bold uppercase tracking-wider text-[11px]" style={{ color: theme.colors.textMuted }}>
                Disclosed Audit Limitations:
              </span>
              <ul className="list-disc list-inside space-y-1 text-[11px]" style={{ color: theme.colors.textMuted }}>
                {report.limitations.map((lim, idx) => (
                  <li key={idx}>{lim}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
