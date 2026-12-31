import { useEffect, useState } from "react";
import { apiRequest } from "../../../shared/apiClient.js";
import { FIELD_RULES } from "../../../shared/fieldRules";
import "./MyStudents.css";

const PATH = "/instructor/students/";
const day = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** The instructor adds students; each one is emailed an ID and password. */
export function MyStudents() {
  const [rows, setRows] = useState(null);
  const [message, setMessage] = useState({ text: "", failed: false });
  const [busy, setBusy] = useState(false);

  const fail = (error) => setMessage({ text: error.message, failed: true });
  const load = () => apiRequest(PATH).then(setRows).catch(fail);

  useEffect(() => {
    load();
  }, []);

  const add = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage({ text: "", failed: false });
    try {
      const student = await apiRequest(PATH, { method: "POST", body: Object.fromEntries(new FormData(form)) });
      form.reset();
      setMessage({ text: `${student.full_name} was added. Login details were emailed to ${student.email}.`, failed: false });
      await load();
    } catch (error) {
      fail(error);
    }
    setBusy(false);
  };

  const act = async (student, options) => {
    try {
      await apiRequest(`${PATH}${student.id}/`, options);
      await load();
    } catch (error) {
      fail(error);
    }
  };
  const remove = (student) => {
    if (window.confirm(`Permanently delete the account for ${student.full_name}?`)) act(student, { method: "DELETE" });
  };

  return (
    <section className="card my-students">
      <h2>My students</h2>
      <p>Add a student and their ID and password are emailed to them.</p>

      <form onSubmit={add}>
        <input name="full_name" placeholder="Full name" required {...FIELD_RULES.personName} />
        <input name="email" type="email" placeholder="Email address" required {...FIELD_RULES.email} />
        <input name="phone" type="tel" placeholder="Phone (optional)" {...FIELD_RULES.phone} />
        <button type="submit" disabled={busy}>{busy ? "Adding..." : "Add student"}</button>
      </form>

      {message.text && <p className={message.failed ? "failed" : "done"} role="status">{message.text}</p>}
      {!rows?.length && <p>{rows ? "No students added yet." : "Loading students..."}</p>}

      {rows?.length > 0 && (
        <div className="my-students-scroll">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>ID</th>
                <th>Phone</th>
                <th>Added</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((student) => (
                <tr key={student.id}>
                  <td>
                    <strong>{student.full_name}</strong>
                    <small>{student.email}</small>
                  </td>
                  <td>{student.public_id}</td>
                  <td>{student.phone || "-"}</td>
                  <td>{day(student.created_at)}</td>
                  <td>{student.is_active ? "Active" : "Inactive"}</td>
                  <td>
                    <button type="button" onClick={() => act(student, { method: "PATCH", body: { is_active: !student.is_active } })}>
                      {student.is_active ? "Deactivate" : "Activate"}
                    </button>
                    <button type="button" onClick={() => remove(student)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
