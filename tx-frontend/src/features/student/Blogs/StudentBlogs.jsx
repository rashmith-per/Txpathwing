import { useState } from "react";
import { BLOG_CATEGORIES } from "../../../shared/blogs/categories.js";
import { NOT_CONNECTED } from "../../../shared/offline.js";
import "./StudentBlogs.css";

/** What a student can add, and the words the form uses for it. */
const KINDS = {
  blog: { button: "Add blog", heading: "Write a blog", body: "Your blog" },
  story: { button: "Add story", heading: "Share your story", body: "Your story" },
};
const EMPTY = { kind: "blog", title: "", category: BLOG_CATEGORIES[0], summary: "", content: "" };

/** Students write blogs and stories here. */
export default function StudentBlogs() {
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState("");

  const field = (name) => ({
    id: `blog-${name}`,
    value: form[name],
    required: true,
    onChange: (event) => setForm((previous) => ({ ...previous, [name]: event.target.value })),
  });

  const submit = (event) => {
    event.preventDefault();
    setMessage(NOT_CONNECTED);
  };

  return (
    <div className="student-blogs">
      <form className="student-blogs-card" onSubmit={submit}>
        <div className="student-blogs-kinds" role="group" aria-label="What are you adding?">
          {Object.entries(KINDS).map(([kind, words]) => (
            <button
              key={kind}
              type="button"
              aria-pressed={form.kind === kind}
              onClick={() => setForm((previous) => ({ ...previous, kind }))}
            >
              {words.button}
            </button>
          ))}
        </div>
        <h2>{KINDS[form.kind].heading}</h2>
        <p>Your name is shown with the post. Your email is not.</p>

        <label htmlFor="blog-title">Title</label>
        <input {...field("title")} minLength={5} maxLength={150} />

        <label htmlFor="blog-category">Category</label>
        <select {...field("category")}>
          {BLOG_CATEGORIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>

        <label htmlFor="blog-summary">Short summary</label>
        <input {...field("summary")} minLength={10} maxLength={300} />

        <label htmlFor="blog-content">{KINDS[form.kind].body} (at least 50 characters)</label>
        <textarea {...field("content")} rows={10} minLength={50} maxLength={20000} />

        {message && (
          <p className="student-blogs-error" role="status">{message}</p>
        )}
        <button type="submit">Publish</button>
      </form>

      <h2>Student blogs and stories</h2>
      <p>Nothing here yet.</p>
    </div>
  );
}
