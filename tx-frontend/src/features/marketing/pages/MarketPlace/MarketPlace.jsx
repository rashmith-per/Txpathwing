import React, { useMemo, useState } from "react";
import { useAuth } from "../../../../shared/authContext.jsx";
import { useNavigate } from "react-router-dom";
import { Clock, Calendar, Users } from "lucide-react";

import "./MarketPlace.css";
import MarketHeroSec from "./MarketHeroSec";
import { usePublicCourses } from "../../../../shared/courses/publicCourses.js";
import { COURSE_CATEGORIES } from "../../../../shared/courses/courseCategories.js";
import Login from "../../../auth/components/Login/Login";


export default function Marketplace() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, error } = usePublicCourses();
  const [activeCategory, setActiveCategory] = useState("All");

  const [loginOpen, setLoginOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const filtered = useMemo(
    () => (data ?? []).filter((course) => activeCategory === "All" || course.category === activeCategory),
    [data, activeCategory],
  );

  const handleCourseClick = (course) => {
    const coursePath = `/course/${course.id}`;
    if (user) {
      navigate(coursePath);
    } else {
      setSelectedCourse(coursePath);
      setLoginOpen(true);
    }
  };

  const handleAddToCart = (event, course) => {
    event.stopPropagation();

    try {
      const existingCart = JSON.parse(
        localStorage.getItem("cart") || "[]"
      );

      const cart = Array.isArray(existingCart)
        ? existingCart
        : [];

      const alreadyInCart = cart.some(
        (item) => item.id === course.id
      );

      if (!alreadyInCart) {
        const updatedCart = [...cart, course];

        localStorage.setItem(
          "cart",
          JSON.stringify(updatedCart)
        );

        window.dispatchEvent(
          new Event("cartUpdated")
        );
      }

    } catch (error) {
      localStorage.setItem(
        "cart",
        JSON.stringify([course])
      );

      window.dispatchEvent(
        new Event("cartUpdated")
      );

      navigate("/cart");
    }
  };

  return (
    <div className="mp-page">
      <Login
        isOpen={loginOpen}
        initialView="signup"
        onClose={() => setLoginOpen(false)}
        onLoginSuccess={() => {
          setLoginOpen(false);

          if (selectedCourse) {
            navigate(selectedCourse);
          }
        }}
      />

      <div className="mp-container">
        <MarketHeroSec />

        <section className="mp-hero">
          <div className="mp-hero-accent">
            EXPLORE • LEARN • BUILD
          </div>

          <h1>
            Buy a course, a practice set,
            <br />
            or a whole cohort seat
          </h1>

          <p>
            Instructors publish; Pathwing reviews, hosts under DRM,
            collects payment,
            <br />
            splits revenue and raises the GST invoice.
          </p>
        </section>

        <div className="marketplace-layout">
          <aside className="mp-sidebar">
            <div className="sidebar-title">
              FILTER CATEGORIES
            </div>

            <div className="category-list">
              {["All", ...COURSE_CATEGORIES].map((category) => (
                <button
                  key={category}
                  type="button"
                  className={
                    activeCategory === category
                      ? "category-button active"
                      : "category-button"
                  }
                  onClick={() =>
                    setActiveCategory(category)
                  }
                >
                  {category}
                </button>
              ))}
            </div>
          </aside>

          <main className="mp-course-area">
            <div className="course-results-header">
              <div className="course-results">
                <span className="results-count">
                  {filtered.length}
                </span>

                <span className="results-text">
                  courses available
                </span>
              </div>
            </div>

            <div className="mp-course-grid">
              {filtered.map((course) => (
                <article
                  key={course.id}
                  className="market-course-card"
                  onClick={() =>
                    handleCourseClick(course)
                  }
                >
                  <div className="course-image-wrapper">
                    <div className="course-image course-image-placeholder">{course.title}</div>
                  </div>

                  <div className="course-card-content">
                    <div className="course-category">
                      {course.category}
                    </div>

                    <h2 className="market-course-title">
                      {course.title}
                    </h2>

                    <div className="course-meta">
                      {course.duration && (
                        <div className="course-meta-row">
                          <Clock size={16} className="course-meta-icon" />
                          <span>Duration: {course.duration}</span>
                        </div>
                      )}
                      {course.instructor && (
                        <div className="course-meta-row">
                          <Users size={16} className="course-meta-icon" />
                          <span>{course.instructor}</span>
                        </div>
                      )}
                      {course.level && (
                        <div className="course-meta-row">
                          <Calendar size={16} className="course-meta-icon" />
                          <span>{course.level} · {course.status}</span>
                        </div>
                      )}
                    </div>

                    <div className="market-price">
                      <span className="current-price">
                        {course.price}
                      </span>
                    </div>

                    <div className="course-actions">
                      <button
                        type="button"
                        className="enroll-button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleCourseClick(course);
                        }}
                      >
                        View Details
                      </button>

                      <button
                        type="button"
                        className="cart-button"
                        aria-label={`Add ${course.title} to cart`}
                        onClick={(event) =>
                          handleAddToCart(
                            event,
                            course
                          )
                        }
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="empty-courses">
                <div className="empty-icon">
                  🔎
                </div>

                <h3>
                  No courses found
                </h3>

                <p>
                  {error || (data === null ? "Loading courses..." : "No courses have been published here yet.")}
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}