import { useEffect, useState } from "react";
import { useAuth } from "../authContext.jsx";
import { readProfile, removePhoto, saveProfile, setMyPhoto, uploadPhoto } from "./profileApi.js";
import { shrinkImage } from "./shrinkImage.js";
import "./ProfilePage.css";

const shown = (value) => (value === null || value === "" ? "Not added yet" : value);
const joinedOn = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/**
 * View and edit one's own details and picture.
 * `fields`: { name, label, input (attributes), multiline, number, fixedOnceSet, locked }
 */
export function ProfilePage({ role, fields }) {
  const { user, refreshProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null); // the form while editing, otherwise null
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: "", failed: false });

  const fail = (error) => setMessage({ text: error.message, failed: true });

  useEffect(() => {
    readProfile(role).then(setProfile).catch(fail);
  }, [role]);

  if (!profile) return <p className="profile-page">{message.text || "Loading your profile..."}</p>;

  const run = async (action, done) => {
    setBusy(true);
    setMessage({ text: "", failed: false });
    try {
      const saved = await action();
      setProfile(saved);
      setMyPhoto(user.id, saved.photo);
      setMessage({ text: done, failed: false });
      return true;
    } catch (error) {
      fail(error);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const choosePhoto = (event) => {
    const [file] = event.target.files;
    event.target.value = ""; // so the same file can be chosen again
    if (file) run(async () => uploadPhoto(role, await shrinkImage(file)), "Profile picture saved.");
  };

  const editable = fields.filter((field) => !field.locked);
  const startEditing = () =>
    setDraft(Object.fromEntries(editable.map(({ name }) => [name, profile[name] ?? ""])));

  const submit = async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(
      editable.map(({ name, number }) => [name, number && draft[name] === "" ? null : draft[name]]),
    );
    if (await run(() => saveProfile(role, body), "Your details are saved.")) {
      setDraft(null);
      await refreshProfile();
    }
  };

  const control = ({ name, input, multiline, fixedOnceSet }) => {
    const Tag = multiline ? "textarea" : "input";
    return (
      <Tag
        id={`profile-${name}`}
        value={draft[name]}
        disabled={fixedOnceSet && Boolean(profile[name])}
        onChange={(event) => setDraft((previous) => ({ ...previous, [name]: event.target.value }))}
        {...input}
      />
    );
  };

  return (
    <div className="profile-page">
      <section className="profile-card profile-head">
        {profile.photo ? (
          <img className="profile-picture" src={profile.photo} alt="Your profile" />
        ) : (
          <span className="profile-picture">{(profile.full_name || profile.email).charAt(0).toUpperCase()}</span>
        )}
        <div>
          <h2>{profile.full_name}</h2>
          <p>{profile.email} · Joined {joinedOn(profile.joined)}</p>
          <div className="profile-actions">
            <label className="profile-button">
              {profile.photo ? "Change picture" : "Add picture"}
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto} disabled={busy} hidden />
            </label>
            {profile.photo && (
              <button type="button" className="profile-button plain" disabled={busy} onClick={() => run(() => removePhoto(role), "Picture removed.")}>
                Remove
              </button>
            )}
          </div>
        </div>
      </section>

      {message.text && (
        <p className={message.failed ? "profile-message failed" : "profile-message"} role="status">{message.text}</p>
      )}

      <form className="profile-card" onSubmit={submit}>
        <div className="profile-title">
          <h3>My details</h3>
          {!draft && <button type="button" className="profile-button" onClick={startEditing}>Edit</button>}
        </div>

        <div className="profile-fields">
          {fields.map((field) => (
            <div key={field.name} className={field.multiline ? "wide" : undefined}>
              <label htmlFor={`profile-${field.name}`}>{field.label}</label>
              {draft && !field.locked ? control(field) : <span>{shown(profile[field.name])}</span>}
            </div>
          ))}
        </div>

        {draft && (
          <div className="profile-actions">
            <button type="submit" className="profile-button" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button>
            <button type="button" className="profile-button plain" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        )}
      </form>
    </div>
  );
}
