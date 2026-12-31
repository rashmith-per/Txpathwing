import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { apiRequest } from "../shared/apiClient.js";
import { getUser, signOut } from "../shared/session.js";
import { PasswordChange } from "../shared/password/PasswordChange.jsx";

/** Shows a page only to one role. The server checks every request as well. */
export default function RequireRole({ role, children }) {
  const [user, setUser] = useState(getUser);
  const allowed = user?.role === role;

  // A deactivated account is signed out here, even on a page that loads no data.
  useEffect(() => {
    if (allowed) apiRequest("/auth/me/").catch(() => {});
  }, [allowed]);

  if (!allowed) return <Navigate to="/login" replace />;

  // The emailed password is replaced before anything else; the server refuses other requests until then.
  if (user.must_change_password) {
    return (
      <div className="password-gate">
        <div className="password-popup" role="dialog" aria-modal="true" aria-labelledby="password-title">
          <h2 id="password-title">Change your password</h2>
          <p>Replace the password from your email with one of your own.</p>
          <PasswordChange onDone={setUser} />
          <button type="button" className="password-signout" onClick={signOut}>Sign out</button>
        </div>
      </div>
    );
  }
  return children;
}

export const guarded = (role, Page) =>
  function Guarded() {
    return (
      <RequireRole role={role}>
        <Page />
      </RequireRole>
    );
  };
