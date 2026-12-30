import { useEffect, useState } from "react";
import { apiRequest } from "../../../shared/apiClient.js";
import "./EnrolledLearners.css";

const REFRESH_MS = 10000;
const day = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Students enrolled on the courses assigned to this instructor. */
export function EnrolledLearners() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () =>
      apiRequest("/instructor/enrollments/")
        .then((data) => {
          setRows(data);
          setError("");
        })
        .catch((failure) => setError(failure.message));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="card enrolled-learners">
      <h2>Enrolled students</h2>
      <p>{rows ? `${rows.length} enrollment${rows.length === 1 ? "" : "s"} on your courses` : error || "Loading students..."}</p>

      {rows?.length > 0 && (
        <div className="enrolled-learners-scroll">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Phone</th>
                <th>College</th>
                <th>Course</th>
                <th>Enrolled</th>
                <th>Fee</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.student_name}</strong>
                    <small>{row.student_email}</small>
                  </td>
                  <td>{row.phone || "-"}</td>
                  <td>{row.college || "-"}</td>
                  <td>{row.course_title}</td>
                  <td>{day(row.enrolled_at)}</td>
                  <td>{row.amount_paise ? `₹${(row.amount_paise / 100).toLocaleString("en-IN")}` : "Free"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
