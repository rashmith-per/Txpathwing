import React from "react";

/** A page whose data has no source yet. */
export function EmptyModule({ icon: Icon, title, message }) {
  return (
    <section className="card">
      <div className="empty">
        <Icon size={28} />
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
    </section>
  );
}
