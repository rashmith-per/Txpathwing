import { useState } from "react";
import { apiRequest } from "../../../../shared/apiClient.js";
import { FIELD_RULES } from "../../../../shared/fieldRules";
import "./Partner.css";

const LOGO_LIMIT = 2 * 1024 * 1024;

/** A college or company asks to join. The super admin approves it and the login details are emailed. */
export default function Partner() {
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    if (body.get("logo").size > LOGO_LIMIT) return setError("The logo must be 2 MB or smaller.");
    setBusy(true);
    setError("");
    try {
      await apiRequest("/organizations/join/", { method: "POST", body });
      setSentTo(body.get("email"));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <main className="partner">
        <div className="partner-card" role="status">
          <h1>Request received</h1>
          <p>Once it is approved, your admin ID, username and password will be emailed to <strong>{sentTo}</strong>.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="partner">
      <form className="partner-card" onSubmit={submit}>
        <h1>Register your organization</h1>
        <p>For colleges and companies. The email you give here becomes your admin username.</p>
        <label>
          Organization name
          <input name="name" required {...FIELD_RULES.orgName} />
        </label>
        <label>
          Email address
          <input name="email" type="email" required {...FIELD_RULES.email} />
        </label>
        <label>
          Phone number
          <input name="phone" type="tel" required {...FIELD_RULES.phone} />
        </label>
        <label>
          Logo (PNG, JPG or WEBP, up to 2 MB)
          <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" required />
        </label>
        {error && <p className="partner-error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? "Sending..." : "Send request"}</button>
      </form>
    </main>
  );
}
