import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { apiRequest } from "../../../shared/apiClient.js";
import { Badge } from "../common/Badge";
import { onDay } from "../common/ApplicantsTable";

const REFRESH_MS = 10000;
const COLUMNS = ["Name", "Mobile", "College", "Passout", "Course", "Mode", "Demo date", "Source", "Received"];

/** "Get Quote" requests from the website. */
export function Enquiries({ setNotice }) {
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const load = () =>
      apiRequest("/enquiries/all/")
        .then(setRows)
        .catch((error) => setNotice(`Could not load enquiries. ${error.message}`));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [setNotice]);

  const query = search.trim().toLowerCase();
  const shown = (rows ?? []).filter((row) =>
    `${row.full_name} ${row.email} ${row.mobile_number} ${row.college_name} ${row.interested_course}`
      .toLowerCase()
      .includes(query),
  );

  return (
    <section className="card">
      <div className="table-heading">
        <div className="heading-left">
          <h2>Enquiries</h2>
          <Badge>{shown.length} shown</Badge>
        </div>
      </div>

      <div className="filter-toolbar">
        <div className="search-field">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, mobile, college or course..." />
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {COLUMNS.map((label) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id}>
                <td>
                  <strong>{row.full_name}</strong>
                  <small className="row-sub font-mono">{row.email}</small>
                </td>
                <td>{row.mobile_number}</td>
                <td>{row.college_name}</td>
                <td>{row.graduation_year}</td>
                <td>{row.interested_course}</td>
                <td>{row.training_mode}</td>
                <td>{row.preferred_demo_date ?? "—"}</td>
                <td>{[row.source, row.campaign].filter(Boolean).join(" · ")}</td>
                <td>{onDay(row.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {shown.length === 0 && (
        <div className="empty">
          <p>{rows === null ? "Loading enquiries..." : "No enquiries yet."}</p>
        </div>
      )}
    </section>
  );
}
