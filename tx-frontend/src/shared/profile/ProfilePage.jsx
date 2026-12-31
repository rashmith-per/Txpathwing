import { useState } from "react";
import { NOT_CONNECTED } from "../offline.js";
import { PasswordChange } from "../password/PasswordChange.jsx";
import "./ProfilePage.css";

/**
 * View and edit one's own details and picture.
 * `fields`: { name, label, input (attributes), multiline, locked }
 */
export function ProfilePage({ fields, values = {} }) {
  const [draft, setDraft] = useState(null); // the form while editing, otherwise null
  const [message, setMessage] = useState("");

  const submit = (event) => {
    event.preventDefault();
    setMessage(NOT_CONNECTED);
  };

  const control = ({ name, input, multiline }) => {
    const Tag = multiline ? "textarea" : "input";
    return (
      <Tag
        id={`profile-${name}`}
        value={draft[name] ?? ""}
        onChange={(event) => setDraft((previous) => ({ ...previous, [name]: event.target.value }))}
        {...input}
      />
    );
  };

  return (
    <div className="profile-page">
      <section className="profile-card profile-head">
        <span className="profile-picture">{(values.full_name || "?").charAt(0).toUpperCase()}</span>
        <div>
          <h2>{values.full_name || "Your name"}</h2>
          <div className="profile-actions">
            <button type="button" className="profile-button" onClick={() => setMessage(NOT_CONNECTED)}>Add picture</button>
          </div>
        </div>
      </section>

      {message && <p className="profile-message failed" role="status">{message}</p>}

      <form className="profile-card" onSubmit={submit}>
        <div className="profile-title">
          <h3>My details</h3>
          {!draft && fields.some((field) => !field.locked) && <button type="button" className="profile-button" onClick={() => setDraft(values)}>Edit</button>}
        </div>

        <div className="profile-fields">
          {fields.map((field) => (
            <div key={field.name} className={field.multiline ? "wide" : undefined}>
              <label htmlFor={`profile-${field.name}`}>{field.label}</label>
              {draft && !field.locked ? control(field) : <span>{values[field.name] || "Not added yet"}</span>}
            </div>
          ))}
        </div>

        {draft && (
          <div className="profile-actions">
            <button type="submit" className="profile-button">Save changes</button>
            <button type="button" className="profile-button plain" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        )}
      </form>

      <section className="profile-card">
        <div className="profile-title">
          <h3>Change password</h3>
        </div>
        <PasswordChange />
      </section>
    </div>
  );
}
