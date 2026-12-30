/** Blog posts written by students, read from the database. */
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../apiClient.js";
import aiImage from "../../../assets/images/blog_prompt_engineering.jpg";
import webImage from "../../../assets/images/blog_nextjs14.jpg";
import dataImage from "../../../assets/images/blog_productivity_habits.jpg";
import cloudImage from "../../../assets/images/blog1.png";
import careerImage from "../../../assets/images/blog_interview_success.jpg";
import { BLOG_CATEGORIES } from "./categories.js";

const REFRESH_MS = 10000;
/** A cover picture for each category, in the order of BLOG_CATEGORIES. Posts carry no upload of their own. */
const COVERS = [aiImage, webImage, dataImage, cloudImage, careerImage, careerImage];
const WORDS_PER_MINUTE = 200;

/** API post -> the shape the article card and reader render. */
export const toPost = (row) => ({
  id: row.id,
  title: row.title,
  category: row.category,
  type: row.kind === "story" ? "Story" : "Blog",
  badge: row.kind === "story" ? `Story · ${row.category}` : row.category,
  description: row.summary,
  content: row.content,
  author: row.author_name,
  date: new Date(row.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
  readTime: `${Math.max(1, Math.round(row.content.split(/\s+/).length / WORDS_PER_MINUTE))} min read`,
  image: COVERS[BLOG_CATEGORIES.indexOf(row.category)],
});

/** Re-read every few seconds, so a new post appears without reloading. `posts` is null until the first answer. */
export function useLivePosts(path = "/blogs/") {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(
    () =>
      apiRequest(path)
        .then((rows) => {
          setPosts(rows.map(toPost));
          setError("");
        })
        .catch((failure) => setError(failure.message)),
    [path],
  );

  useEffect(() => {
    reload();
    const timer = setInterval(reload, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  return { posts, error, reload };
}

export const publishPost = (post) => apiRequest("/student/blogs/", { method: "POST", body: post });
export const deleteOwnPost = (id) => apiRequest(`/student/blogs/${id}/`, { method: "DELETE" });
export const removePost = (id) => apiRequest(`/blogs/${id}/`, { method: "DELETE" });
