import { useParams } from "react-router-dom";

import EventRegistration from "../features/event-registration/EventRegistration.jsx";
import StudentOnly from "./StudentOnly.jsx";

/** Sign-up for a workshop, bootcamp, webinar or industrial training. */
export default function EventRegistrationRoute() {
  const { eventId } = useParams();

  return (
    <StudentOnly
      message="Event registration is open to students with a TX Pathwing account."
      redirectTo={`/event-registration/${eventId}`}
    >
      <EventRegistration key={eventId} eventId={eventId} />
    </StudentOnly>
  );
}
