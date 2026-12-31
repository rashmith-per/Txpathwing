import React, { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { FIELD_RULES } from "../../../../shared/fieldRules";

export function AddInstructorForm({ onAdd, onClose }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [role, setRole] = useState("Lead Instructor");
  const [domain, setDomain] = useState("Software Development");
  const [specialization, setSpecialization] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await onAdd({
        email: email.trim(),
        full_name: name.trim(),
        phone: phone.trim(),
        details: {
          department: domain,
          designation: role,
          specialization: specialization.trim(),
          city: city.trim(),
          bio: bio.trim(),
        },
      });
    } catch (saveError) {
      setError(saveError.message);
      setIsSaving(false);
    }
  }

  return (
    <form className="card onboard-form inline-form" onSubmit={handleSubmit}>
      <div className="form-head">
        <div>
          <h2>Register New Instructor</h2>
          <p>Their ID and password are generated and emailed to them.</p>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close form">
          <X size={18} />
        </button>
      </div>

      <div className="form-grid">
        <label>
          Instructor Full Name *
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            required
            placeholder="e.g. Dr. A. Sharma" {...FIELD_RULES.personName}
          />
        </label>
        <label>
          Email Address *
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="faculty@academy.edu.in" {...FIELD_RULES.email}
          />
        </label>
        <label>
          Faculty Role / Title
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option>Lead Instructor</option>
            <option>Senior Faculty</option>
            <option>Professor & HOD</option>
            <option>Cloud Architect</option>
            <option>Data Scientist</option>
            <option>Security Lead</option>
            <option>Design Lead</option>
          </select>
        </label>
        <label>
          Subject Domain
          <select value={domain} onChange={e => setDomain(e.target.value)}>
            <option>Software Development</option>
            <option>Web Development</option>
            <option>Cloud & DevOps</option>
            <option>Cybersecurity</option>
            <option>Data Science & AI</option>
            <option>UI/UX Design</option>
          </select>
        </label>
        <label>
          Specialization & Topics
          <input
            value={specialization}
            onChange={e => setSpecialization(e.target.value)}
            placeholder="e.g. Enterprise Java, Spring Boot 3 & Kafka"
          />
        </label>
        <label>
          Phone Contact
          <input
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+91 98450 12345" {...FIELD_RULES.phone}
          />
        </label>
        <label>
          City & Campus
          <input
            value={city}
            onChange={e => setCity(e.target.value)}
            placeholder="e.g. Hyderabad, Telangana" {...FIELD_RULES.place}
          />
        </label>
      </div>

      {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}

      <div className="form-actions">
        <button className="primary" type="submit" disabled={isSaving}>
          <CheckCircle2 size={16} /> Complete Instructor Registration
        </button>
        <button type="button" className="secondary" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}
