import React from "react";

/** A page whose data has no source yet. */
export function EmptyModule({ icon: Icon, title, message }) {
  return (
    <div>
      <div className="module-header-row">
        <div>
          <div className="breadcrumb-nav">
            <span>TX Pathwing</span> / <span>Instructor</span> / <strong className="current">{title}</strong>
          </div>
          <h1 className="module-title">{title}</h1>
        </div>
      </div>
      <div className="card inst-empty-module">
        <Icon size={32} />
        <p>{message}</p>
      </div>
    </div>
  );
}
