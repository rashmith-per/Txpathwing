/** JSON calls to the Django API. The token is kept for this browser tab only. */
const BASE_URL = `${import.meta.env.VITE_API_BASE_URL ?? ""}/api/v1`;
const KEY = "tx_superadmin_token";
const UNREACHABLE = "Can't reach the server. Please try again in a moment.";

export const getToken = () => sessionStorage.getItem(KEY);
export const setToken = (token) => sessionStorage.setItem(KEY, token);

export function signOut() {
  sessionStorage.removeItem(KEY);
  window.location.reload();
}

export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { ...(body && { "Content-Type": "application/json" }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error(UNREACHABLE);
  });

  if (response.status === 401 && token) signOut();
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.detail ?? Object.values(data ?? {}).flat()[0] ?? UNREACHABLE);
  return data;
}
