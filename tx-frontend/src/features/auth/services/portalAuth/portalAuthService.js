/**
 * Institution / Organization / Company sign-up. Sign-in goes through
 * shared/authContext, which talks to the same API.
 */
import { apiRequest } from "../../../../shared/apiClient.js";
import { validateRegistrationForm } from "./portalValidation.js";

const FORM_FIELD_FOR = {
  contact_name: "username",
  entity_name: "entityName",
  logo_url: "general",
  email: "email",
  password: "password",
};

const toFormErrors = (fields) =>
  Object.fromEntries(Object.entries(fields).map(([name, message]) => [FORM_FIELD_FOR[name] ?? "general", message]));

export async function registerPortalAccount({
  username,
  category = "organization",
  entityName,
  email,
  password,
  confirmPassword,
  logo = null,
}) {
  const validation = validateRegistrationForm({ username, entityName, email, password, confirmPassword, category });
  if (!validation.isValid) {
    return { success: false, errors: validation.errors, error: Object.values(validation.errors)[0] };
  }

  try {
    const data = await apiRequest("/auth/register/institution/", {
      method: "POST",
      body: {
        email: email.trim(),
        password,
        contact_name: username.trim(),
        entity_name: entityName.trim(),
        category,
        logo_url: logo ?? "",
      },
    });
    return {
      success: true,
      user: { email: data.user.email, category: data.profile.category },
      message: "Account Created Successfully! Please Login to Continue.",
    };
  } catch (error) {
    const errors = Object.keys(error.fields).length ? toFormErrors(error.fields) : null;
    return { success: false, errors, error: error.message };
  }
}
