// src/components/ImageVerifierView.tsx
import React, { useState } from "react";
import { ThemeConfig } from "../themes";
import { ImageForensicReport } from "../types";
import { SAMPLE_IMAGE_FORENSICS } from "../mockData";
import {
  Scan,
  Upload,
  Eye,
  Sliders,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ExternalLink,
  Shield,
  Layers,
  Search,
} from "lucide-react";

interface Props {
  theme: ThemeConfig;
}

export const ImageVerifierView: React.FC<Props> = ({ theme }) => {
  const [report, setReport] = useState<ImageForensicReport>(SAMPLE_IMAGE_FORENSICS);
  const [showElaOverlay, setShowElaOverlay] = useState<boolean>(true);
  const [elaIntensity, setElaIntensity] = useState<number>(65);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("File size exceeds 10MB limit. Please upload an optimized image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const uri = event.target?.result as string;
      setIsScanning(true);
      setTimeout(() => {
        setReport({
          ...SAMPLE_IMAGE_FORENSICS,
          id: `img-${Date.now()}`,
          imageUrl: uri,
          fileName: file.name,
          fileFormat: file.name.split(".").pop()?.toUpperCase() || "JPG",
          fileSizeBytes: file.size,
        });
        setIsScanning(false);
      }, 1200);
    };
    reader.readAsDataURL(file);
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
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border"
              style={{
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.primary + "40",
              }}
            >
              <Scan size={20} style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold" style={{ color: theme.colors.text }}>
                AI Image Forensic Lab
              </h2>
              <p className="text-xs md:text-sm" style={{ color: theme.colors.textMuted }}>
                Error Level Analysis (ELA), optical lighting consistency & OCR extraction
              </p>
            </div>
          </div>

          <label
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-transform active:scale-95 shadow-md cursor-pointer flex-shrink-0"
            style={{
              backgroundColor: theme.colors.primary,
              color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
            }}
          >
            <Upload size={14} />
            <span>Upload Photo</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Main Forensic Workstation Card */}
      <div
        className="p-6 md:p-8 rounded-2xl border space-y-6"
        style={{
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
        }}
      >
        {/* Visual Inspection Viewer (With ELA Heatmap Overlay) */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
                Forensic Image Canvas:
              </span>
              <span className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                {report.fileName} ({report.fileFormat} · {(report.fileSizeBytes / 1024).toFixed(0)} KB)
              </span>
            </div>

            {/* ELA Heatmap Toggle Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowElaOverlay(!showElaOverlay)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  showElaOverlay ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-400" : "opacity-60"
                }`}
                style={{
                  backgroundColor: showElaOverlay ? theme.colors.primary + "20" : theme.colors.surface,
                  borderColor: showElaOverlay ? theme.colors.primary : theme.colors.border,
                  color: showElaOverlay ? theme.colors.primary : theme.colors.textMuted,
                }}
              >
                <Layers size={13} />
                <span>ELA Heatmap {showElaOverlay ? "ON" : "OFF"}</span>
              </button>
            </div>
          </div>

          {/* Image & ELA Overlay Container */}
          <div
            className="relative w-full max-h-[460px] rounded-xl overflow-hidden border flex items-center justify-center bg-black"
            style={{ borderColor: theme.colors.border }}
          >
            <img
              src={report.imageUrl}
              alt="Forensic candidate"
              className="w-full h-auto max-h-[460px] object-contain"
            />

            {/* Simulated Error Level Analysis Heatmap Gradient Overlay */}
            {showElaOverlay && (
              <div
                className="absolute inset-0 pointer-events-none mix-blend-color-dodge transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at 50% 50%, rgba(255, 0, 128, ${
                    elaIntensity / 100
                  }) 0%, rgba(0, 240, 255, ${elaIntensity / 140}) 40%, rgba(0, 0, 0, 0.4) 100%)`,
                }}
              />
            )}

            {isScanning && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                <Scan size={36} className="text-cyan-400 animate-pulse" />
                <span className="text-xs font-mono font-bold text-white tracking-widest uppercase">
                  Performing Multi-Scale Optical Scan...
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Forensic Classification Banner */}
        <div
          className="p-4 md:p-5 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          style={{
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          }}
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              Forensic Verdict:
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-extrabold border bg-amber-500/15 border-amber-500/40 text-amber-400">
                <AlertTriangle size={16} />
                {report.classification}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg border flex items-center gap-3"
            style={{ backgroundColor: theme.colors.bg, borderColor: theme.colors.border }}
          >
            <div>
              <div className="text-xl font-black font-mono" style={{ color: theme.colors.primary }}>
                {report.anomalyConfidence}%
              </div>
              <div className="text-[10px] uppercase font-bold tracking-wider" style={{ color: theme.colors.textMuted }}>
                Anomaly Confidence
              </div>
            </div>
          </div>
        </div>

        {/* Visual Scene Description & OCR */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border space-y-1.5"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              Visual Scene Description:
            </h4>
            <p className="text-xs leading-relaxed" style={{ color: theme.colors.text }}>
              {report.description}
            </p>
          </div>

          <div className="p-4 rounded-xl border space-y-1.5"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
              OCR Visible Text Extracted:
            </h4>
            <p className="text-xs font-mono leading-relaxed" style={{ color: theme.colors.primary }}>
              "{report.extractedText}"
            </p>
          </div>
        </div>

        {/* Visual Inconsistencies List */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            Detected Optical & Compression Inconsistencies ({report.visualInconsistencies.length}):
          </h4>

          <div className="space-y-2">
            {report.visualInconsistencies.map((inc) => (
              <div
                key={inc.id}
                className="p-3.5 rounded-xl border text-xs space-y-1"
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400">Category: {inc.category}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase border bg-red-500/10 border-red-500/30 text-red-400">
                    {inc.severity} severity
                  </span>
                </div>
                <p style={{ color: theme.colors.text }}>{inc.observation}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Reverse Image Search Suggestions */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            Recommended Reverse Image Queries:
          </h4>
          <div className="flex flex-wrap gap-2">
            {report.reverseSearchSuggestions.map((item, idx) => (
              <a
                key={idx}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition hover:opacity-80"
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  color: theme.colors.primary,
                }}
              >
                <Search size={12} />
                <span>{item.searchEngine}: "{item.query}"</span>
                <ExternalLink size={11} />
              </a>
            ))}
          </div>
        </div>

        {/* CRITICAL ETHICAL DISTINCTION BOX */}
        <div
          className="p-4 rounded-xl border text-xs space-y-1.5"
          style={{
            backgroundColor: "rgba(245, 158, 11, 0.08)",
            borderColor: "rgba(245, 158, 11, 0.4)",
          }}
        >
          <div className="flex items-center gap-2 font-bold text-amber-400">
            <Shield size={16} />
            <span>Ethical Safeguard Notice:</span>
          </div>
          <p className="text-xs leading-relaxed text-amber-200/90">
            {report.distinctionDisclaimer}
          </p>
        </div>
      </div>
    </div>
  );
};
