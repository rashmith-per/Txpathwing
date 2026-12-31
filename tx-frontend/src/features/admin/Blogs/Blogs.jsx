import { NONE, NOT_CONNECTED } from "../../../shared/offline.js";
import { Badge } from "../common/Badge";

/** Every post on the website, so an unsuitable one can be taken down. */
export function Blogs({ setNotice }) {
  const posts = NONE;
  const remove = () => setNotice(NOT_CONNECTED);

  return (
    <section className="card">
      <div className="table-heading">
        <div className="heading-left">
          <h2>Blogs &amp; Stories</h2>
          <Badge>{posts.length} published</Badge>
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
            {posts.map((post) => (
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

      {!posts.length && (
        <div className="empty">
          <p>Nothing published yet.</p>
        </div>
      )}
    </section>
  );
}
