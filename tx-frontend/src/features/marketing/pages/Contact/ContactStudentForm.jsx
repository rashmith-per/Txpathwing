import React from "react";
import "./ContactStudentForm.css";
import { FIELD_RULES } from "../../../../shared/fieldRules";
import { useContactEnquiry } from "./contactEnquiry.js";

const StudentForm = ({ onSuccess }) => {
  const { submit, sending, error } = useContactEnquiry("student", onSuccess);

  return (
    <form className="student-form" onSubmit={submit}>

      <div className="student-form-grid">

        <div className="student-field">
          <label>Full Name</label>
          <input
            type="text"
            name="full_name"
              placeholder="Enter your full name"
            required {...FIELD_RULES.personName}
          />
        </div>

        <div className="student-field">
          <label>Email Address</label>
          <input
            type="email"
            name="email"
              placeholder="Enter your email"
            required {...FIELD_RULES.email}
          />
        </div>

        <div className="student-field">
          <label>Phone Number</label>
          <input
            type="tel"
            name="mobile_number"
              placeholder="Enter your phone number"
            required {...FIELD_RULES.phone}
          />
        </div>

        <div className="student-field">
          <label>Course</label>

          <select name="interested_course" defaultValue="" required>
            <option value="" disabled>
              Select your course
            </option>

            <option>Java</option>
            <option>Python</option>
            <option>React</option>
            <option>Full Stack Development</option>
            <option>Testing</option>
            <option>Data Science</option>
            <option>AI / ML</option>
            <option>DevOps</option>
          </select>
        </div>

      </div>


      <div className="student-address">

        <div className="student-section-title">
        </div>

        <div className="student-form-grid">

          <div className="student-field">
            <label>Instution Name</label>
            <input
              type="text"
              name="college_name"
              placeholder="Instution Name" {...FIELD_RULES.orgName}
            />
          </div>

          <div className="student-field">
            <label>Streem</label>
            <input
              type="text"
              name="stream"
              placeholder="Enter Your Streem" {...FIELD_RULES.orgName}
            />
          </div>

          <div className="student-field">
            <label>Pass Out Year</label>
            <input
              type="text"
              name="graduation_year"
              placeholder="Pass Out year" {...FIELD_RULES.passOutYear}
            />
          </div>

          <div className="student-field">
            <label>CGPA/Parsentage</label>
            <input
              type="text"
              name="score"
              placeholder="CGPA/Parsentage" {...FIELD_RULES.score}
            />
          </div>

        </div>

      </div>


      {error && (
        <p className="contact-form-error" role="alert">{error}</p>
      )}

      <div className="student-form-footer">

        <button
          type="submit"
          className="student-submit"
          disabled={sending}
        >
          {sending ? "Sending..." : "Submit"}
        </button>

      </div>

    </form>
  );
};

export default StudentForm;