import { useParams } from "react-router-dom";

import InternshipApplication from "../features/internship-application/InternshipApplication.jsx";

export default function InternshipApplicationRoute() {
  const { program } = useParams();
  return <InternshipApplication key={program} program={program} />;
}
