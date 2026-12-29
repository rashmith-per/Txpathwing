import React, { useEffect, useState } from "react";
import "./Users.css";
import { Search, Shield, UserCheck, Users } from "lucide-react";
import { Badge, getStatusTone } from "../common/Badge";
import { DetailField, InlineDetailView } from "../common/DetailSection";
import { Metric } from "../common/Metric";
import { listManagementUsers } from "./usersApi";

const REFRESH_MS = 10000;

export function UsersModule({ setNotice }) {
  const [users, setUsers] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All");

  // Re-read while the page is open, so new and suspended accounts show up.
  useEffect(() => {
    const load = () =>
      listManagementUsers()
        .then(setUsers)
        .catch((error) => setNotice(`Could not load users. ${error.message}`));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [setNotice]);

  const rows = users ?? [];
  const count = (test) => String(rows.filter(test).length);
  const query = search.trim().toLowerCase();
  const filtered = rows.filter(
    (u) => (role === "All" || u.role === role) && `${u.name} ${u.email}`.toLowerCase().includes(query),
  );
  const selected = rows.find((u) => u.id === selectedId);

  if (selected) {
    return (
      <InlineDetailView
        title={selected.name}
        subtitle={selected.role}
        status={selected.status}
        id={selected.id}
        onBack={() => setSelectedId(null)}
      >
        <div className="detail-fields-list">
          <DetailField label="Email Address" value={selected.email} mono />
          <DetailField label="Phone" value={selected.phone} />
          <DetailField label="Department" value={selected.department} />
          <DetailField label="Designation" value={selected.designation} />
          <DetailField label="Location" value={selected.city} />
          <DetailField label="Registered On" value={selected.joinedDate} />
        </div>
      </InlineDetailView>
    );
  }

  return (
    <>
      <div className="metrics-grid four">
        <Metric label="TOTAL USERS" value={String(rows.length)} foot="Management accounts" icon={Users} />
        <Metric label="INSTRUCTORS" value={count((u) => u.role === "Instructor")} foot="Teaching accounts" icon={UserCheck} />
        <Metric label="ADMINS" value={count((u) => u.role === "Admin")} foot="Platform admins" icon={Shield} />
        <Metric label="ACTIVE" value={count((u) => u.status === "Active")} foot="Can sign in" icon={UserCheck} />
      </div>

      <section className="card">
        <div className="table-heading">
          <div className="heading-left">
            <h2>Management Accounts</h2>
            <Badge>{filtered.length} shown</Badge>
          </div>
        </div>

        <div className="filter-toolbar">
          <div className="search-field">
            <Search size={16} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." />
          </div>
          <div className="filter-group">
            <label htmlFor="user-role-filter">Role:</label>
            <select id="user-role-filter" value={role} onChange={(e) => setRole(e.target.value)}>
              {["All", "Admin", "Instructor"].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {["User", "Role", "Department", "Registered", "Status"].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="hoverable-row" onClick={() => setSelectedId(u.id)}>
                  <td>
                    <strong>{u.name}</strong>
                    <small className="row-sub font-mono">{u.email}</small>
                  </td>
                  <td>{u.role}</td>
                  <td>{u.department}</td>
                  <td>{u.joinedDate}</td>
                  <td><Badge tone={getStatusTone(u.status)}>{u.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="empty">
            <p>{users === null ? "Loading users..." : "No accounts found."}</p>
          </div>
        )}
      </section>
    </>
  );
}
