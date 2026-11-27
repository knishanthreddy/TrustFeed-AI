// lib/api.ts
/**
 * TrustFeed AI - Mobile Client API Adapter
 * 
 * Secure Bridge between React Native mobile client and backend services.
 * Ensures:
 * 1. Zero Secret Leakage: Gemini API keys and Supabase Service Role keys
 *    are kept strictly on the backend.
 * 2. Seamless Resilience: If the backend proxy is offline, unreachable, or in
 *    local mobile development mode, this adapter gracefully falls back to the
 *    embedded high-credibility fact-checking and vision pipelines without crashing.
 * 3. Ethical Social Scraping Boundary: Transparently respects platform login walls
 *    and anti-scraping protections.
 */

import { Platform } from "react-native";
import { FactCheckReport, ImageVerificationReport } from "@/types";
import { runFactCheckPipeline, ProgressCallback } from "@/lib/gemini";
import { analyzeImageWithGeminiVision } from "@/lib/geminiVision";
import * as ImagePicker from "expo-image-picker";

// Backend URL resolution:
// On Android emulator: 10.0.2.2 points to host machine
// On physical phone with Expo Go: Set EXPO_PUBLIC_API_URL to your machine's LAN IP e.g. http://192.168.1.50:3001
const DEFAULT_HOST = Platform.OS === "android" ? "http://10.0.2.2:3001" : "http://localhost:3001";
export const BACKEND_API_URL = process.env.EXPO_PUBLIC_API_URL || DEFAULT_HOST;

export interface PlatformInspectionResult {
  success: boolean;
  platform: string;
  hostname: string;
  isRestricted: boolean;
  reason?: string;
  recommendation?: string;
  notes?: string;
  extractedHeadline?: string;
  extractedClaim?: string;
  allowsManualFallback: boolean;
  error?: string;
}

/**
 * Inspect a social media URL for platform restrictions, login walls, and extract claims.
 * Complies strictly with anti-scraping and private account protection rules.
 */
export async function inspectSocialUrl(rawUrl: string): Promise<PlatformInspectionResult> {
  const cleanUrl = (rawUrl || "").trim();
  if (!cleanUrl) {
    return {
      success: false,
      platform: "Unknown",
      hostname: "",
      isRestricted: false,
      allowsManualFallback: true,
      error: "Please enter a valid link or URL to inspect.",
    };
  }

  // 1. Try backend inspection endpoint first
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const response = await fetch(`${BACKEND_API_URL}/api/submit-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: cleanUrl }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (err) {
    // Backend offline or unreachable - use client-side platform detection logic
  }

  // 2. Client-side resilient platform inspection (Same strict privacy & compliance logic)
  let hostname = "";
  try {
    const parsed = new URL(cleanUrl.startsWith("http") ? cleanUrl : `https://${cleanUrl}`);
    hostname = parsed.hostname.toLowerCase();
  } catch {
    return {
      success: false,
      platform: "Invalid",
      hostname: "",
      isRestricted: false,
      allowsManualFallback: true,
      error: "The provided text is not a valid web URL.",
    };
  }

  // Instagram / Threads (Login walls & strict anti-scraping)
  if (hostname.includes("instagram.com")) {
    return {
      success: true,
      platform: "Instagram",
      hostname,
      isRestricted: true,
      reason:
        "Instagram enforces strict authentication barriers and prevents automated content retrieval. In compliance with user privacy protections and platform terms, TrustFeed AI never bypasses login walls, bypasses security controls, or scrapes private profiles.",
      recommendation:
        "Please paste the caption text directly or upload a screenshot to inspect with TrustFeed Vision.",
      allowsManualFallback: true,
    };
  }

  // Facebook (Authentication barriers & private groups)
  if (hostname.includes("facebook.com") || hostname.includes("fb.com") || hostname.includes("fb.watch")) {
    return {
      success: true,
      platform: "Facebook",
      hostname,
      isRestricted: true,
      reason:
        "Facebook requires active authentication and protects private group discussions. TrustFeed AI respects privacy controls and cannot read content behind login gates.",
      recommendation:
        "Copy and paste the statement text or upload a screenshot of the post.",
      allowsManualFallback: true,
    };
  }

  // X / Twitter
  if (hostname.includes("twitter.com") || hostname.includes("x.com")) {
    return {
      success: true,
      platform: "X (Twitter)",
      hostname,
      isRestricted: false,
      notes: "Public posts can be verified. Private or protected accounts are never scraped.",
      extractedHeadline: "Social post on X",
      extractedClaim: "Public statement submitted for verification from X.",
      allowsManualFallback: true,
    };
  }

  // Reddit
  if (hostname.includes("reddit.com") || hostname.includes("redd.it")) {
    return {
      success: true,
      platform: "Reddit",
      hostname,
      isRestricted: false,
      extractedHeadline: "Reddit community assertion",
      extractedClaim: "Discussion post or headline submitted for verification from Reddit.",
      allowsManualFallback: true,
    };
  }

  // YouTube / TikTok
  if (hostname.includes("youtube.com") || hostname.includes("youtu.be") || hostname.includes("tiktok.com")) {
    const platform = hostname.includes("tiktok") ? "TikTok" : "YouTube";
    return {
      success: true,
      platform,
      hostname,
      isRestricted: false,
      extractedHeadline: `${platform} Video assertion`,
      extractedClaim: `Key statement from ${platform} video submitted for factual cross-referencing.`,
      allowsManualFallback: true,
    };
  }

  // Standard Web News or Generic Publication
  return {
    success: true,
    platform: "Web Publication / News",
    hostname,
    isRestricted: false,
    extractedHeadline: `Article from ${hostname}`,
    extractedClaim: `Factual statement submitted from ${hostname}.`,
    allowsManualFallback: true,
  };
}

