import { useParams } from "react-router-dom";

import EventRegistration from "../features/event-registration/EventRegistration.jsx";

/** Sign-up for a workshop, bootcamp, webinar or industrial training. */
export default function EventRegistrationRoute() {
  const { eventId } = useParams();
  return <EventRegistration key={eventId} />;
}
