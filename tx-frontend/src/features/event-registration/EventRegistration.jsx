import SignUpForm from "../../shared/signup/SignUpForm.jsx";

/** One student's sign-up for one event. */
export default function EventRegistration() {
  return (
    <SignUpForm
      heading="Event Registration"
      backTo="/student/events"
      backLabel="Back to events"
      submitLabel="Submit registration"
    />
  );
}
