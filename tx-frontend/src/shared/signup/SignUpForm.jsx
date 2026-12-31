import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { NOT_CONNECTED } from "../offline.js";
import { FIELD_RULES } from "../fieldRules.js";
import "./SignUpForm.css";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate (PG)"];

// [field, label, input attributes]
const FIELDS = [
  ["full_name", "Full name", FIELD_RULES.personName],
  ["email", "Email address", FIELD_RULES.email],
  ["phone", "Mobile number", { type: "tel", ...FIELD_RULES.phone }],
  ["college", "College / organization", FIELD_RULES.orgName],
  ["department", "Department", FIELD_RULES.orgName],
];

/** A student's basic details for a sign-up. */
export default function SignUpForm({ heading, title, backTo, backLabel, submitLabel }) {
  const navigate = useNavigate();
  const [values, setValues] = useState({});
  const [error, setError] = useState("");

  const submit = (submission) => {
    submission.preventDefault();
    setError(NOT_CONNECTED);
  };

  const change = ({ target }) => setValues((current) => ({ ...current, [target.name]: target.value }));
  const back = (
    <button type="button" className="secondary" onClick={() => navigate(backTo)}>
      {backLabel}
    </button>
  );

  return (
    <main className="event-signup">
      <div className="event-signup-card">
        <h1>{heading}</h1>
        {title && <p className="event-signup-title">{title}</p>}
          <form onSubmit={submit}>
            {FIELDS.map(([name, label, attributes]) => (
              <label key={name}>
                {label}
                <input name={name} value={values[name] ?? ""} onChange={change} required {...attributes} />
              </label>
            ))}
            <label>
              Year of study
              <select name="year_of_study" value={values.year_of_study ?? ""} onChange={change} required>
                <option value="">Select year of study</option>
                {YEARS.map((year) => (
                  <option key={year}>{year}</option>
                ))}
              </select>
            </label>
            {error && <p className="event-signup-error" role="alert">{error}</p>}
            <div className="event-signup-actions">
              {back}
              <button type="submit">{submitLabel}</button>
            </div>
          </form>
      </div>
    </main>
  );
}