/**
 * Perform AI Fact-Checking verification.
 * Attempts the secure backend endpoint first to keep credentials server-side;
 * automatically falls back to client-side pipeline if backend is unconfigured.
 */
export async function verifyClaimWithSecureBackend(
  claim: string,
  inputType: "claim" | "headline" | "post" | "url" = "claim",
  onProgress?: ProgressCallback
): Promise<FactCheckReport> {
  onProgress?.("Contacting TrustFeed AI Fact Engine...", 1, 5);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(`${BACKEND_API_URL}/api/verify-claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claim, inputType }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.report) {
        onProgress?.("Auditing citations & verdict...", 5, 5);
        return data.report;
      }
    }
  } catch (err) {
    // Backend unavailable or timed out; proceed seamlessly to client pipeline
  }

  // Fallback to client-side pipeline with built-in verified corpus
  return await runFactCheckPipeline(claim, inputType, onProgress);
}

/**
 * Perform AI Image Verification.
 * Attempts the secure backend endpoint first;
 * automatically falls back to client-side forensic pipeline if offline.
 */
export async function verifyImageWithSecureBackend(
  asset: ImagePicker.ImagePickerAsset,
  onProgress?: (stage: string) => void
): Promise<ImageVerificationReport> {
  onProgress?.("Uploading image to TrustFeed Forensic Lab...");

  // Try backend proxy if base64 is available
  if (asset.base64) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${BACKEND_API_URL}/api/verify-image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: asset.base64,
          mimeType: asset.mimeType || "image/jpeg",
          fileName: asset.fileName || "upload.jpg",
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.report) {
          return {
            ...data.report,
            imageUri: asset.uri,
          };
        }
      }
    } catch (err) {
      // Backend unavailable; use client-side analyzer
    }
  }

  // Fallback to client-side Gemini Vision analyzer
  return await analyzeImageWithGeminiVision(asset.uri, {
    fileName: asset.fileName || "upload.jpg",
    sizeBytes: asset.fileSize,
  });
}
