import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { apiRequest } from "../../../shared/apiClient.js";
import { Badge } from "./Badge";

const REFRESH_MS = 10000;

/**
 * Students who filled in a sign-up form. `columns` are [label, row => text] pairs added after
 * the student's details; `filterBy` names the field offered in the drop-down.
 */
export function ApplicantsTable({ path, title, columns, filterBy, filterLabel, options, searchHint, setNotice }) {
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // Re-read while the page is open, so new sign-ups show up.
  useEffect(() => {
    const load = () =>
      apiRequest(path)
        .then(setRows)
        .catch((error) => setNotice(`Could not load ${title.toLowerCase()}. ${error.message}`));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [path, title, setNotice]);

  const all = [
    ["Mobile", (row) => row.phone],
    ["College", (row) => row.college],
    ["Department", (row) => row.department],
    ["Year", (row) => row.year_of_study],
    ...columns,
  ];
  const query = search.trim().toLowerCase();
  const shown = (rows ?? []).filter(
    (row) =>
      (filter === "All" || row[filterBy] === filter) &&
      `${row.full_name} ${row.email} ${row.college} ${row.event_title ?? row.program}`.toLowerCase().includes(query),
  );

  return (
    <section className="card">
      <div className="table-heading">
        <div className="heading-left">
          <h2>{title}</h2>
          <Badge>{shown.length} shown</Badge>
        </div>
      </div>

      <div className="filter-toolbar">
        <div className="search-field">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={searchHint} />
        </div>
        <div className="filter-group">
          <label htmlFor="applicant-filter">{filterLabel}:</label>
          <select id="applicant-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {["All", ...options].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              {all.map(([label]) => (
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
                {all.map(([label, value]) => (
                  <td key={label}>{value(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {shown.length === 0 && (
        <div className="empty">
          <p>{rows === null ? "Loading..." : "Nothing found."}</p>
        </div>
      )}
    </section>
  );
}

export const onDay = (value) => new Date(value).toLocaleDateString("en-IN");
