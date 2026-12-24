import {
  apiRequest,
  clearAccessToken,
  refreshAccessToken,
  setAccessToken,
} from "./apiClient.js";

export * from "./authConstants.js";
export * from "./authSession.js";

/**
 * Register a student, instructor, or institution account via Django backend.
 * Admin self-registration is blocked server-side.
 */
export async function registerUser({
  full_name,
  email,
  phone = "",
  password,
  confirm_password,
  role = "student",
}) {
  const res = await apiRequest("/api/v1/auth/register/", {
    method: "POST",
    body: {
      full_name: (full_name || "").trim(),
      email: (email || "").trim().toLowerCase(),
      phone: (phone || "").trim(),
      password,
      confirm_password: confirm_password ?? password,
      role,
    },
  });

  if (!res.ok) {
    return {
      success: false,
      error: res.error || "Registration failed. Please check your details.",
      fieldErrors: res.fieldErrors,
    };
  }

  return {
    success: true,
    user: res.data.user,
    message: res.data.message || "Account created successfully. Please sign in.",
  };
}

/**
 * Sign in via Django backend and store the access token in memory.
 * Refresh token is stored by Django in an HttpOnly cookie.
 */
export async function loginUser({ email, password, portalRole = null }) {
  const payload = {
    email: (email || "").trim().toLowerCase(),
    password,
  };
  if (portalRole) {
    payload.portal_role = portalRole;
  }

  const res = await apiRequest("/api/v1/auth/login/", {
    method: "POST",
    body: payload,
  });

  if (!res.ok) {
    return {
      success: false,
      status: res.status,
      error: res.error || "Invalid email or password.",
      fieldErrors: res.fieldErrors,
    };
  }

  setAccessToken(res.data.access);

  return {
    success: true,
    user: res.data.user,
    access: res.data.access,
    targetDashboard: res.data.target_dashboard,
  };
}

/**
 * Fetch the currently authenticated user from Django (`/api/v1/auth/me/`).
 */
export async function fetchCurrentUser() {
  const res = await apiRequest("/api/v1/auth/me/", { method: "GET" });
  if (!res.ok) {
    return { success: false, user: null, targetDashboard: null };
  }
  return {
    success: true,
    user: res.data.user,
    targetDashboard: res.data.target_dashboard,
  };
}

/**
 * Restore session after a page reload using the HttpOnly refresh cookie.
 */
export async function hydrateSession() {
  const access = await refreshAccessToken();
  if (!access) {
    return { success: false, user: null, targetDashboard: null };
  }
  return fetchCurrentUser();
}

/**
 * Sign out: clear the HttpOnly refresh cookie on Django and wipe local memory state.
 */
export async function logoutUser() {
  try {
    await apiRequest("/api/v1/auth/logout/", { method: "POST" });
  } catch {
    // Clear client state even if network request fails
  } finally {
    clearAccessToken();
  }
}
