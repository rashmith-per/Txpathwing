import { NONE, NOT_CONNECTED } from "../../../shared/offline.js";
import { Badge } from "../common/Badge";

/** Students who applied for an opening, newest first. */
export function Applications() {
  const rows = NONE;
  const error = "";
  const download = () => window.alert(NOT_CONNECTED);

  return (
    <section className="card applications-card">
      <div className="table-heading">
        <div className="heading-left">
          <h2>Applications</h2>
          <Badge>{rows?.length ?? 0} received</Badge>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Job</th>
              <th>Phone</th>
              <th>College</th>
              <th>Applied</th>
              <th>Resume</th>
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((row) => (
              <tr key={row.id}>
                <td>
                  <strong>{row.full_name}</strong>
                  <small className="row-sub">{row.email}</small>
                </td>
                <td>{row.job_title}</td>
                <td>{row.phone}</td>
                <td>{row.college}</td>
                <td>{new Date(row.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</td>
                <td>
                  {row.resume_name ? (
                    <button type="button" onClick={() => download(row)}>Download</button>
                  ) : (
                    "Not attached"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {error && rows && <p role="alert">{error}</p>}

      {!rows?.length && (
        <div className="empty">
          <p>{rows ? "No applications yet." : error || "Loading applications..."}</p>
        </div>
      )}
    </section>
  );
}
