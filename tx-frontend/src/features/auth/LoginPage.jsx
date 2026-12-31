import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../../shared/apiClient.js";
import { getUser, HOMES, startSession } from "../../shared/session.js";
import "./LoginPage.css";

const ROLES = [
  ["admin", "Organization Admin"],
  ["instructor", "Instructor"],
  ["student", "Student"],
];

/** Accounts are created for people, so there is no sign-up here. */
export default function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const signedIn = HOMES[getUser()?.role];
  if (signedIn) return <Navigate to={signedIn} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { username, password } = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const session = await apiRequest("/auth/login/", { method: "POST", body: { username, password, role } });
      startSession(session);
      navigate(HOMES[session.user.role], { replace: true });
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  };

  return (
    <main className="signin">
      <form className="signin-card" onSubmit={submit}>
        <h1>Login</h1>
        <div className="signin-tabs" role="group" aria-label="Sign in as">
          {ROLES.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={role === value} onClick={() => { setRole(value); setError(""); }}>
              {label}
            </button>
          ))}
        </div>
        <label>
          Email or ID
          <input name="username" autoComplete="username" required maxLength={254} />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required maxLength={128} />
        </label>
        {error && <p className="signin-error" role="alert">{error}</p>}
        <button type="submit" className="signin-submit" disabled={busy}>{busy ? "Logging in..." : "Login"}</button>
        <p className="signin-note">
          Your login details arrive by email. <Link to="/partner">Register your organization</Link>
        </p>
      </form>
    </main>
  );
}
