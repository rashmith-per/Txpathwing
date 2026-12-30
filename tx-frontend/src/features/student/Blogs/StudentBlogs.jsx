import { useState } from "react";
import { BLOG_CATEGORIES } from "../../../shared/blogs/categories.js";
import { deleteOwnPost, publishPost, useLivePosts } from "../../../shared/blogs/blogsApi.js";
import { BlogArticles } from "../../marketing/pages/Blog/components/BlogArticles";
import "./StudentBlogs.css";

/** What a student can add, and the words the form uses for it. */
const KINDS = {
  blog: { button: "Add blog", heading: "Write a blog", body: "Your blog" },
  story: { button: "Add story", heading: "Share your story", body: "Your story" },
};
const EMPTY = { kind: "blog", title: "", category: BLOG_CATEGORIES[0], summary: "", content: "" };

/** Students write blogs and stories here; everything published by students is listed underneath. */
export default function StudentBlogs() {
  const mine = useLivePosts("/student/blogs/");
  const everyone = useLivePosts();
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState({ text: "", failed: false });

  const field = (name) => ({
    id: `blog-${name}`,
    value: form[name],
    required: true,
    onChange: (event) => setForm((previous) => ({ ...previous, [name]: event.target.value })),
  });
  const refresh = () => Promise.all([mine.reload(), everyone.reload()]);

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setMessage({ text: "", failed: false });
    try {
      await publishPost(form);
      setForm({ ...EMPTY, kind: form.kind });
      setMessage({ text: `${KINDS[form.kind].body} is published and visible on the website.`, failed: false });
      await refresh();
    } catch (error) {
      setMessage({ text: error.message, failed: true });
    }
    setSending(false);
  };

  const remove = async (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    try {
      await deleteOwnPost(post.id);
      await refresh();
    } catch (error) {
      setMessage({ text: error.message, failed: true });
    }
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

        {message.text && (
          <p className={message.failed ? "student-blogs-error" : "student-blogs-done"} role="status">
            {message.text}
          </p>
        )}
        <button type="submit" disabled={sending}>{sending ? "Publishing..." : "Publish"}</button>
      </form>

      {mine.posts?.length > 0 && (
        <section className="student-blogs-card">
          <h2>My blogs and stories</h2>
          <ul>
            {mine.posts.map((post) => (
              <li key={post.id}>
                <div>
                  <strong>{post.title}</strong>
                  <small>{post.type} · {post.category} · {post.date}</small>
                </div>
                <button type="button" onClick={() => remove(post)}>Delete</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2>Student blogs and stories</h2>
      {everyone.posts?.length ? (
        <BlogArticles posts={everyone.posts} />
      ) : (
        <p>{everyone.posts ? "Nothing here yet. Add the first one." : everyone.error || "Loading..."}</p>
      )}
    </div>
  );
}
