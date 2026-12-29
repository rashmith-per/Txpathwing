export * from "./authConstants.js";
export * from "./authSession.js";

export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_PATTERN = /^[6-9]\d{9}$/;

const SIGN_IN_RULES = {
  email: ({ email }) =>
    (!email.trim() && "Email is required") ||
    (!EMAIL_PATTERN.test(email.trim()) && "Please enter a valid email address"),
  password: ({ password }) => !password && "Password is required",
};

const SIGN_UP_RULES = {
  ...SIGN_IN_RULES,
  full_name: ({ full_name }) =>
    (!full_name.trim() && "Full name is required") ||
    (full_name.trim().length < 3 && "Please enter a valid full name"),
  phone: ({ phone }) =>
    (!phone.trim() && "Mobile number is required") ||
    (!MOBILE_PATTERN.test(phone.trim()) && "Please enter a valid 10-digit mobile number"),
  college: ({ college }) => !(college ?? "").trim() && "Organization or college name is required",
  password: ({ password }) =>
    (!password && "Password is required") ||
    (password.length < MIN_PASSWORD_LENGTH && `Password must be at least ${MIN_PASSWORD_LENGTH} characters`),
  confirm_password: ({ password, confirm_password }) =>
    (!confirm_password && "Please confirm your password") ||
    (password !== confirm_password && "Passwords do not match"),
};

/** Returns `{ field: message }` for the fields that are wrong. */
export function validateAuthForm(form, isLogin) {
  const rules = isLogin ? SIGN_IN_RULES : SIGN_UP_RULES;
  return Object.fromEntries(
    Object.entries(rules)
      .map(([field, rule]) => [field, rule(form)])
      .filter(([, message]) => message),
  );
}
