import { useState } from "react";
import { apiRequest } from "../../../../shared/apiClient.js";

/** What the server stores for every enquiry -> the input names that hold it in the three forms. */
const MAIN = {
  full_name: ["full_name", "contactPerson"],
  email: ["email"],
  mobile_number: ["mobile_number", "phone"],
  college_name: ["college_name", "organizationName", "companyName"],
  interested_course: ["interested_course", "purpose"],
  graduation_year: ["graduation_year"],
};

/** Everything else a form asks, with the label the admin sees. */
const DETAILS = {
  stream: "Stream",
  score: "CGPA / percentage",
  organizationType: "Organization type",
  industry: "Industry",
  website: "Website",
  houseNumber: "House / office no.",
  area: "Area",
  landmark: "Landmark",
  district: "District",
  state: "State",
};

/** A drop-down is sent as the words the visitor picked, not its internal value. */
const answer = (form, name) => {
  const field = form.elements.namedItem(name);
  return (field?.selectedOptions?.[0]?.text ?? field?.value ?? "").trim();
};

export const toEnquiry = (kind, form) => ({
  kind,
  ...Object.fromEntries(
    Object.entries(MAIN).map(([key, names]) => [key, names.map((name) => answer(form, name)).find(Boolean) ?? ""]),
  ),
  details: Object.fromEntries(
    Object.entries(DETAILS)
      .map(([name, label]) => [label, answer(form, name)])
      .filter(([, value]) => value),
  ),
});

export function useContactEnquiry(kind, onSuccess) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      await apiRequest("/enquiries/contact/", { method: "POST", body: toEnquiry(kind, event.currentTarget) });
      onSuccess?.();
    } catch (failure) {
      setError(failure.message);
      setSending(false);
    }
  };

  return { submit, sending, error };
}
