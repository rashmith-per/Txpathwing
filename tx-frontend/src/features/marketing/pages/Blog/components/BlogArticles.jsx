import { AnimatePresence } from "framer-motion";
import { BlogArticleCard } from "./BlogArticleCard";
import { useArticleReader } from "./useArticleReader";

/** A grid of article cards and the reader that opens when one is picked. */
export function BlogArticles({ posts }) {
  const { open, bookmarkedIds, copiedId, toggleBookmark, handleShare, reader } = useArticleReader(posts);

  return (
    <>
      <div className="blog-articles-grid">
        <AnimatePresence mode="popLayout">
          {posts.map((post, index) => (
            <BlogArticleCard
              key={post.id}
              post={post}
              index={index}
              onSelect={open}
              bookmarked={bookmarkedIds.includes(post.id)}
              onToggleBookmark={toggleBookmark}
              isCopied={copiedId === post.id}
              onShare={handleShare}
            />
          ))}
        </AnimatePresence>
      </div>
      {reader}
    </>
  );
}
