import SignUpForm from "../../shared/signup/SignUpForm.jsx";
import { INTERNSHIP_PROGRAMS } from "../../shared/internships/programs.js";

export default function InternshipApplication({ program }) {
  return (
    <SignUpForm
      heading="Internship Application"
      title={INTERNSHIP_PROGRAMS.find(([id]) => id === program)?.[1]}
      backTo="/student/careers"
      backLabel="Back to careers"
      submitLabel="Submit application"
    />
  );
}
