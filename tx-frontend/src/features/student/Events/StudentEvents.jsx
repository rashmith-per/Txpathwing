import React from "react";
import EventsView from "../../../shared/events/EventsView.jsx";
import "./StudentEvents.css";

/** The portal's events. */
export default function StudentEvents() {
  return (
    <div className="student-events">
      <EventsView />
    </div>
  );
}
