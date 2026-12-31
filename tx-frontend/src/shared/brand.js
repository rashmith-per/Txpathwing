/** The signed-in account's organization logo and name, shown where the dashboards carry a logo. */
import { useEffect, useState } from "react";
import txIcon from "../../assets/logos/tx-icon.jpg";
import { apiRequest } from "./apiClient.js";
import { getToken } from "./session.js";

// One request per sign-in; several parts of a dashboard share it.
let cached = { token: null, request: null };

function readOrganization() {
  const token = getToken();
  if (cached.token !== token) cached = { token, request: apiRequest("/auth/organization/") };
  return cached.request;
}

/** TX Pathwing's own accounts, and an organization without a logo, keep the TX Pathwing one. */
export function useBrand(defaultName = "TX Pathwing") {
  const [organization, setOrganization] = useState(null);

  useEffect(() => {
    readOrganization()
      .then(setOrganization)
      .catch(() => {
        cached = { token: null, request: null }; // try again on the next screen
      });
  }, []);

  return organization?.logo ? { logo: organization.logo, name: organization.name } : { logo: txIcon, name: defaultName };
}
