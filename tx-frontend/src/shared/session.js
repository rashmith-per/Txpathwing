/** Who is signed in, kept per browser tab: a copied dashboard link opened in a new tab asks to sign in. */
const KEY = "tx_session";

const read = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};

export const HOMES = { admin: "/admin-dashboard", instructor: "/instructor-dashboard", student: "/student/dashboard" };

export const getToken = () => read().token ?? null;
export const getUser = () => read().user ?? null;
export const startSession = ({ token, user }) => sessionStorage.setItem(KEY, JSON.stringify({ token, user }));

/** A full page load, so nothing of the signed-out account stays in memory. */
export function signOut() {
  sessionStorage.removeItem(KEY);
  window.location.assign("/login");
}
