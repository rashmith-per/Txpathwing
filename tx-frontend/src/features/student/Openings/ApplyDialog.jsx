import { useState } from "react";
import { applyForOpening } from "../../../shared/openings/openingsApi.js";
import "./ApplyDialog.css";

const RESUME_LIMIT = 5 * 1024 * 1024;

/** Attach a resume and send the application for one opening. */
export function ApplyDialog({ job, onClose, onApplied }) {
  const [resume, setResume] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const choose = (event) => {
    const file = event.target.files[0] ?? null;
    const tooBig = file && file.size > RESUME_LIMIT;
    setError(tooBig ? "The resume must be 5 MB or smaller." : "");
    setResume(tooBig ? null : file);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      await applyForOpening(job.id, resume);
      onApplied(job);
    } catch (failure) {
      setError(failure.message);
      setSending(false);
    }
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
          <button type="submit" disabled={!resume || sending}>{sending ? "Sending..." : "Send application"}</button>
          <button type="button" className="plain" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
