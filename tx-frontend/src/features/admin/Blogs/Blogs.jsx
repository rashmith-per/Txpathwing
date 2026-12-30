import { removePost, useLivePosts } from "../../../shared/blogs/blogsApi.js";
import { Badge } from "../common/Badge";

/** Every post on the website, so an unsuitable one can be taken down. */
export function Blogs({ setNotice }) {
  const { posts, error, reload } = useLivePosts();

  const remove = async (post) => {
    if (!window.confirm(`Remove "${post.title}" by ${post.author} from the website?`)) return;
    try {
      await removePost(post.id);
      await reload();
      setNotice(`${post.type} removed.`);
    } catch (failure) {
      setNotice(`Could not remove it. ${failure.message}`);
    }
  };

  return (
    <section className="card">
      <div className="table-heading">
        <div className="heading-left">
          <h2>Blogs &amp; Stories</h2>
          <Badge>{posts?.length ?? 0} published</Badge>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Author</th>
              <th>Category</th>
              <th>Published</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(posts ?? []).map((post) => (
              <tr key={post.id}>
                <td>
                  <strong>{post.title}</strong>
                  <small className="row-sub">{post.description}</small>
                </td>
                <td>{post.type}</td>
                <td>{post.author}</td>
                <td>{post.category}</td>
                <td>{post.date}</td>
                <td>
                  <button type="button" onClick={() => remove(post)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!posts?.length && (
        <div className="empty">
          <p>{posts ? "Nothing published yet." : error || "Loading..."}</p>
        </div>
      )}
    </section>
  );
}
