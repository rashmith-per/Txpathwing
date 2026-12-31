import { useState } from "react";
import { NOT_CONNECTED } from "../../../../shared/offline.js";

/** The contact forms have nowhere to send to yet, so they say so instead of claiming success. */
export function useContactEnquiry() {
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    setError(NOT_CONNECTED);
  };

  return { submit, sending: false, error };
}
