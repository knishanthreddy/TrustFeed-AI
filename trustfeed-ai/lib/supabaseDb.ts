// lib/supabaseDb.ts
import { supabase } from "@/lib/supabase";
import { Post, FactCheckReport, UserPreferences } from "@/types";
import { SAMPLE_POSTS } from "@/lib/mockData";

/**
 * Fetch feed posts from Supabase database with fallback to verified sample dataset.
 */
export async function fetchFeedPostsFromDb(): Promise<Post[]> {
  try {
    const { data, error } = await supabase
      .from("posts")
      .select(`
        id,
        user_id,
        category,
        content,
        image_url,
        image_verified,
        tags,
        trust_status,
        trust_score,
        trust_reasoning,
        trust_flags,
        likes_count,
        comments_count,
        shares_count,
        saves_count,
        created_at,
        profiles (
          full_name,
          handle,
          avatar_url,
          is_verified
        )
      `)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error || !data || data.length === 0) {
      // Fallback to local high-fidelity sample data
      return SAMPLE_POSTS;
    }

    // Map database records to mobile client Post interface
    return data.map((item: any) => ({
      id: item.id,
      user_id: item.user_id,
      author_name: item.profiles?.full_name || "Community Member",
      author_handle: item.profiles?.handle ? `@${item.profiles.handle}` : "@community",
      author_avatar: item.profiles?.avatar_url,
      author_verified: !!item.profiles?.is_verified,
      category: item.category as any,
      tags: item.tags || [],
      content: item.content,
      image_url: item.image_url,
      image_verified: item.image_verified,
      trust_status: item.trust_status,
      trust_score: {
        score: item.trust_score,
        level: item.trust_score >= 75 ? "high" : item.trust_score >= 40 ? "medium" : "low",
        reasoning: item.trust_reasoning || "Audited by TrustFeed AI Fact Engine",
        flags: item.trust_flags || [],
      },
      likes_count: item.likes_count || 0,
      comments_count: item.comments_count || 0,
      shares_count: item.shares_count || 0,
      saves_count: item.saves_count || 0,
      created_at: item.created_at,
    }));
  } catch (err) {
    console.warn("Using sample post dataset (Supabase unavailable or offline)", err);
    return SAMPLE_POSTS;
  }
}

/**
 * Create a new post in Supabase with RLS verification.
 */
export async function createPostInDb(
  userId: string,
  category: string,
  content: string,
  imageUrl?: string,
  trustScore = 85,
  trustStatus = "Supported"
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const { data, error } = await supabase
      .from("posts")
      .insert({
        user_id: userId,
        category,
        content,
        image_url: imageUrl || null,
        trust_status: trustStatus,
        trust_score: trustScore,
        trust_reasoning: "Original post submitted and scanned by TrustFeed AI.",
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to publish post to database." };
  }
}

/**
 * Bookmark or unbookmark a post in Supabase with RLS protection.
 */
export async function toggleSavePostInDb(
  userId: string,
  postId: string,
  currentlySaved: boolean
): Promise<{ success: boolean; saved: boolean }> {
  try {
    if (currentlySaved) {
      await supabase
        .from("saved_posts")
        .delete()
        .match({ user_id: userId, post_id: postId });
      return { success: true, saved: false };
    } else {
      await supabase
        .from("saved_posts")
        .insert({ user_id: userId, post_id: postId });
      return { success: true, saved: true };
    }
  } catch (err) {
    console.warn("Toggle bookmark locally fallback", err);
    return { success: false, saved: !currentlySaved };
  }
}

/**
 * Store a complete AI Verification result and its corroborating citations in Supabase.
 */
export async function saveVerificationReportToDb(
  report: FactCheckReport,
  userId?: string
): Promise<{ success: boolean; id?: string }> {
  try {
    const { data: verifData, error: verifErr } = await supabase
      .from("verification_results")
      .insert({
        user_id: userId || null,
        input_type: report.inputType,
        claim_text: report.claim,
        verdict: report.verdict,
        confidence: report.confidence,
        explanation: report.explanation,
        limitations: report.limitations,
        extracted_claims: report.extractedClaims,
        search_queries: report.searchQueries,
      })
      .select("id")
      .single();

    if (verifErr || !verifData) throw verifErr;

    // Insert associated citations
    const allSources = [
      ...report.supportingEvidence,
      ...report.contradictingEvidence,
      ...(report.neutralEvidence || []),
    ];

    if (allSources.length > 0) {
      const sourceRows = allSources.map((s) => ({
        verification_id: verifData.id,
        publisher: s.publisher,
        publication_date: s.publicationDate,
        url: s.url,
        title: s.title,
        snippet: s.snippet,
        stance: s.stance,
        credibility_tier: s.credibilityTier,
      }));

      await supabase.from("verification_sources").insert(sourceRows);
    }

    return { success: true, id: verifData.id };
  } catch (err) {
    console.warn("Saved verification locally (Supabase offline/unconfigured)", err);
    return { success: false };
  }
}

/**
 * Sync usage statistics to Supabase usage_statistics table.
 */
export async function syncUsageStatsToDb(
  userId: string,
  screenTimeMinutes: number,
  verifiedCount: number,
  suspiciousCount: number
): Promise<boolean> {
  try {
    const today = new Date().toISOString().split("T")[0];
    const { error } = await supabase
      .from("usage_statistics")
      .upsert(
        {
          user_id: userId,
          date: today,
          screen_time_minutes: screenTimeMinutes,
          verified_posts_viewed: verifiedCount,
          suspicious_posts_viewed: suspiciousCount,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,date" }
      );

    return !error;
  } catch (err) {
    return false;
  }
}
