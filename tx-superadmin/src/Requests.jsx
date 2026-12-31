const day = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Organizations that asked to join from the website, waiting for a decision. */
export default function Requests({ rows, busy, onDecide }) {
  if (!rows.length) return <p className="card">No requests are waiting.</p>;

  return rows.map((row) => (
    <article key={row.id} className="card request">
      <img src={row.logo} alt={`${row.name} logo`} />
      <div>
        <h3>{row.name}</h3>
        <p>{row.email} · {row.phone}</p>
        <small>Sent {day(row.created_at)}</small>
      </div>
      <button type="button" disabled={busy} onClick={() => onDecide(row, "approve")}>Approve</button>
      <button type="button" className="plain" disabled={busy} onClick={() => onDecide(row, "reject")}>Reject</button>
    </article>
  ));
}
