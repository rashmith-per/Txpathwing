import { useState } from "react";
import { BlogArticleDetailModal } from "./BlogArticleDetailModal";
import "../Blog.css";

/** Which post is open, saved or just shared, plus the reader to render. */
export function useArticleReader(posts) {
  const [selectedId, setSelectedId] = useState(null);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [copiedId, setCopiedId] = useState(null);

  const toggleBookmark = (id, e) => {
    e?.stopPropagation();
    setBookmarkedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleShare = (post, e) => {
    e?.stopPropagation();
    navigator.clipboard?.writeText(window.location.href);
    setCopiedId(post.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const reader = (
    <BlogArticleDetailModal
      selectedArticle={posts.find((post) => post.id === selectedId) ?? null}
      onClose={() => setSelectedId(null)}
      bookmarkedIds={bookmarkedIds}
      onToggleBookmark={toggleBookmark}
      copiedId={copiedId}
      onShare={handleShare}
    />
  );

  return { open: (post) => setSelectedId(post.id), bookmarkedIds, copiedId, toggleBookmark, handleShare, reader };
}
