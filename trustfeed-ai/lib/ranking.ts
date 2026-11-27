// lib/ranking.ts
import { Post, UserPreferences } from "@/types";

export interface RankedPostResult {
  post: Post;
  rankingScore: number;
  matchPercentage: number;
  rankingBreakdown: {
    trustComponent: number;
    interestComponent: number;
    freshnessComponent: number;
    engagementComponent: number;
  };
  reasonLabel: string;
}

export function rankPosts(
  posts: Post[],
  preferences: UserPreferences,
  activeFilter?: string
): RankedPostResult[] {
  const now = Date.now();

  // 1. FILTERING PASS
  const eligiblePosts = posts.filter((post) => {
    // Hidden posts
    if (preferences.hiddenPostIds.includes(post.id)) {
      return false;
    }

    // Explicitly blocked topics
    const isTopicBlocked = preferences.blockedTopics.some((topic) => {
      const tLower = topic.toLowerCase();
      return (
        post.category.toLowerCase() === tLower ||
        post.tags.some((tag) => tag.toLowerCase().includes(tLower))
      );
    });
    if (isTopicBlocked) {
      return false;
    }

    // Filter extreme flags if enabled
    if (preferences.contentPreferences.filterExtremeFlags) {
      if (post.trust_score.level === "low" && post.trust_score.score < 20) {
        return false;
      }
    }

    // Minimum trust score threshold
    if (post.trust_score.score < preferences.contentPreferences.minTrustScore) {
      return false;
    }

    // Unwanted topics penalty or filtering
    if (preferences.unwantedTopics && preferences.unwantedTopics.length > 0) {
      const matchesUnwanted = preferences.unwantedTopics.some((unw) => {
        const unwLower = unw.toLowerCase();
        return (
          post.trust_score.flags.some((f) => f.toLowerCase().includes(unwLower)) ||
          post.tags.some((t) => t.toLowerCase().includes(unwLower)) ||
          post.content.toLowerCase().includes(unwLower)
        );
      });
      // If user strictly requested no unwanted topics, filter out
      if (matchesUnwanted && preferences.contentPreferences.filterExtremeFlags) {
        return false;
      }
    }

    // Optional category active tab filter
    if (activeFilter && activeFilter !== "all") {
      if (post.category !== activeFilter) {
        return false;
      }
    }

    return true;
  });

  // 2. SCORING PASS
  const mode = preferences.contentPreferences.feedAlgorithmMode || "for_you";

  // Weights according to user preference mode
  let weights = {
    trust: 0.45,
    interest: 0.35,
    freshness: 0.12,
    engagement: 0.08,
  };

  if (mode === "highest_trust") {
    weights = { trust: 0.70, interest: 0.15, freshness: 0.10, engagement: 0.05 };
  } else if (mode === "latest") {
    weights = { freshness: 0.65, trust: 0.20, interest: 0.10, engagement: 0.05 };
  } else if (mode === "science_tech") {
    weights = { interest: 0.50, trust: 0.35, freshness: 0.10, engagement: 0.05 };
  }

  const scoredResults: RankedPostResult[] = eligiblePosts.map((post) => {
    // 1. Trust factor: 0.0 - 1.0 (with extra steep reward for > 90)
    let trustFactor = post.trust_score.score / 100;
    if (post.trust_score.score >= 90) {
      trustFactor = Math.min(1.0, trustFactor * 1.08);
    } else if (post.trust_score.level === "low") {
      trustFactor = trustFactor * 0.5; // High penalty for low trust
    }

    // 2. Interest match factor: 0.0 - 1.0
    let interestFactor = 0.3; // Default baseline
    if (preferences.interests.length === 0) {
      interestFactor = 0.8;
    } else if (preferences.interests.includes(post.category)) {
      interestFactor = 1.0;
    }

    // Check if post tags match any user interest
    const matchesTagInterest = post.tags.some((t) =>
      preferences.interests.some((ui) => t.toLowerCase().includes(ui.toLowerCase()))
    );
    if (matchesTagInterest) {
      interestFactor = Math.min(1.0, interestFactor + 0.1);
    }

    // 3. Freshness decay: 0.0 - 1.0
    const ageMs = Math.max(0, now - new Date(post.created_at).getTime());
    const ageHours = ageMs / (1000 * 60 * 60);
    // Half-life of 24 hours
    const freshnessFactor = Math.exp(-ageHours / 24);

    // 4. Engagement factor: 0.0 - 1.0 (log scale)
    const rawEngagement = post.likes_count + post.comments_count * 2 + post.shares_count * 3;
    const engagementFactor = Math.min(1.0, Math.log10(Math.max(10, rawEngagement)) / 4);

    // Compute composite score
    const compositeScore =
      trustFactor * weights.trust +
      interestFactor * weights.interest +
      freshnessFactor * weights.freshness +
      engagementFactor * weights.engagement;

    const matchPercentage = Math.round(compositeScore * 100);

    // Build human-friendly reason
    let reasonLabel = "";
    if (post.trust_score.score >= 90 && interestFactor >= 0.9) {
      reasonLabel = `Top Pick · High Trust & In ${capitalize(post.category)}`;
    } else if (post.trust_score.score >= 90) {
      reasonLabel = `Verified Authentic (${post.trust_score.score}% Trust)`;
    } else if (interestFactor >= 0.9) {
      reasonLabel = `Matches your interest in ${capitalize(post.category)}`;
    } else if (freshnessFactor > 0.8) {
      reasonLabel = "Fresh Update";
    } else {
      reasonLabel = "Curated for you";
    }

    return {
      post,
      rankingScore: compositeScore,
      matchPercentage,
      rankingBreakdown: {
        trustComponent: Math.round(trustFactor * 100),
        interestComponent: Math.round(interestFactor * 100),
        freshnessComponent: Math.round(freshnessFactor * 100),
        engagementComponent: Math.round(engagementFactor * 100),
      },
      reasonLabel,
    };
  });

  // Sort descending by ranking score
  scoredResults.sort((a, b) => b.rankingScore - a.rankingScore);

  return scoredResults;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
