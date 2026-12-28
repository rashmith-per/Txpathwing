const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,15}$/;

/** Each rule reads the form and returns a message, or nothing when the field is valid. */
const RULES = {
  name: (form) =>
    (!form.name.trim() && "Full name is required.") ||
    (!/^[\p{L}\p{M} .,'-]{2,}$/u.test(form.name.trim()) && "Please enter a valid name using letters only."),
  email: (form) =>
    (!form.email.trim() && "Email address is required.") ||
    (!EMAIL_REGEX.test(form.email.trim()) && "Please enter a valid official email address."),
  phone: (form) =>
    (!form.phone.trim() && "Phone number is required.") ||
    (!PHONE_REGEX.test(form.phone.trim()) && "Please enter a valid phone number (min 7 digits)."),
  staffId: (form) => !form.staffId.trim() && "Staff ID is required.",
  designation: (form) => !form.designation.trim() && "Job designation is required.",
  joiningDate: (form) => !form.joiningDate && "Joining date is required.",
};

export const validateStaffForm = (form) =>
  Object.fromEntries(
    Object.entries(RULES)
      .map(([field, rule]) => [field, rule(form)])
      .filter(([, message]) => message),
  );
