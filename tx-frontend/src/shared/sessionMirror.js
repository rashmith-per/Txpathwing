/**
 * Many screens read display details from localStorage. The auth context is the
 * only writer: it copies the signed-in account here and clears it on sign-out.
 * Nothing here grants access, and no token is ever stored.
 */
const KEYS = [
  "isLoggedIn", "userEmail", "userName", "userPhone", "userRole", "isAdmin",
  "isPlatformAdmin", "isHackathonAdmin", "userLogo", "institutionLogo",
  "institutionLoggedIn", "institutionEmail", "institutionName",
  "tx_active_portal_user",
  // Left by earlier versions, which kept passwords in the browser.
  "tx_custom_users", "tx_portal_users", "tx_portal_token", "tx_remember_email",
  // Admin data now comes from the API, not the browser.
  "tx_admin_instructors_active", "tx_admin_courses_active", "tx_admin_courses",
];

const CATEGORY_TITLES = { institution: "Institution", organization: "Organization", company: "Company" };

const institutionEntries = (user, profile) => ({
  userRole: profile.category,
  userLogo: profile.logo_url,
  institutionLogo: profile.logo_url,
  ...(profile.category === "institution" && {
    institutionLoggedIn: "true",
    institutionEmail: user.email,
    institutionName: profile.entity_name,
  }),
  tx_active_portal_user: JSON.stringify({
    userId: user.id,
    username: profile.contact_name,
    category: profile.category,
    categoryTitle: CATEGORY_TITLES[profile.category],
    entityName: profile.entity_name,
    email: user.email,
    logo: profile.logo_url || null,
    status: "Active",
  }),
});

const announce = () => {
  window.dispatchEvent(new Event("authChanged"));
  window.dispatchEvent(new Event("storage"));
};

const removeAll = () => KEYS.forEach((key) => localStorage.removeItem(key));

export function writeSession({ user, profile }) {
  const details = profile ?? {};
  const isAdmin = user.role === "admin";
  const entries = {
    isLoggedIn: "true",
    userEmail: user.email,
    userName: details.full_name || details.contact_name || user.email.split("@")[0],
    userPhone: details.phone,
    userRole: user.role,
    ...(isAdmin && { isAdmin: "true", isPlatformAdmin: "true" }),
    ...(user.role === "institution" && profile && institutionEntries(user, profile)),
  };

  removeAll();
  try {
    Object.entries(entries)
      .filter(([, value]) => value)
      .forEach(([key, value]) => localStorage.setItem(key, value));
  } catch (error) {
    // A large logo can exceed the storage quota; the session itself is unaffected.
    console.warn("Could not cache the profile for display.", error);
  }
  announce();
}

export function clearSession() {
  removeAll();
  announce();
}
