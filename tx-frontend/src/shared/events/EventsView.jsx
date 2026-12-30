import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Events.css";
import { useCatalog } from "../courses/publicCourses.js";
import { TYPE_FILTERS, toCards } from "./eventCards.js";


export default function EventsView({ path }) {
  const [typeFilter, setTypeFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState(null);
  const [flippedEvent, setFlippedEvent] = useState(null);
  const naavigate = useNavigate();
  const { data, error } = useCatalog(path, toCards);

  const filteredEvents = (data ?? []).filter((event) => {
    const matchesType =
      typeFilter === "all" || event.type === typeFilter;

    const matchesMode =
      !modeFilter || event.modes.includes(modeFilter);

    return matchesType && matchesMode;
  });

  return (
    <div className="events-page">

      <div className="events-heading">
        <h1>Events</h1>
        <p>
          Learn. Build. Compete. Real events, real skills, real rewards.
        </p>
      </div>

      <div className="event-filters">
        {TYPE_FILTERS.map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTypeFilter(value)}
            className={typeFilter === value ? "selected" : ""}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="online-offline">
        <button
          onClick={() => setModeFilter("online")}
          className={modeFilter === "online" ? "selected" : ""}
        >
          Online
        </button>

        <button
          onClick={() => setModeFilter("offline")}
          className={modeFilter === "offline" ? "selected" : ""}
        >
          Offline
        </button>

        {modeFilter && (
          <button
            className="clear-mode"
            onClick={() => setModeFilter(null)}
          >
            Clear
          </button>
        )}
      </div>

      <div className="event-list">
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event, index) => (
            <div
              key={event.id}
              className={`event-card-container ${
                flippedEvent === event.id ? "flipped" : ""
              }`}
              style={{
                animationDelay: `${index * 0.08}s`,
              }}
            >
              <div className="event-card-inner">

                <div className="event-card-front">

                  <div className="event-image">
                    <img
                      src={event.img}
                      alt={event.title}
                    />

                    <div className="event-type">
                      {event.badge}
                    </div>

                    <div className="event-date">
                      {event.date || "To be announced"}
                    </div>
                  </div>

                  <div className="event-details">

                    <h3>{event.title}</h3>

                    <p className="event-description">
                      {event.description}
                    </p>

                    <div className="event-info">
                      {event.meta}
                    </div>

                    <div className="event-stats">
                      <span>{event.seats}</span>
                      <span>{event.joined}</span>
                    </div>

                    <div className="button-details">

                      <button
                        className="event-action register-button"
                        onClick={() =>
                          naavigate(event.type === "Hackathon" ? "/registration" : `/event-registration/${event.id}`)
                        }
                        disabled={!event.action.open}
                      >
                        {event.action.label}
                      </button>

                      <button
                        className="event-action details-button"
                        onClick={() =>
                          setFlippedEvent(event.id)
                        }
                      >
                        View Details
                      </button>

                    </div>

                  </div>

                </div>

                <div className="event-card-back">

                  <div className="back-heading">

                    <span className="back-badge">
                      {event.badge}
                    </span>

                    <h3>Event Details</h3>

                    <p>{event.title}</p>

                  </div>

                  <div className="event-info-grid">

                    <div className="info-card date-card">
                      <span className="info-icon">📅</span>

                      <div className="info-content">
                        <span className="info-label">
                          Date
                        </span>

                        <strong>
                          {event.date || "To be announced"}
                        </strong>
                      </div>
                    </div>

                    <div className="info-card duration-card">
                      <span className="info-icon">🎟</span>

                      <div className="info-content">
                        <span className="info-label">
                          Seats
                        </span>

                        <strong>
                          {event.seats} of {event.capacity}
                        </strong>
                      </div>
                    </div>

                    <div className="info-card venue-card">
                      <span className="info-icon">📍</span>

                      <div className="info-content">
                        <span className="info-label">
                          Venue
                        </span>

                        <strong>
                          {event.venue || "To be announced"}
                        </strong>
                      </div>
                    </div>

                    <div className="info-card organizer-card">
                      <span className="info-icon">🏢</span>

                      <div className="info-content">
                        <span className="info-label">
                          Organized By
                        </span>

                        <strong>
                          {event.organization || "To be announced"}
                        </strong>
                      </div>
                    </div>

                    <div className="info-card mode-card">
                      <span className="info-icon">🌐</span>

                      <div className="info-content">
                        <span className="info-label">
                          Mode
                        </span>

                        <strong>
                          {event.mode}
                        </strong>
                      </div>
                    </div>

                  </div>

                  <button
                    className="back-event-btn"
                    onClick={() => setFlippedEvent(null)}
                  >
                    ← Back to Event
                  </button>

                </div>

              </div>
            </div>
          ))
        ) : (
          <div className="event-box">
            <div className="no-events">
              <h3>{data === null && !error ? "Loading events..." : "No events found"}</h3>

              <p>
                {error || "There are currently no events available in this category."}
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}