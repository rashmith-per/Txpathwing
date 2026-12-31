import React, { useState } from "react";
import { setInstructorPassword } from "../instructorsData";

export function ChangePasswordForm({ instructor, onDone, onCancel }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (password !== confirm) return setError("Passwords do not match.");
    setSaving(true);
    setError("");
    try {
      await setInstructorPassword(instructor.id, password);
      onDone();
    } catch (problem) {
      setError(problem.message);
      setSaving(false);
    }
  }

  const field = { type: visible ? "text" : "password", required: true, minLength: 8, maxLength: 128, autoComplete: "new-password" };

  return (
    <div className="detail-section">
      <h3>Change Password</h3>
      <form className="form-grid-2" onSubmit={submit}>
        {error && <p className="form-error span-full" role="alert">{error}</p>}
        <label className="form-field">
          New password
          <input {...field} name="new_password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <label className="form-field">
          Confirm new password
          <input {...field} name="confirm_password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </label>
        <label className="span-full">
          <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} /> Show password
        </label>
        <div className="modal-actions span-full">
          <button type="button" className="secondary btn-sm" onClick={onCancel}>Cancel</button>
          <button type="submit" className="primary btn-sm" disabled={saving}>
            {saving ? "Saving..." : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
}
