import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useLivePosts } from "../../../../shared/blogs/blogsApi.js";
import { useArticleReader } from "./components/useArticleReader";
import "./BlogStories.css";

/** How many of the newest posts the slider goes through, and how many it shows at once. */
const LATEST = 12;
const SHOWN = 3;

const initials = (name) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");

/** Students' blogs and stories, read from the database. Hidden until there is one. */
const BlogStories = () => {
  const [startIndex, setStartIndex] = useState(0);
  const { posts } = useLivePosts();
  const stories = (posts ?? []).slice(0, LATEST);
  const { open, reader } = useArticleReader(stories);

  if (!stories.length) return null;

  const lastStart = Math.max(0, stories.length - SHOWN);
  const first = Math.min(startIndex, lastStart); // a post may have been removed since
  const handlePrevious = () => setStartIndex(first === 0 ? lastStart : first - 1);
  const handleNext = () => setStartIndex(first >= lastStart ? 0 : first + 1);
  const visibleStories = stories.slice(first, first + SHOWN);
  const openWithKeyboard = (story) => (event) => {
    if (event.key === "Enter") open(story);
  };

  return (
    <section className="stories-section">
      <div className="stories-container">

        {/* Section heading */}
        <div className="stories-heading">

          <div className="heading-copy">
            <div className="section-label">
             
            </div>

            <h2>
              Stories That
              <span> Inspire.</span>
            </h2>

            <p>
              Blogs and stories written by our students.
            </p>
          </div>

          <div className="stories-controls">
            <button
              type="button"
              onClick={handlePrevious}
              className="story-control"
              aria-label="Previous stories"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="story-control"
              aria-label="Next stories"
            >
              <ChevronRight size={18} />
            </button>
          </div>

        </div>

        {/* Story cards */}
        <div className="stories-list">
          {visibleStories.map((story) => (
            <article
              key={story.id}
              className="story-card"
              tabIndex={0}
              onClick={() => open(story)}
              onKeyDown={openWithKeyboard(story)}
              style={{ cursor: "pointer" }}
            >

              <div className="story-top">
                <div className="quote-mark">
                  <Quote size={22} />
                </div>

                <div className="story-avatar">
                  {initials(story.author)}
                </div>
              </div>

              <p className="story-message">
                “{story.description}”
              </p>

              <div className="story-footer">
                <div className="story-person">
                  <h3>{story.author}</h3>
                  <span>{story.type} · {story.title}</span>
                </div>

                <div className="story-line" />
              </div>

            </article>
          ))}
        </div>

        {/* Slider indicator */}
        <div className="stories-indicator">
          {stories.slice(0, lastStart + 1).map((_, index) => (
            <span
              key={index}
              className={`indicator-dot ${
                index === first ? "active" : ""
              }`}
            />
          ))}
        </div>

      </div>
      {reader}
    </section>
  );
};

export default BlogStories;
