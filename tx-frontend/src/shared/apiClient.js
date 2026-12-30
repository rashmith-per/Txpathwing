/**
 * JSON client for the Django API. The access token lives only in this module's
 * memory; the refresh token is an HttpOnly cookie the browser sends for us.
 */
import { hasTabSession, tabAccount } from "./tabSession.js";

const BASE_URL = `${import.meta.env?.VITE_API_BASE_URL ?? ""}/api/v1`;
const NO_RETRY = ["/auth/login/", "/auth/refresh/", "/auth/logout/", "/auth/register/"];
const UNREACHABLE = "Can't reach the server. Please try again in a moment.";

let accessToken = null;
let pendingRefresh = null;
let onSessionLost = () => {};

export const setAccessToken = (token) => {
  accessToken = token;
};

export const setSessionLostHandler = (handler) => {
  onSessionLost = handler;
};

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Django returns `{detail}` or `{field: [messages]}`. */
function toApiError(status, data) {
  if (!data) return new ApiError(UNREACHABLE, status);
  if (data.detail) return new ApiError(data.detail, status);
  const fields = Object.fromEntries(
    Object.entries(data).map(([name, messages]) => [name, [messages].flat()[0]]),
  );
  return new ApiError(Object.values(fields)[0] ?? UNREACHABLE, status, fields);
}

async function send(path, { method = "GET", body } = {}) {
  // A file upload goes as FormData: the browser then writes the Content-Type itself.
  const isFile = body instanceof FormData;
  const headers = {
    ...(body && !isFile && { "Content-Type": "application/json" }),
    ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
  };
  try {
    return await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: isFile ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(UNREACHABLE, 0);
  }
}

/** Concurrent callers share one refresh, so the cookie is rotated once. */
export function refreshSession() {
  // The cookie is shared by every tab; only the tab that signed in may use it.
  if (!hasTabSession()) return Promise.resolve(false);
  pendingRefresh ??= send("/auth/refresh/", { method: "POST", body: { account: tabAccount() } })
    .then(async (response) => {
      if (!response.ok) return false;
      accessToken = (await response.json()).access;
      return true;
    })
    .catch(() => false)
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
}

export async function apiRequest(path, options) {
  const canRetry = !NO_RETRY.some((prefix) => path.startsWith(prefix));
  let response = await send(path, options);

  if (response.status === 401 && canRetry) {
    if (await refreshSession()) response = await send(path, options);
    else onSessionLost();
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) throw toApiError(response.status, data);
  return data;
}
