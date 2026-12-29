/**
 * Institution, Organization and Company categories, and the signed-in portal user.
 */

const ACTIVE_SESSION_KEY = "tx_active_portal_user";

export const PORTAL_CATEGORIES = {
  INSTITUTION: "institution",
  ORGANIZATION: "organization",
  COMPANY: "company",
};

export const CATEGORY_CONFIGS = {
  institution: {
    key: "institution",
    title: "Institution",
    entityLabel: "Institution / College Name",
    entityPlaceholder: "e.g. ABC Engineering College",
    defaultName: "ABC Engineering College",
    roleLabel: "Institution Administrator",
    dashboardPath: "/institution-dashboard",
    description:
      "Manage educational institutions, campuses, departments, students, and academic operations.",
    badgeColor: "#1d4ed8",
    accentColor: "#2563eb",
  },
  organization: {
    key: "organization",
    title: "Organization",
    entityLabel: "Organization / College Name",
    entityPlaceholder: "e.g. ABC Engineering College",
    defaultName: "Global Tech Foundation",
    roleLabel: "Organization Leader",
    dashboardPath: "/institution-dashboard",
    description:
      "Manage organizations, teams, members, training programs, and organizational activities.",
    badgeColor: "#2563eb",
    accentColor: "#3b82f6",
  },
  company: {
    key: "company",
    title: "Company",
    entityLabel: "Company Name",
    entityPlaceholder: "e.g. Acme Technologies Inc.",
    defaultName: "Acme Technologies Inc.",
    roleLabel: "Corporate HR & Operations",
    dashboardPath: "/institution-dashboard",
    description:
      "Manage companies, employees, recruitment, training, and business operations.",
    badgeColor: "#0284c7",
    accentColor: "#2563eb",
  },
};

/** Written by shared/sessionMirror while an institution account is signed in. */
export function getActivePortalUser() {
  try {
    return JSON.parse(localStorage.getItem(ACTIVE_SESSION_KEY));
  } catch {
    return null;
  }
}
