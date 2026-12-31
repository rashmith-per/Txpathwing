import React, { useState } from "react";
import "./Users.css";
import { Search, Shield, UserCheck, Users } from "lucide-react";
import { Badge, getStatusTone } from "../common/Badge";
import { DetailField, InlineDetailView } from "../common/DetailSection";
import { Metric } from "../common/Metric";
import { NONE, NOT_CONNECTED } from "../../../shared/offline.js";

export function UsersModule({ setNotice }) {
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All");

  const rows = NONE;
  const count = (test) => String(rows.filter(test).length);
  const query = search.trim().toLowerCase();
  const filtered = rows.filter(
    (u) => (role === "All" || u.role === role) && `${u.name} ${u.email}`.toLowerCase().includes(query),
  );
  const selected = rows.find((u) => u.id === selectedId);

  const toggleStudent = () => setNotice(NOT_CONNECTED);

  if (selected) {
    return (
      <InlineDetailView
        title={selected.name}
        subtitle={selected.role}
        status={selected.status}
        id={selected.id}
        onBack={() => setSelectedId(null)}
        actions={
          selected.role === "Student" && (
            <button type="button" className="secondary btn-sm" onClick={() => toggleStudent(selected)}>
              {selected.status === "Active" ? "Deactivate Account" : "Reactivate Account"}
            </button>
          )
        }
      >
        <div className="detail-fields-list">
          <DetailField label="Email Address" value={selected.email} mono />
          <DetailField label="Phone" value={selected.phone} />
          {selected.role === "Student" ? (
            <>
              <DetailField label="College / Organization" value={selected.college} />
              <DetailField label="Graduation Year" value={selected.graduationYear} />
            </>
          ) : (
            <>
              <DetailField label="Department" value={selected.department} />
              <DetailField label="Designation" value={selected.designation} />
              <DetailField label="Location" value={selected.city} />
            </>
          )}
          <DetailField label="Registered On" value={selected.joinedDate} />
        </div>
      </InlineDetailView>
    );
  }

  return (
    <>
      <div className="metrics-grid five">
        <Metric label="TOTAL USERS" value={String(rows.length)} foot="All accounts below" icon={Users} />
        <Metric label="INSTRUCTORS" value={count((u) => u.role === "Instructor")} foot="Teaching accounts" icon={UserCheck} />
        <Metric label="STUDENTS" value={count((u) => u.role === "Student")} foot="Learner accounts" icon={Users} />
        <Metric label="ADMINS" value={count((u) => u.role === "Admin")} foot="Platform admins" icon={Shield} />
        <Metric label="ACTIVE" value={count((u) => u.status === "Active")} foot="Can sign in" icon={UserCheck} />
      </div>

      <section className="card">
        <div className="table-heading">
          <div className="heading-left">
            <h2>Accounts</h2>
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
              {["All", "Admin", "Instructor", "Student"].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {["User", "Role", "Department / College", "Registered", "Status"].map((label) => (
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
                  <td>{u.role === "Student" ? u.college : u.department}</td>
                  <td>{u.joinedDate}</td>
                  <td><Badge tone={getStatusTone(u.status)}>{u.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="empty">
            <p>{"No accounts found."}</p>
          </div>
        )}
      </section>
    </>
  );
}
