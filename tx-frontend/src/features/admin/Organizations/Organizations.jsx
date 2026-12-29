import React, { useEffect, useState } from "react";
import { Building2, CheckCircle2, Search } from "lucide-react";
import { Badge, getStatusTone } from "../common/Badge";
import { DetailField, InlineDetailView } from "../common/DetailSection";
import { Metric } from "../common/Metric";
import { listOrganizations } from "./organizationsApi";

const REFRESH_MS = 10000;

const Logo = ({ row, size = 36 }) =>
  row.logo ? (
    <img src={row.logo} alt="" width={size} height={size} style={{ objectFit: "contain", borderRadius: 8 }} />
  ) : (
    <Building2 size={size * 0.6} />
  );

export function Organizations({ setNotice }) {
  const [rows, setRows] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");

  // Re-read while the page is open, so new registrations show up.
  useEffect(() => {
    const load = () =>
      listOrganizations()
        .then(setRows)
        .catch((error) => setNotice(`Could not load organizations. ${error.message}`));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [setNotice]);

  const all = rows ?? [];
  const query = search.trim().toLowerCase();
  const filtered = all.filter((o) => `${o.name} ${o.contact} ${o.email}`.toLowerCase().includes(query));
  const selected = all.find((o) => o.id === selectedId);

  if (selected) {
    return (
      <InlineDetailView
        title={selected.name}
        subtitle={selected.category}
        status={selected.status}
        id={selected.id}
        onBack={() => setSelectedId(null)}
      >
        {selected.logo && <Logo row={selected} size={96} />}
        <div className="detail-fields-list">
          <DetailField label="Organization / College Name" value={selected.name} />
          <DetailField label="Username" value={selected.contact} />
          <DetailField label="Official Email" value={selected.email} mono />
          <DetailField label="Category" value={selected.category} />
          <DetailField label="Registered On" value={selected.joinedDate} />
        </div>
      </InlineDetailView>
    );
  }

  return (
    <>
      <div className="metrics-grid four">
        <Metric label="ORGANIZATIONS" value={String(all.length)} foot="Registered accounts" icon={Building2} />
        <Metric label="ACTIVE" value={String(all.filter((o) => o.status === "Active").length)} foot="Can sign in" icon={CheckCircle2} />
      </div>

      <section className="card">
        <div className="table-heading">
          <div className="heading-left">
            <h2>Registered Organizations</h2>
            <Badge>{filtered.length} shown</Badge>
          </div>
        </div>

        <div className="filter-toolbar">
          <div className="search-field">
            <Search size={16} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, username or email..." />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {["Organization", "Username", "Category", "Registered", "Status"].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="hoverable-row" onClick={() => setSelectedId(o.id)}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Logo row={o} />
                      <div>
                        <strong>{o.name}</strong>
                        <small className="row-sub font-mono">{o.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{o.contact}</td>
                  <td>{o.category}</td>
                  <td>{o.joinedDate}</td>
                  <td><Badge tone={getStatusTone(o.status)}>{o.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="empty">
            <p>{rows === null ? "Loading organizations..." : "No organizations found."}</p>
          </div>
        )}
      </section>
    </>
  );
}
