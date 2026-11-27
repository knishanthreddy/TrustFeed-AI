// types/index.ts
import type { TrustScore } from "@/lib/gemini";

export type InterestCategory =
  | "technology"
  | "education"
  | "sports"
  | "politics"
  | "entertainment"
  | "business"
  | "science"
  | "health"
  | "gaming";

export type FactCheckVerdict =
  | "Supported"
  | "False / Contradicted"
  | "Misleading / Missing Context"
  | "Unverified / Insufficient Evidence";

export interface EvidenceItem {
  id: string;
  publisher: string;
  publicationDate: string;
  url: string;
  title: string;
  snippet: string;
  stance: "supports" | "contradicts" | "neutral" | "context";
  credibilityTier:
    | "Peer-Reviewed"
    | "Institutional / Official"
    | "Major Journalistic"
    | "Independent Fact-Checker";
}

export interface FactCheckReport {
  id: string;
  claim: string;
  inputType: "claim" | "headline" | "post" | "url";
  extractedClaims: string[];
  searchQueries: string[];
  verdict: FactCheckVerdict;
  confidence: number; // 0 - 100
  explanation: string;
  supportingEvidence: EvidenceItem[];
  contradictingEvidence: EvidenceItem[];
  neutralEvidence?: EvidenceItem[];
  limitations: string[];
  auditedAt: string;
  isFallbackSample?: boolean;
}

export interface VisualInconsistency {
  category: "Lighting" | "Texture" | "Anatomy" | "Perspective" | "Compression";
  observation: string;
  severity: "low" | "medium" | "high";
}

export interface ReverseSearchQuery {
  query: string;
  searchEngine: string;
  url: string;
}

export interface ImageVerificationReport {
  id: string;
  imageUrl: string;
  fileName: string;
  fileFormat: "JPG" | "PNG" | "WEBP" | "OTHER";
  fileSizeBytes: number;
  dimensions?: { width: number; height: number };
  description: string;
  extractedText: string;
  visualInconsistencies: VisualInconsistency[];
  associatedClaims: string[];
  reverseSearchSuggestions: ReverseSearchQuery[];
  anomalyConfidence: number; // 0 - 100%
  classification:
    | "Authentic Optical Capture"
    | "Potential Photographic / Compression Anomaly"
    | "Likely AI-Synthesized / Manipulated Media"
    | "Inconclusive";
  distinctionDisclaimer: string;
  limitations: string[];
  sourceLinks: Array<{ title: string; url: string; publisher: string }>;
  analyzedAt: string;
  isSample?: boolean;
}

export interface Post {
  id: string;
  user_id: string;
  author_name: string;
  author_avatar?: string;
  author_handle: string;
  author_verified?: boolean;
  category: InterestCategory;
  tags: string[];
  content: string;
  image_url?: string;
  image_verified?: boolean;
  image_forensics?: {
    is_ai_generated?: boolean;
    confidence: number;
    notes: string;
  };
  trust_status: FactCheckVerdict;
  trust_score: TrustScore;
  fact_check_report?: FactCheckReport;
  fact_check_sources?: Array<{
    name: string;
    url: string;
    credibility: "High" | "Official" | "Academic";
  }>;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  saves_count?: number;
  created_at: string;
  is_liked?: boolean;
  is_bookmarked?: boolean;
}

export type FeedSortMode = "for_you" | "highest_trust" | "latest" | "science_tech";

export interface UserPreferences {
  onboardingCompleted: boolean;
  interests: InterestCategory[];
  unwantedTopics: string[];
  languages: string[];
  contentPreferences: {
    minTrustScore: number;
    showFactCheckBadges: boolean;
    filterExtremeFlags: boolean;
    aiExplanationsExpanded: boolean;
    feedAlgorithmMode: FeedSortMode;
    mindfulBreaksEnabled: boolean;
    mindfulBreakMinutes: number;
  };
  hiddenPostIds: string[];
  blockedTopics: string[];
  // Digital Wellbeing metrics
  todayScreenTimeMinutes: number;
  dailyScreenTimeGoalMinutes: number;
  breakReminderMinutes: number;
  breakRemindersEnabled: boolean;
  verifiedPostsViewedCount: number;
  suspiciousPostsViewedCount: number;
  factChecksCompletedCount: number;
  lastSyncTimestamp?: string;
}

export interface VerificationHistoryItem {
  id: string;
  type: "text" | "image" | "url";
  input: string;
  imageUrl?: string;
  trustScore: TrustScore;
  verdict: FactCheckVerdict;
  verifiedAt: string;
  details: string;
  sources: string[];
}
