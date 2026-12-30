import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Globe,
  BriefcaseBusiness,
  ChartNoAxesCombined,
} from "lucide-react";
import SEO from "../SEO/SEO";
import { categories } from "../SEO/BlogData";
import { BlogArticles } from "./components/BlogArticles";
import { useLivePosts } from "../../../../shared/blogs/blogsApi.js";
import BlogOverview from "./BlogOverview";
import BlogStories from "./BlogStories";
import BlogWriteForUs from "./BlogWriteForUs";
import "./Blog.css";
import { FIELD_RULES, fieldsAreValid } from "../../../../shared/fieldRules";

const Blog = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllArticles, setShowAllArticles] = useState(false);

  const { posts, error } = useLivePosts();

  const filteredPosts = useMemo(() => {
    return (posts ?? []).filter((post) => {
      const matchesCategory =
        activeCategory === "All" ||
        post.category.toLowerCase().includes(activeCategory.toLowerCase());
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.description.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [posts, activeCategory, searchQuery]);

  return (
    <div className="blog-page-container">
      <SEO
        title="Blog & Tech Articles | TX-Pathwing"
        description="Actionable insights, expert tutorials, and career guidance in AI, Web Development, Cloud, and Software Engineering."
      />

      <section className="blog-articles-section">
        <div className="blog-articles-container">
          <div className="blog-articles-header">
            <div>
              <h2 className="blog-section-heading">
                Explore Our <span>Top Articles</span>
              </h2>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="blog-categories-nav"
              >
                <div className="blog-categories-track">
                  {categories.map((cat) => {
                    const IconComponent =
                      cat.name.toLowerCase().includes("ai")
                        ? BrainCircuit
                        : cat.name.toLowerCase().includes("web")
                          ? Globe
                        : cat.name.toLowerCase().includes("career")
                          ? BriefcaseBusiness
                        : cat.name.toLowerCase().includes("data")
                          ? ChartNoAxesCombined
                          : cat.icon;
                    const isActive = activeCategory === cat.id;

                    return (
                      <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`blog-category-btn ${isActive ? "active" : ""}`}
                      >
                        <div className="blog-cat-icon-circle">
                          <IconComponent size={19} />
                        </div>
                        <span className="blog-cat-label">{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              {activeCategory !== "All" && (
                <p className="blog-filter-indicator">
                  Showing results for{" "}
                  <span className="blog-filter-category-name">{activeCategory}</span>
                </p>
              )}
            </div>

            <button
              onClick={() => {
                setShowAllArticles(!showAllArticles);
                if (activeCategory !== "All") setActiveCategory("All");
              }}
              className="blog-view-all-link"
            >
              <span>{showAllArticles ? "Show Top 4" : "View all"}</span>
              <ArrowRight size={18} />
            </button>
          </div>

          <BlogArticles posts={showAllArticles ? filteredPosts : filteredPosts.slice(0, 4)} />

          {filteredPosts.length === 0 && (
            <div className="blog-empty-state">
              <div className="blog-empty-state-icon">
                <BookOpen size={24} />
              </div>
              <h3 className="blog-empty-state-title">
                {posts === null ? (error ? "Could not load articles" : "Loading articles...") : "No articles found"}
              </h3>
              <p className="blog-empty-state-desc">
                {posts?.length ? "Try searching with different keywords or reset your filters." : error || "Articles written by students appear here."}
              </p>
              {posts?.length > 0 && (
                <button
                  onClick={() => {
                    setActiveCategory("All");
                    setSearchQuery("");
                  }}
                  className="blog-empty-state-btn"
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}

          <BlogOverview />
          <BlogStories />
          <BlogWriteForUs />

          <div className="blog-newsletter-card">
            <div className="blog-newsletter-inner">
              <span className="blog-newsletter-badge">
                Stay Updated
              </span>
              <h3 className="blog-newsletter-title">
                Join Our Tech Learning Community
              </h3>
              <p className="blog-newsletter-desc">
                Get the latest articles, tutorials, and career insights delivered to your inbox weekly.
              </p>
              <div className="blog-newsletter-form">
                <input
                  type="email"
                  placeholder="Enter your work email"
                  className="blog-newsletter-input" {...FIELD_RULES.email} required
                />
                <button className="blog-newsletter-btn" onClick={(e) => fieldsAreValid(e.currentTarget.parentElement)}>Subscribe</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Blog;
