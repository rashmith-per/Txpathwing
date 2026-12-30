import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useLivePosts } from "../../../../shared/blogs/blogsApi.js";
import { useArticleReader } from "../Blog/components/useArticleReader";
import "./StudentReviews.css";

/** The stories students have written, read from the database. Hidden until there is one. */
function StudentReviews() {
  const { posts } = useLivePosts();
  const stories = (posts ?? []).filter((post) => post.type === "Story");
  const { open, reader } = useArticleReader(stories);
  const sliderRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateButtons = () => {
    const slider = sliderRef.current;

    if (!slider) return;

    const isAtStart = slider.scrollLeft <= 5;

    const isAtEnd =
      slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 5;

    setCanScrollLeft(!isAtStart);
    setCanScrollRight(!isAtEnd);
  };

  const scrollCards = (direction) => {
    const slider = sliderRef.current;

    if (!slider) return;

    const firstCard = slider.querySelector(".student-review-card");

    if (!firstCard) return;

    const cardWidth = firstCard.offsetWidth;

    const gap = 24;

    const scrollAmount = cardWidth + gap;

    slider.scrollBy({
      left: direction === "right" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    updateButtons();

    const slider = sliderRef.current;

    if (!slider) return;

    slider.addEventListener("scroll", updateButtons);

    window.addEventListener("resize", updateButtons);

    return () => {
      slider.removeEventListener("scroll", updateButtons);

      window.removeEventListener("resize", updateButtons);
    };
  }, [stories.length]); // the slider appears, and grows, as stories arrive

  if (!stories.length) return null;

  const openWithKeyboard = (story) => (event) => {
    if (event.key === "Enter") open(story);
  };

  return (
    <section className="student-reviews-section">
      <div className="student-reviews-header">
        <span className="student-reviews-badge">STUDENT STORIES</span>

        <h2>Trusted by our students</h2>

        <p>
          Real feedback from learners who completed our training and started
          building their careers.
        </p>
      </div>

      <div className="student-reviews-box">
        <div className="reviews-window" ref={sliderRef}>
          <div className="reviews-track">
            {stories.map((story) => (
              <article
                className="student-review-card"
                key={story.id}
                tabIndex={0}
                onClick={() => open(story)}
                onKeyDown={openWithKeyboard(story)}
                style={{ cursor: "pointer" }}
              >
                <Quote className="review-quote-icon" size={28} />

                <div className="review-student-info">
                  <h3>{story.author}</h3>

                  <span>{story.title}</span>
                </div>

                <p className="review-comment">{story.description}</p>

                <Quote className="review-bottom-quote" size={30} />
              </article>
            ))}
          </div>
        </div>

        <div className="reviews-bottom">
          <span className="reviews-bottom-text">
            Real Learners. Real Outcomes.
          </span>

          <div className="review-controls">
            <button
              type="button"
              className="review-control-btn"
              onClick={() => scrollCards("left")}
              disabled={!canScrollLeft}
              aria-label="Previous reviews"
            >
              <ChevronLeft size={21} />
            </button>

            <button
              type="button"
              className="review-control-btn"
              onClick={() => scrollCards("right")}
              disabled={!canScrollRight}
              aria-label="Next reviews"
            >
              <ChevronRight size={21} />
            </button>
          </div>
        </div>
      </div>
      {reader}
    </section>
  );
}

export default StudentReviews;
