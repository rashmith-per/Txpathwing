/** Which paths hide the public website header and footer. */

// Case-sensitive, as before.
const CONSOLE_PREFIXES = ["/institution/", "/institution-dashboard", "/organization", "/company"];

// Case-insensitive.
const DASHBOARD_PREFIXES = [
  "/hackathon", "/dashboard", "/student", "/assessments", "/certificates",
  "/admin", "/instructor", "/organization-dashboard", "/company-dashboard",
];

const startsWithAny = (path, prefixes) => prefixes.some((prefix) => path.startsWith(prefix));

export const showsWebsiteChrome = (pathname) =>
  pathname !== "/institution" &&
  !startsWithAny(pathname, CONSOLE_PREFIXES) &&
  !startsWithAny(pathname.toLowerCase(), DASHBOARD_PREFIXES);
