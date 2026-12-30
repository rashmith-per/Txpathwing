/** Where a signed-in account is sent when it asks for a public website page. */
export function signedInPath(user, targetDashboard, pathname) {
  if (user.role !== "student") return targetDashboard;
  const course = pathname.match(/^\/course\/([\w-]+)/i);
  if (course) return `/student/explore/${course[1]}`;
  if (/^\/events/i.test(pathname)) return "/student/events";
  if (/^\/cart/i.test(pathname)) return "/student/cart";
  if (/^\/careers/i.test(pathname)) return "/student/openings";
  return /^\/(marketplace|ai-layer|resources\/corporate-catalogue)/i.test(pathname)
    ? "/student/explore"
    : "/student/dashboard";
}
