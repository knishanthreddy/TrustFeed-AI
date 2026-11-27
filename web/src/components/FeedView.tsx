// src/components/FeedView.tsx
import React, { useState } from "react";
import { ThemeConfig } from "../themes";
import { Post, InterestCategory, FactCheckVerdict } from "../types";
import {
  Search,
  Sparkles,
  ShieldCheck,
  Clock,
  FlaskConical,
  Heart,
  Bookmark,
  Share2,
  EyeOff,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  XCircle,
  HelpCircle,
  PlusCircle,
  Flame,
} from "lucide-react";

interface Props {
  theme: ThemeConfig;
  posts: Post[];
  onVerifyClaim: (claim: string) => void;
  onOpenSubmit: () => void;
}

export const FeedView: React.FC<Props> = ({ theme, posts: initialPosts, onVerifyClaim, onOpenSubmit }) => {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortMode, setSortMode] = useState<"for_you" | "highest_trust" | "latest" | "sci_tech">("for_you");
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [savedPosts, setSavedPosts] = useState<Record<string, boolean>>({});
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);

  const categories: Array<{ id: string; label: string }> = [
    { id: "all", label: "All Topics" },
    { id: "technology", label: "Technology" },
    { id: "science", label: "Science" },
    { id: "health", label: "Health" },
    { id: "business", label: "Business" },
    { id: "gaming", label: "Gaming" },
  ];

  const handleLike = (id: string) => {
    setLikedPosts((prev) => ({ ...prev, [id]: !prev[id] }));
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes_count: p.likes_count + (likedPosts[id] ? -1 : 1) } : p))
    );
  };

  const handleSave = (id: string) => {
    setSavedPosts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleHide = (id: string) => {
    setHiddenIds((prev) => [...prev, id]);
  };

  const handleShare = (post: Post) => {
    if (navigator.share) {
      navigator.share({
        title: `TrustFeed: ${post.author_name}'s audited post`,
        text: `"${post.content}" - Audited: ${post.trust_status} (${post.trust_score.score}/100)`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(`TrustFeed AI Post:\n"${post.content}"\nVerdict: ${post.trust_status}`);
      alert("Post link and fact-check summary copied to clipboard!");
    }
  };

  // Filter & Sort
  const filteredPosts = posts
    .filter((p) => !hiddenIds.includes(p.id))
    .filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        p.content.toLowerCase().includes(q) ||
        p.author_name.toLowerCase().includes(q) ||
        p.author_handle.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortMode === "highest_trust") return b.trust_score.score - a.trust_score.score;
      if (sortMode === "latest") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortMode === "sci_tech") {
        const isSciA = a.category === "science" || a.category === "technology" ? 1 : 0;
        const isSciB = b.category === "science" || b.category === "technology" ? 1 : 0;
        return isSciB - isSciA;
      }
      return 0; // For You default
    });

  const getVerdictBadge = (verdict: FactCheckVerdict) => {
    switch (verdict) {
      case "Supported":
        return {
          icon: <CheckCircle size={14} className="text-emerald-400" />,
          bg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
        };
      case "False / Contradicted":
        return {
          icon: <XCircle size={14} className="text-red-400" />,
          bg: "bg-red-500/15 border-red-500/30 text-red-400",
        };
      case "Misleading / Missing Context":
        return {
          icon: <AlertTriangle size={14} className="text-amber-400" />,
          bg: "bg-amber-500/15 border-amber-500/30 text-amber-400",
        };
      case "Unverified / Insufficient Evidence":
        return {
          icon: <HelpCircle size={14} className="text-sky-400" />,
          bg: "bg-sky-500/15 border-sky-500/30 text-sky-400",
        };
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Search & Submit Quick Banner */}
      <div
        className="p-4 md:p-6 rounded-2xl border backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4"
        style={{
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          boxShadow: `0 8px 30px -10px ${theme.colors.primaryGlow}`,
        }}
      >
        <div className="relative flex-1 w-full">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: theme.colors.textMuted }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search claims, scientific topics, authors or hashtags..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all focus:outline-none"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs opacity-70 hover:opacity-100"
              style={{ color: theme.colors.textMuted }}
            >
              Clear
            </button>
          )}
        </div>

        <button
          onClick={onOpenSubmit}
          className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-transform active:scale-95 shadow-md cursor-pointer flex-shrink-0"
          style={{
            backgroundColor: theme.colors.primary,
            color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
          }}
        >
          <PlusCircle size={16} />
          <span>Submit Link or Claim</span>
        </button>
      </div>

      {/* Algorithm Mode Switcher Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl border"
          style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
        >
          <button
            onClick={() => setSortMode("for_you")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              sortMode === "for_you" ? "shadow-sm" : ""
            }`}
            style={{
              backgroundColor: sortMode === "for_you" ? theme.colors.primary : "transparent",
              color: sortMode === "for_you" ? (theme.id === "light" ? "#FFFFFF" : "#0B0E17") : theme.colors.textMuted,
            }}
          >
            <Sparkles size={13} />
            <span>For You</span>
          </button>

          <button
            onClick={() => setSortMode("highest_trust")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              sortMode === "highest_trust" ? "shadow-sm" : ""
            }`}
            style={{
              backgroundColor: sortMode === "highest_trust" ? theme.colors.primary : "transparent",
              color: sortMode === "highest_trust" ? (theme.id === "light" ? "#FFFFFF" : "#0B0E17") : theme.colors.textMuted,
            }}
          >
            <ShieldCheck size={13} />
            <span>Highest Trust</span>
          </button>

          <button
            onClick={() => setSortMode("latest")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              sortMode === "latest" ? "shadow-sm" : ""
            }`}
            style={{
              backgroundColor: sortMode === "latest" ? theme.colors.primary : "transparent",
              color: sortMode === "latest" ? (theme.id === "light" ? "#FFFFFF" : "#0B0E17") : theme.colors.textMuted,
            }}
          >
            <Clock size={13} />
            <span>Latest</span>
          </button>

          <button
            onClick={() => setSortMode("sci_tech")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              sortMode === "sci_tech" ? "shadow-sm" : ""
            }`}
            style={{
              backgroundColor: sortMode === "sci_tech" ? theme.colors.primary : "transparent",
              color: sortMode === "sci_tech" ? (theme.id === "light" ? "#FFFFFF" : "#0B0E17") : theme.colors.textMuted,
            }}
          >
            <FlaskConical size={13} />
            <span>Sci & Tech</span>
          </button>
        </div>

        {hiddenIds.length > 0 && (
          <button
            onClick={() => setHiddenIds([])}
            className="text-xs underline cursor-pointer"
            style={{ color: theme.colors.primary }}
          >
            Unhide all ({hiddenIds.length} hidden)
          </button>
        )}
      </div>

      {/* Horizontal Category Scroll Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap transition cursor-pointer"
              style={{
                backgroundColor: isSelected ? theme.colors.primary + "20" : theme.colors.surface,
                borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                color: isSelected ? theme.colors.primary : theme.colors.textMuted,
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Post List */}
      <div className="space-y-5">
        {filteredPosts.map((post) => {
          const isLiked = !!likedPosts[post.id];
          const isSaved = !!savedPosts[post.id];
          const verdictInfo = getVerdictBadge(post.trust_status);

          return (
            <article
              key={post.id}
              className="p-5 md:p-6 rounded-2xl border transition-all duration-300 hover:shadow-xl"
              style={{
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              }}
            >
              {/* Author Header */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={post.author_avatar}
                    alt={post.author_name}
                    className="w-10 h-10 rounded-full object-cover border"
                    style={{ borderColor: theme.colors.border }}
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold" style={{ color: theme.colors.text }}>
                        {post.author_name}
                      </span>
                      {post.author_verified && (
                        <CheckCircle size={13} className="text-sky-400 fill-sky-400/20" />
                      )}
                    </div>
                    <span className="text-xs" style={{ color: theme.colors.textMuted }}>
                      {post.author_handle}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wider border"
                    style={{
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      color: theme.colors.textMuted,
                    }}
                  >
                    #{post.category}
                  </span>
                  <button
                    onClick={() => handleHide(post.id)}
                    className="p-1.5 rounded-lg border text-xs opacity-60 hover:opacity-100 transition cursor-pointer"
                    style={{
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      color: theme.colors.textMuted,
                    }}
                    title="Hide Post"
                  >
                    <EyeOff size={13} />
                  </button>
                </div>
              </div>

              {/* Post Content */}
              <p className="text-sm md:text-base leading-relaxed mb-4" style={{ color: theme.colors.text }}>
                {post.content}
              </p>

              {/* Optional Post Image */}
              {post.image_url && (
                <div className="relative mb-4 rounded-xl overflow-hidden border"
                  style={{ borderColor: theme.colors.border }}
                >
                  <img
                    src={post.image_url}
                    alt="Post visual evidence"
                    className="w-full max-h-96 object-cover"
                    loading="lazy"
                  />
                  {post.image_verified && (
                    <span className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-900/80 backdrop-blur-md text-emerald-400 border border-emerald-500/30">
                      <ShieldCheck size={12} />
                      <span>Visual Authenticity Checked</span>
                    </span>
                  )}
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono"
                    style={{ color: theme.colors.primary }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Trust Status & Audit Box */}
              <div
                className="p-3.5 rounded-xl border mb-4 space-y-2"
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold border ${verdictInfo.bg}`}>
                      {verdictInfo.icon}
                      {post.trust_status}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold"
                    style={{
                      color:
                        post.trust_score.score >= 75
                          ? theme.colors.trustHigh
                          : post.trust_score.score >= 40
                          ? theme.colors.trustMedium
                          : theme.colors.trustLow,
                    }}
                  >
                    <span>Trust Score: {post.trust_score.score}/100</span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: theme.colors.textMuted }}>
                  {post.trust_score.reasoning}
                </p>

                {post.trust_score.flags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {post.trust_score.flags.map((flag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded border"
                        style={{
                          backgroundColor: theme.colors.bg,
                          borderColor: theme.colors.border,
                          color: theme.colors.textMuted,
                        }}
                      >
                        • {flag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: theme.colors.border }}>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(post.id)}
                    className="flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer"
                    style={{ color: isLiked ? "#EF4444" : theme.colors.textMuted }}
                  >
                    <Heart size={16} className={isLiked ? "fill-red-500 text-red-500" : ""} />
                    <span>{post.likes_count}</span>
                  </button>

                  <button
                    onClick={() => handleSave(post.id)}
                    className="flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer"
                    style={{ color: isSaved ? theme.colors.primary : theme.colors.textMuted }}
                  >
                    <Bookmark size={16} className={isSaved ? "fill-current" : ""} />
                    <span>{isSaved ? "Saved" : "Save"}</span>
                  </button>

                  <button
                    onClick={() => handleShare(post)}
                    className="flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer"
                    style={{ color: theme.colors.textMuted }}
                  >
                    <Share2 size={16} />
                    <span>{post.shares_count}</span>
                  </button>
                </div>

                <button
                  onClick={() => onVerifyClaim(post.content)}
                  className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.primary + "60",
                    color: theme.colors.primary,
                  }}
                >
                  <span>Verify Claim ⚡</span>
                  <ExternalLink size={12} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
