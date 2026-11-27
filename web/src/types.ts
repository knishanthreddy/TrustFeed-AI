// src/types.ts

export type FactCheckVerdict =
  | "Supported"
  | "False / Contradicted"
  | "Misleading / Missing Context"
  | "Unverified / Insufficient Evidence";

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

export type ThemeMode = "cyberpunk" | "aurora" | "biotech" | "solar" | "light";

export type ActiveTab = "feed" | "orbit3d" | "verify" | "image" | "submit" | "wellbeing" | "profile";

export interface EvidenceItem {
  id: string;
  publisher: string;
  publicationDate: string;
  url: string;
  title: string;
  snippet: string;
  stance: "supports" | "contradicts" | "neutral";
  credibilityTier: "Peer-Reviewed" | "Institutional / Official" | "Major Journalistic" | "Independent Fact-Checker";
}

export interface FactCheckReport {
  id: string;
  claim: string;
  inputType: "claim" | "headline" | "post" | "url";
  extractedClaims: string[];
  searchQueries: string[];
  verdict: FactCheckVerdict;
  confidence: number;
  explanation: string;
  supportingEvidence: EvidenceItem[];
  contradictingEvidence: EvidenceItem[];
  limitations: string[];
  auditedAt: string;
  isFallbackSample?: boolean;
}

export interface Post {
  id: string;
  author_name: string;
  author_handle: string;
  author_avatar?: string;
  author_verified: boolean;
  category: InterestCategory;
  tags: string[];
  content: string;
  image_url?: string;
  image_verified?: boolean;
  trust_status: FactCheckVerdict;
  trust_score: {
    score: number;
    level: "high" | "medium" | "low";
    reasoning: string;
    flags: string[];
  };
  likes_count: number;
  comments_count: number;
  shares_count: number;
  saves_count: number;
  created_at: string;
}

export interface TruthNode3D {
  id: string;
  label: string;
  claim: string;
  verdict: FactCheckVerdict;
  category: InterestCategory;
  confidence: number;
  position: [number, number, number];
  size: number;
  sourceUrl?: string;
  explanation: string;
}

export interface VisualInconsistency {
  id: string;
  category: "Lighting" | "Texture" | "Anatomy" | "Perspective" | "Compression";
  observation: string;
  severity: "low" | "medium" | "high";
}

export interface ImageForensicReport {
  id: string;
  imageUrl: string;
  fileName: string;
  fileFormat: string;
  fileSizeBytes: number;
  description: string;
  extractedText: string;
  visualInconsistencies: VisualInconsistency[];
  associatedClaims: string[];
  reverseSearchSuggestions: Array<{
    query: string;
    searchEngine: string;
    url: string;
  }>;
  anomalyConfidence: number;
  classification: "Authentic Optical Capture" | "Potential Photographic / Compression Anomaly" | "Likely AI-Synthesized / Manipulated Media" | "Inconclusive";
  distinctionDisclaimer: string;
  limitations: string[];
}
