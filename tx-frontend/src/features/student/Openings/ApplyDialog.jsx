import { useState } from "react";
import { NOT_CONNECTED } from "../../../shared/offline.js";
import "./ApplyDialog.css";

const RESUME_LIMIT = 5 * 1024 * 1024;

/** Attach a resume and send the application for one opening. */
export function ApplyDialog({ job, onClose }) {
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");

  const choose = (event) => {
    const file = event.target.files[0] ?? null;
    const tooBig = file && file.size > RESUME_LIMIT;
    setError(tooBig ? "The resume must be 5 MB or smaller." : "");
    setResume(tooBig ? null : file);
  };

  const submit = (event) => {
    event.preventDefault();
    setError(NOT_CONNECTED);
  };

  return (
    <div className="apply-overlay" role="dialog" aria-modal="true" aria-labelledby="apply-title">
      <form className="apply-dialog" onSubmit={submit}>
        <h2 id="apply-title">Apply for {job.title}</h2>
        <p>Your name, email, phone and college are sent from your profile.</p>
        <label htmlFor="apply-resume">Resume (PDF, DOC or DOCX, up to 5 MB)</label>
        <input id="apply-resume" type="file" accept=".pdf,.doc,.docx" onChange={choose} required />
        {error && <p className="apply-error" role="alert">{error}</p>}
        <div>
          <button type="submit" disabled={!resume}>Send application</button>
          <button type="button" className="plain" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
