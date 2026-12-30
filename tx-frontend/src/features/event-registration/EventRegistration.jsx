import SignUpForm from "../../shared/signup/SignUpForm.jsx";

const HEADINGS = {
  Workshop: "Workshop Registration",
  Bootcamp: "Bootcamp Registration",
  Webinar: "Webinar Registration",
  "Industrial Training": "Industrial Training Registration",
};

const describe = ({ event, registered, closed }) => ({
  heading: HEADINGS[event.type],
  title: event.title,
  about: [event.date, event.venue, event.mode].filter(Boolean).join(" \u2022 "),
  notice: registered ? "You have already registered for this event." : closed,
});

/** One student's sign-up for one event. */
export default function EventRegistration({ eventId }) {
  return (
    <SignUpForm
      path={`/student/events/${encodeURIComponent(eventId)}/registration/`}
      describe={describe}
      backTo="/student/events"
      backLabel="Back to events"
      doneMessage={({ event }) => `You are registered for ${event.title}.`}
      submitLabel="Submit registration"
    />
  );
}
