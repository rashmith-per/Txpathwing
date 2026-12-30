import { useParams } from "react-router-dom";

import InternshipApplication from "../features/internship-application/InternshipApplication.jsx";
import StudentOnly from "./StudentOnly.jsx";

export default function InternshipApplicationRoute() {
  const { program } = useParams();

  return (
    <StudentOnly
      message="Internship applications are open to students with a TX Pathwing account."
      redirectTo={`/internship-application/${program}`}
    >
      <InternshipApplication key={program} program={program} />
    </StudentOnly>
  );
}
