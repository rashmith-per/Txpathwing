import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

import { INITIAL } from "./getQuoteConfig.js";
import { getTrackingData, getFormErrors, submitEnquiry } from "./getQuoteHelpers.js";
import GetQuoteFields from "./GetQuoteFields.jsx";
import GetQuoteSuccess from "./GetQuoteSuccess.jsx";
import "./GetQuotForm.css";

export default function GetQuotForm({ selectedCourse = "" }) {
  const [form, setForm] = useState(() => ({
    ...INITIAL,
    ...getTrackingData(),
    interested_course: selectedCourse,
  }));

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (selectedCourse) {
      setForm((previous) => ({
        ...previous,
        interested_course: selectedCourse,
      }));
    }
  }, [selectedCourse]);

  const update = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: "",
      }));
    }
  };

  const validate = () => {
    const nextErrors = getFormErrors(form);
    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  async function submit(event) {
    event.preventDefault();

    if (!validate()) return;

    // Honeypot: silently drop bot submissions
    if (form.website) return;

    setStatus("sending");
    setSubmitError("");

    try {
      await submitEnquiry(form);

      setStatus("done");
    } catch (err) {
      console.error("Enquiry submission failed:", err);
      setSubmitError("Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  if (status === "done") {
    return <GetQuoteSuccess />;
  }

  return (
    <section
      className="gq-form-section"
      id="gq-enquiry"
      aria-labelledby="gq-form-title"
    >
      <div className="gq-form-layout">
        <div className="gq-form-intro">
          <span className="gq-section-eyebrow">
            GET QUOTE · ENQUIRY FORM
          </span>

          <h2 id="gq-form-title">
            Get course details &amp; a free demo.
          </h2>

          <p>
            Share your details and our admissions team
            will contact you with course and demo information.
          </p>
        </div>

        <section
          className="gq-card"
          aria-label="Student enquiry form"
        >
          <header className="gq-card-header">
            <div className="gq-card-heading">
              <h3>Student Enquiry Form</h3>

              <p>
                TX Pathwing · Course details and demo information
              </p>
            </div>

            <span className="gq-free-badge">
              FREE DEMO
            </span>
          </header>

          <form onSubmit={submit} noValidate>
            <p className="gq-sub">
              Fields marked * are required.
            </p>

            <GetQuoteFields
              form={form}
              errors={errors}
              update={update}
              today={today}
            />

            {/* Honeypot field */}
            <input
              className="gq-hp"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={form.website}
              onChange={(event) =>
                update("website", event.target.value)
              }
            />

            {/* Tracking values */}
            {[
              "source",
              "campaign",
              "medium",
              "ad_id",
              "adset_id",
            ].map((key) => (
              <input
                type="hidden"
                name={key}
                value={form[key]}
                key={key}
              />
            ))}

            <div
              className={`gq-field gq-consent-field${
                errors.consent ? " bad" : ""
              }`}
            >
              <label
                className="gq-chk"
                htmlFor="consent"
              >
                <input
                  id="consent"
                  name="consent"
                  type="checkbox"
                  checked={form.consent}
                  onChange={(event) =>
                    update("consent", event.target.checked)
                  }
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={
                    errors.consent
                      ? "consent-error"
                      : undefined
                  }
                />

                <span>
                  I agree to be contacted by TX Pathwing
                  and accept the privacy notice.
                </span>
              </label>

              {errors.consent && (
                <span
                  className="gq-msg"
                  id="consent-error"
                  role="alert"
                >
                  {errors.consent}
                </span>
              )}
            </div>

            {submitError && (
              <p className="gq-msg" role="alert">
                {submitError}
              </p>
            )}

            <button
              className={`gq-btn${
                status === "sending" ? " load" : ""
              }`}
              type="submit"
              disabled={status === "sending"}
            >
              <span
                className="gq-spin"
                aria-hidden="true"
              />

              <span>Submit Enquiry</span>

              <ArrowRight
                size={17}
                aria-hidden="true"
              />
            </button>

            <p className="gq-form-note">
              Your details are used only to respond to
              your course enquiry.
            </p>
          </form>
        </section>
      </div>
    </section>
  );
}
