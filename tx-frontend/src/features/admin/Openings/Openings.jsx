import { useState } from "react";
import { Applications } from "./Applications";
import { NONE, NOT_CONNECTED } from "../../../shared/offline.js";
import { DEPARTMENTS, EMPLOYMENT_TYPES, EXPERIENCE_LEVELS } from "../../../shared/openings/options.js";
import { Badge } from "../common/Badge";
import "./Openings.css";

const EMPTY = {
  title: "",
  department: DEPARTMENTS[0],
  location: "",
  employment_type: EMPLOYMENT_TYPES[0],
  experience: EXPERIENCE_LEVELS[0],
  description: "",
  skills: "",
  about_role: "",
  responsibilities: "",
  requirements: "",
};

/** Post a job on the Careers page, and take it down once it is filled. */
export function Openings({ setNotice }) {
  const jobs = NONE;
  const [form, setForm] = useState(EMPTY);

  const field = (name) => ({
    id: `opening-${name}`,
    value: form[name],
    onChange: (event) => setForm((previous) => ({ ...previous, [name]: event.target.value })),
  });
  const select = (name, label, options) => (
    <label htmlFor={`opening-${name}`}>
      {label}
      <select {...field(name)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );

  const submit = (event) => {
    event.preventDefault();
    setNotice(NOT_CONNECTED);
  };

  const remove = () => setNotice(NOT_CONNECTED);

  return (
    <>
      <form className="card opening-form" onSubmit={submit}>
        <h2>Post an opening</h2>
        <label htmlFor="opening-title">
          Job title
          <input {...field("title")} required maxLength={150} />
        </label>
        <label htmlFor="opening-location">
          Location
          <input {...field("location")} required maxLength={100} placeholder="Hyderabad / Remote" />
        </label>
        {select("department", "Department", DEPARTMENTS)}
        {select("employment_type", "Job type", EMPLOYMENT_TYPES)}
        {select("experience", "Experience", EXPERIENCE_LEVELS)}
        <label htmlFor="opening-skills">
          Skills (separate with commas)
          <input {...field("skills")} required placeholder="React, JavaScript, CSS" />
        </label>
        <label htmlFor="opening-description" className="opening-wide">
          Short description
          <input {...field("description")} required maxLength={300} />
        </label>
        <label htmlFor="opening-about_role" className="opening-wide">
          About the role (optional)
          <textarea {...field("about_role")} rows={3} maxLength={3000} />
        </label>
        <label htmlFor="opening-responsibilities">
          Responsibilities (optional, one per line)
          <textarea {...field("responsibilities")} rows={4} />
        </label>
        <label htmlFor="opening-requirements">
          Qualifications (optional, one per line)
          <textarea {...field("requirements")} rows={4} />
        </label>
        <button type="submit">Post opening</button>
      </form>

      <section className="card">
        <div className="table-heading">
          <div className="heading-left">
            <h2>Openings</h2>
            <Badge>{jobs.length} live</Badge>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Job title</th>
                <th>Department</th>
                <th>Location</th>
                <th>Experience</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td>
                    <strong>{job.title}</strong>
                    <small className="row-sub">{job.employmentType}</small>
                  </td>
                  <td>{job.department}</td>
                  <td>{job.location}</td>
                  <td>{job.experience}</td>
                  <td>
                    <button type="button" onClick={() => remove(job)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!jobs.length && (
          <div className="empty">
            <p>No openings posted yet.</p>
          </div>
        )}
      </section>

      <Applications />
    </>
  );
}
