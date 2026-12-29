/** Role names, portals and dashboard routes. The session itself lives in shared/authContext. */
const DASHBOARD_ROUTES = {
  student: "/dashboard",
  institution: "/institution-dashboard",
  instructor: "/instructor-dashboard",
  admin: "/admin-dashboard",
};

const LOGIN_PORTALS = {
  student: "student",
  institution: "institution",
  management: "management",
  instructor: "management",
  admin: "management",
};

export const getDashboardRouteForRole = (role) => DASHBOARD_ROUTES[role] ?? "/";

/** Accepts a portal or role name, such as `?portal=admin`. */
export const toLoginPortal = (name) => LOGIN_PORTALS[String(name ?? "").toLowerCase()] ?? "student";
