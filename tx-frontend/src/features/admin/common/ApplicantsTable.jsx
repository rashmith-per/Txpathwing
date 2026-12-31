import { useState } from "react";
import { Search } from "lucide-react";
import { NONE } from "../../../shared/offline.js";
import { Badge } from "./Badge";

/**
 * Students who filled in a sign-up form. `columns` are [label, row => text] pairs added after
 * the student's details; `filterBy` names the field offered in the drop-down.
 */
export function ApplicantsTable({ title, columns, filterBy, filterLabel, options, searchHint }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const all = [
    ["Mobile", (row) => row.phone],
    ["College", (row) => row.college],
    ["Department", (row) => row.department],
    ["Year", (row) => row.year_of_study],
    ...columns,
  ];
  const query = search.trim().toLowerCase();
  const shown = NONE.filter(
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
          <p>Nothing found.</p>
        </div>
      )}
    </section>
  );
}

export const onDay = (value) => new Date(value).toLocaleDateString("en-IN");
