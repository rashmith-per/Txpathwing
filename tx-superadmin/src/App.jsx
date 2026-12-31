import { useCallback, useEffect, useState } from "react";
import { api, getToken, signOut } from "./api.js";
import Login from "./Login.jsx";
import Organizations from "./Organizations.jsx";
import Requests from "./Requests.jsx";

const PATH = "/superadmin/organizations/";
const TABS = ["Requests", "Organizations"];
const REFRESH_MS = 10000;

function Console() {
  const [tab, setTab] = useState(TABS[0]);
  const [rows, setRows] = useState(null);
  const [message, setMessage] = useState({ text: "", failed: false });
  const [busy, setBusy] = useState(false);

  const fail = (error) => setMessage({ text: error.message, failed: true });
  const load = useCallback(() => api(PATH).then(setRows).catch(fail), []);

  // Re-read while open, so new requests from the website show up.
  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const run = async (action, done) => {
    setBusy(true);
    setMessage({ text: "", failed: false });
    try {
      await action();
      setMessage({ text: done, failed: false });
      await load();
      return true;
    } catch (error) {
      fail(error);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const decide = (row, decision) => {
    if (decision === "reject" && !window.confirm(`Reject the request from ${row.name}?`)) return;
    run(
      () => api(`${PATH}${row.id}/${decision}/`, { method: "POST" }),
      decision === "approve" ? `Approved. Login details were emailed to ${row.email}.` : "Request rejected.",
    );
  };
  const addAdmin = (organization, body) =>
    run(() => api(`${PATH}${organization.id}/admins/`, { method: "POST", body }), `Login details were emailed to ${body.email}.`);
  const toggleAdmin = (admin) =>
    run(
      () => api(`/superadmin/admins/${admin.id}/`, { method: "PATCH", body: { is_active: !admin.is_active } }),
      `${admin.full_name} is now ${admin.is_active ? "inactive" : "active"}.`,
    );

  const waiting = (rows ?? []).filter((row) => row.status === "pending");
  const approved = (rows ?? []).filter((row) => row.status === "approved");

  return (
    <div className="console">
      <header>
        <strong>TX Pathwing · Super Admin</strong>
        <nav>
          {TABS.map((name) => (
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>
              {name}
              {name === "Requests" && waiting.length > 0 && <span className="tag">{waiting.length}</span>}
            </button>
          ))}
        </nav>
        <button type="button" className="plain" onClick={signOut}>Sign out</button>
      </header>

      <main>
        {message.text && <p className={message.failed ? "failed" : "done"} role="status">{message.text}</p>}
        {!rows && <p>Loading...</p>}
        {rows && tab === "Requests" && <Requests rows={waiting} busy={busy} onDecide={decide} />}
        {rows && tab === "Organizations" && (
          <Organizations rows={approved} busy={busy} onAddAdmin={addAdmin} onToggleAdmin={toggleAdmin} />
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [signedIn, setSignedIn] = useState(Boolean(getToken()));
  return signedIn ? <Console /> : <Login onSignedIn={() => setSignedIn(true)} />;
}
