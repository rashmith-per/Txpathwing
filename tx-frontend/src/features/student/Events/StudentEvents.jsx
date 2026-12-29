import React, { useState } from "react";
import { apiRequest } from "../../../shared/apiClient.js";
import { useAuth } from "../../../shared/authContext.jsx";
import EventsView from "../../../shared/events/EventsView.jsx";
import "./StudentEvents.css";

/** The portal's events. Accounts made before sign-up asked for a college can add it here. */
export default function StudentEvents() {
  const { profile } = useAuth();
  const [college, setCollege] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const save = async (event) => {
    event.preventDefault();
    try {
      await apiRequest("/auth/me/", { method: "PATCH", body: { college } });
      setSaved(true);
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <div className="student-events">
      {!profile?.college && !saved && (
        <form className="college-prompt" onSubmit={save}>
          <label htmlFor="college">Add your college or organization to see its events. It can be set only once.</label>
          <input id="college" value={college} onChange={(e) => setCollege(e.target.value)} maxLength={150} required minLength={2} />
          <button type="submit">Save</button>
          {error && <span role="alert">{error}</span>}
        </form>
      )}
      <EventsView key={saved ? "saved" : "first"} path="/student/events/" />
    </div>
  );
}
