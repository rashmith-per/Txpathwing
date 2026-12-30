import SignUpForm from "../../shared/signup/SignUpForm.jsx";

const describe = ({ title, applied }) => ({
  heading: "Internship Application",
  title,
  notice: applied ? "You have already applied for this internship." : "",
});

export default function InternshipApplication({ program }) {
  return (
    <SignUpForm
      path={`/student/internships/${encodeURIComponent(program)}/`}
      describe={describe}
      backTo="/student/careers"
      backLabel="Back to careers"
      doneMessage={({ title }) => `Your application for the ${title} has been sent.`}
      submitLabel="Submit application"
    />
  );
}
