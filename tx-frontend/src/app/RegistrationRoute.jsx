import { useNavigate } from "react-router-dom";

import "./RegistrationRoute.css";
import { RegistrationForm } from "./lazyPages.js";

/** Hackathon sign-up. */
export default function RegistrationRoute() {
  const navigate = useNavigate();

  return (
    <>
      <div className="registration-bar">
        <button type="button" onClick={() => navigate("/student/events")}>
          &larr; Back to dashboard
        </button>
      </div>
      <RegistrationForm />
    </>
  );
}
