import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../apiClient.js";
import { FIELD_RULES } from "../fieldRules.js";
import "./SignUpForm.css";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate (PG)"];

// [field, label, input attributes]
const FIELDS = [
  ["full_name", "Full name", FIELD_RULES.personName],
  ["email", "Email address", { type: "email", readOnly: true }],
  ["phone", "Mobile number", { type: "tel", ...FIELD_RULES.phone }],
  ["college", "College / organization", FIELD_RULES.orgName],
  ["department", "Department", FIELD_RULES.orgName],
];

/**
 * A student's basic details, pre-filled from `path` and posted back to it.
 * `describe(data)` returns { heading, title, about, notice }; a notice replaces the form.
 */
export default function SignUpForm({ path, describe, backTo, backLabel, doneMessage, submitLabel }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [values, setValues] = useState({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest(path)
      .then((data) => {
        setForm(data);
        setValues(data.details);
      })
      .catch((problem) => setError(problem.message));
  }, [path]);

  const submit = async (submission) => {
    submission.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest(path, { method: "POST", body: values });
      setDone(true);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setSaving(false);
    }
  };

  const change = ({ target }) => setValues((current) => ({ ...current, [target.name]: target.value }));
  const back = (
    <button type="button" className="secondary" onClick={() => navigate(backTo)}>
      {backLabel}
    </button>
  );

  if (!form) {
    return (
      <main className="event-signup">
        <p role="status">{error || "Loading..."}</p>
        {error && back}
      </main>
    );
  }

  const { heading, title, about, notice } = describe(form);
  const message = done ? doneMessage(form) : notice;

  return (
    <main className="event-signup">
      <div className="event-signup-card">
        <h1>{heading}</h1>
        {title && <p className="event-signup-title">{title}</p>}
        {about && <p>{about}</p>}

        {message ? (
          <>
            <p className="event-signup-notice" role="status">{message}</p>
            {back}
          </>
        ) : (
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
              <button type="submit" disabled={saving}>{saving ? "Submitting..." : submitLabel}</button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
