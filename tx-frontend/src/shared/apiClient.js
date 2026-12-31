/** JSON calls to the Django API, with the signed-in account's token. */
import { getToken, signOut } from "./session.js";

const BASE_URL = `${import.meta.env?.VITE_API_BASE_URL ?? ""}/api/v1`;
const UNREACHABLE = "Can't reach the server. Please try again in a moment.";

/** Django returns `{detail}` or `{field: [messages]}`. */
const messageOf = (data) => data?.detail ?? Object.values(data ?? {}).flat()[0] ?? UNREACHABLE;

export async function apiRequest(path, { method = "GET", body } = {}) {
  // A file upload goes as FormData: the browser then writes the Content-Type itself.
  const isForm = body instanceof FormData;
  const token = getToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body && !isForm && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: isForm ? body : body && JSON.stringify(body),
  }).catch(() => {
    throw new Error(UNREACHABLE);
  });

  if (response.status === 401 && token) signOut();
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(messageOf(data));
  return data;
}
