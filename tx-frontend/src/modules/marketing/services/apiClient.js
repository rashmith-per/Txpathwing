/**
 * Central HTTP client for the Django backend (`/api/v1/...`).
 * - Access token lives only in module memory (never written to localStorage).
 * - Refresh token is stored by Django as an HttpOnly cookie (`credentials: "include"`).
 * - In dev, Vite proxies `/api` -> `http://127.0.0.1:8000`.
 * - In production, set `VITE_API_BASE_URL` (e.g. `https://api.txpathwing.com`).
 */

const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || "").replace(/\/$/, "");

let inMemoryAccessToken = null;
let refreshPromise = null;

export function getAccessToken() {
  return inMemoryAccessToken;
}

export function setAccessToken(token) {
  inMemoryAccessToken = token || null;
}

export function clearAccessToken() {
  inMemoryAccessToken = null;
}

export function extractApiError(data, fallback = "Request failed. Please try again.") {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (data.detail) {
    return Array.isArray(data.detail) ? data.detail.join(" ") : String(data.detail);
  }
  if (data.error) return String(data.error);
  if (typeof data === "object") {
    for (const value of Object.values(data)) {
      if (Array.isArray(value) && value.length > 0) return String(value[0]);
      if (typeof value === "string" && value.trim()) return value;
    }
  }
  return fallback;
}

export function extractFieldErrors(data) {
  if (!data || typeof data !== "object") return {};
  const fieldErrors = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === "detail" || key === "error") continue;
    if (Array.isArray(value) && value.length > 0) {
      fieldErrors[key] = String(value[0]);
    } else if (typeof value === "string") {
      fieldErrors[key] = value;
    }
  }
  return fieldErrors;
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh/`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (!response.ok) {
        clearAccessToken();
        return null;
      }

      const data = await parseJsonSafe(response);
      if (data?.access) {
        setAccessToken(data.access);
        return data.access;
      }

      clearAccessToken();
      return null;
    } catch {
      clearAccessToken();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

const NO_RETRY_PATHS = new Set([
  "/api/v1/auth/login/",
  "/api/v1/auth/register/",
  "/api/v1/auth/refresh/",
  "/api/v1/auth/logout/",
]);

export async function apiRequest(path, options = {}, _retried = false) {
  const { headers = {}, body, ...rest } = options;

  const finalHeaders = { ...headers };
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData && !finalHeaders["Content-Type"]) {
    finalHeaders["Content-Type"] = "application/json";
  }

  const token = getAccessToken();
  if (token && !finalHeaders.Authorization) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...rest,
    headers: finalHeaders,
    body: body !== undefined && !isFormData && typeof body !== "string"
      ? JSON.stringify(body)
      : body,
  });

  if (response.status === 401 && !_retried && !NO_RETRY_PATHS.has(path)) {
    const renewed = await refreshAccessToken();
    if (renewed) {
      return apiRequest(path, options, true);
    }
  }

  const data = await parseJsonSafe(response);
  return {
    ok: response.ok,
    status: response.status,
    data,
    error: response.ok ? null : extractApiError(data),
    fieldErrors: response.ok ? {} : extractFieldErrors(data),
  };
}
