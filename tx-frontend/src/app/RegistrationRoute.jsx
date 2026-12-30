import { useNavigate } from "react-router-dom";

import StudentOnly from "./StudentOnly.jsx";
import { RegistrationForm } from "./lazyPages.js";

/** Hackathon sign-up. */
export default function RegistrationRoute() {
  const navigate = useNavigate();

  return (
    <StudentOnly
      message="Hackathon registration is open to students with a TX Pathwing account."
      redirectTo="/registration"
    >
      <div className="registration-bar">
        <button type="button" onClick={() => navigate("/student/events")}>
          &larr; Back to dashboard
        </button>
      </div>
      <RegistrationForm />
    </StudentOnly>
  );
}
