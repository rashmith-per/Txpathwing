import { useState } from "react";
import { apiRequest } from "../apiClient.js";
import { startSession } from "../session.js";
import "./PasswordChange.css";

const FIELDS = [
  ["old_password", "Old password", "current-password"],
  ["new_password", "New password", "new-password"],
  ["confirm_password", "Confirm password", "new-password"],
];

/** Old, new and confirm. The server checks them and saves the new password. */
export function PasswordChange({ onDone }) {
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (body.new_password !== body.confirm_password) return setError("The new passwords do not match.");
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const session = await apiRequest("/auth/password/", { method: "POST", body });
      startSession(session); // the old token stops working
      form.reset();
      setSaved(true);
      onDone?.(session.user);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="password-change" onSubmit={submit}>
      {FIELDS.map(([name, label, autoComplete]) => (
        <label key={name}>
          {label}
          <input name={name} type="password" autoComplete={autoComplete} required maxLength={128} minLength={name === "old_password" ? 1 : 8} />
        </label>
      ))}
      {error && <p className="password-change-error" role="alert">{error}</p>}
      {saved && <p className="password-change-done" role="status">Your password was changed.</p>}
      <button type="submit" disabled={busy}>{busy ? "Saving..." : "Done"}</button>
    </form>
  );
}
