import { useState } from "react";
import { Applications } from "./Applications";
import { postOpening, removeOpening, useLiveOpenings } from "../../../shared/openings/openingsApi.js";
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
const list = (text, separator) => text.split(separator).map((item) => item.trim()).filter(Boolean);

/** Post a job on the Careers page, and take it down once it is filled. */
export function Openings({ setNotice }) {
  const { jobs, error, reload } = useLiveOpenings();
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);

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

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    try {
      await postOpening({
        ...form,
        skills: list(form.skills, ","),
        responsibilities: list(form.responsibilities, "\n"),
        requirements: list(form.requirements, "\n"),
      });
      setForm(EMPTY);
      await reload();
      setNotice("Opening posted on the Careers page.");
    } catch (failure) {
      setNotice(`Could not post the opening. ${failure.message}`);
    }
    setSending(false);
  };

  const remove = async (job) => {
    if (!window.confirm(`Remove "${job.title}" from the Careers page?`)) return;
    try {
      await removeOpening(job.id);
      await reload();
      setNotice("Opening removed.");
    } catch (failure) {
      setNotice(`Could not remove the opening. ${failure.message}`);
    }
  };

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
        <button type="submit" disabled={sending}>{sending ? "Posting..." : "Post opening"}</button>
      </form>

      <section className="card">
        <div className="table-heading">
          <div className="heading-left">
            <h2>Openings</h2>
            <Badge>{jobs?.length ?? 0} live</Badge>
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
              {(jobs ?? []).map((job) => (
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

        {!jobs?.length && (
          <div className="empty">
            <p>{jobs ? "No openings posted yet." : error || "Loading openings..."}</p>
          </div>
        )}
      </section>

      <Applications />
    </>
  );
}
