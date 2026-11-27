// src/components/PhoneConnectModal.tsx
import React, { useState } from "react";
import { ThemeConfig } from "../themes";
import { X, Smartphone, QrCode, Copy, Check, Globe, Wifi, Shield, ArrowRight } from "lucide-react";

interface Props {
  theme: ThemeConfig;
  isOpen: boolean;
  onClose: () => void;
  lanIp?: string;
  port?: number;
}

export const PhoneConnectModal: React.FC<Props> = ({
  theme,
  isOpen,
  onClose,
  lanIp = "10.91.106.190",
  port = 5173,
}) => {
  const [copied, setCopied] = useState(false);
  const webUrl = `http://${lanIp}:${port}`;

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(webUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  // Safe Google Charts QR Code API generator for seamless camera scanning
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    webUrl
  )}&bgcolor=FFFFFF&color=0F172A&margin=10`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-lg rounded-2xl border p-6 md:p-8 shadow-2xl transition-all"
        style={{
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.primary + "60",
          boxShadow: `0 20px 50px -10px ${theme.colors.primaryGlow}`,
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl border transition-colors cursor-pointer"
          style={{
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            color: theme.colors.textMuted,
          }}
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center border"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primary + "40",
            }}
          >
            <Smartphone size={24} style={{ color: theme.colors.primary }} />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold" style={{ color: theme.colors.text }}>
              Connect Phone Through Web
            </h2>
            <p className="text-xs md:text-sm" style={{ color: theme.colors.textMuted }}>
              Zero-install mobile access on any phone browser
            </p>
          </div>
        </div>

        {/* QR Code & Direct Scan Card */}
        <div
          className="flex flex-col md:flex-row items-center gap-6 p-5 rounded-xl border mb-5"
          style={{
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          }}
        >
          {/* QR Code Container */}
          <div className="bg-white p-3 rounded-xl shadow-lg flex flex-col items-center flex-shrink-0">
            <img
              src={qrCodeUrl}
              alt="Scan QR code to open TrustFeed AI on phone"
              className="w-40 h-40 object-contain rounded-lg"
              loading="eager"
            />
            <span className="text-[10px] font-bold text-slate-700 mt-1 uppercase tracking-wider">
              Scan with Phone Camera
            </span>
          </div>

          {/* Direct Connection Steps */}
          <div className="flex-1 space-y-3">
            <div className="flex items-start gap-2.5">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                style={{ backgroundColor: theme.colors.primary, color: "#000000" }}
              >
                1
              </div>
              <p className="text-xs" style={{ color: theme.colors.text }}>
                Connect your phone to the same <strong>Wi-Fi network</strong>.
              </p>
            </div>

            <div className="flex items-start gap-2.5">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                style={{ backgroundColor: theme.colors.primary, color: "#000000" }}
              >
                2
              </div>
              <p className="text-xs" style={{ color: theme.colors.text }}>
                Point your phone camera at the QR code, or open browser and type:
              </p>
            </div>

            {/* URL Box with One-Click Copy */}
            <div
              className="flex items-center justify-between p-2.5 rounded-lg border text-xs font-mono"
              style={{
                backgroundColor: theme.colors.bg,
                borderColor: theme.colors.border,
                color: theme.colors.primary,
              }}
            >
              <span className="truncate mr-2">{webUrl}</span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-white hover:bg-slate-700 transition cursor-pointer"
              >
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile PWA & Native Features Banner */}
        <div
          className="p-3.5 rounded-xl border text-xs space-y-2 mb-5"
          style={{
            backgroundColor: theme.colors.primary + "10",
            borderColor: theme.colors.primary + "30",
          }}
        >
          <div className="flex items-center gap-2 font-bold" style={{ color: theme.colors.primary }}>
            <Globe size={14} />
            <span>Mobile-Web Superpowers:</span>
          </div>
          <ul className="grid grid-cols-2 gap-2 text-[11px]" style={{ color: theme.colors.text }}>
            <li className="flex items-center gap-1.5">
              <Check size={12} className="text-emerald-400" />
              <span>Full touch bottom navigation</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check size={12} className="text-emerald-400" />
              <span>3D Orbit touch rotation</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check size={12} className="text-emerald-400" />
              <span>Direct photo & screenshot upload</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check size={12} className="text-emerald-400" />
              <span>Add to Home Screen (PWA)</span>
            </li>
          </ul>
        </div>

        {/* Modal Action Footer */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t" style={{ borderColor: theme.colors.border }}>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }}
          >
            Close
          </button>
          <a
            href={webUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 shadow-md cursor-pointer"
            style={{
              backgroundColor: theme.colors.primary,
              color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
            }}
          >
            <span>Open in Local Window</span>
            <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
};
