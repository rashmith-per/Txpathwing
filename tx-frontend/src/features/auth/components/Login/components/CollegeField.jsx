import React, { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { apiRequest } from "../../../../../shared/apiClient.js";

/** Suggests registered organizations, so the name matches the one events are sent to. */
export function CollegeField({ value, error, onChange }) {
  const [names, setNames] = useState([]);

  useEffect(() => {
    apiRequest("/catalog/organizations/").then(setNames).catch(() => setNames([]));
  }, []);

  return (
    <div className="login-field">
      <div className={error ? "login-input-box input-error" : "login-input-box"}>
        <Building2 size={18} className="input-icon" />
        <input
          type="text"
          name="college"
          list="college-names"
          placeholder="Organization / college name"
          maxLength={150}
          value={value}
          onChange={onChange}
        />
        <datalist id="college-names">
          {names.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>
      {error && <small className="input-error-message">{error}</small>}
    </div>
  );
}
