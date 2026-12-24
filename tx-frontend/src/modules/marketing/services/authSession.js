/**
 * Session display helpers and role/route normalizers.
 * Note: Authorization is enforced by Django JWT + AuthContext (not localStorage).
 * Display keys are mirrored to localStorage only so existing dashboard headers show
 * the authenticated user's name/email cleanly.
 */

export function normalizeRole(role) {
  if (!role) return "student";
  const r = role.toLowerCase().trim();
  if (r === "admin" || r === "platform_admin" || r === "super admin") return "admin";
  if (r === "instructor" || r === "mentor") return "instructor";
  if (r === "institution" || r === "institution_admin" || r === "org admin") return "institution";
  if (r === "organization") return "organization";
  if (r === "company") return "company";
  if (r === "hackathon_admin") return "hackathon_admin";
  return "student";
}

export function getRoleDisplayName(role) {
  const norm = normalizeRole(role);
  if (norm === "admin") return "Admin";
  if (norm === "instructor") return "Instructor";
  if (norm === "institution") return "Institution";
  if (norm === "organization") return "Organization";
  if (norm === "company") return "Company";
  if (norm === "hackathon_admin") return "Hackathon Admin";
  return "Student";
}

export function getDashboardRouteForRole(role) {
  const norm = normalizeRole(role);
  if (norm === "admin") return "/admin-dashboard";
  if (norm === "instructor") return "/instructor-dashboard";
  if (norm === "institution") return "/institution-dashboard";
  if (norm === "organization") return "/organization-dashboard";
  if (norm === "company") return "/company-dashboard";
  if (norm === "hackathon_admin") return "/hackathon-dashboard";
  return "/dashboard";
}

export function setAuthenticatedSession(user) {
  const normRole = normalizeRole(user.role);
  const displayName = user.full_name || user.name || "User";

  localStorage.setItem("isLoggedIn", "true");
  localStorage.setItem("userEmail", user.email || "");
  localStorage.setItem("userName", displayName);
  localStorage.setItem("userPhone", user.phone || "");
  localStorage.setItem("userRole", normRole);

  if (normRole === "admin") {
    localStorage.setItem("isAdmin", "true");
    localStorage.setItem("isPlatformAdmin", "true");
  } else {
    localStorage.removeItem("isAdmin");
    localStorage.removeItem("isPlatformAdmin");
  }

  if (normRole === "institution") {
    localStorage.setItem("institutionLoggedIn", "true");
    localStorage.setItem("institutionEmail", user.email || "");
    localStorage.setItem("institutionName", displayName);
  } else {
    localStorage.removeItem("institutionLoggedIn");
    localStorage.removeItem("institutionEmail");
    localStorage.removeItem("institutionName");
  }

  window.dispatchEvent(new Event("authChanged"));
}

export function clearAuthenticatedSession() {
  const keys = [
    "isLoggedIn",
    "userEmail",
    "userName",
    "userPhone",
    "userRole",
    "isAdmin",
    "isPlatformAdmin",
    "isHackathonAdmin",
    "institutionLoggedIn",
    "institutionEmail",
    "institutionName",
    "tx_active_portal_user",
    "tx_portal_token",
  ];
  keys.forEach((key) => localStorage.removeItem(key));
  window.dispatchEvent(new Event("authChanged"));
}
